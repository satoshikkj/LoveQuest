-- Apply only after schema.sql, in a new test Supabase project. No secrets.
-- All publication and reconciliation writes must originate from trusted backend.
alter table public.orders add column if not exists provider_order_id text unique;
alter table public.orders add column if not exists idempotency_key uuid not null default gen_random_uuid() unique;
alter table public.orders add constraint orders_gift_owner_unique unique (id,gift_id,owner_id);
create table public.publications (
 id uuid primary key default gen_random_uuid(),
 gift_id uuid not null references public.gifts(id) on delete cascade,
 order_id uuid not null,
 owner_id uuid not null references auth.users(id) on delete cascade,
 token_hash text not null unique check (token_hash ~ '^[a-f0-9]{64}$'),
 release_at timestamptz not null default now(),
 expires_at timestamptz,
 revoked_at timestamptz,
 created_at timestamptz not null default now(),
 foreign key (order_id,gift_id,owner_id) references public.orders(id,gift_id,owner_id) on delete cascade
);
alter table public.publications enable row level security;
revoke all on public.publications from anon, authenticated;
-- No client read of token hashes, no anonymous payload queries.
create or replace function public.redeem_paid_gift(p_hash text)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
 select g.payload from public.publications p
 join public.gifts g on g.id=p.gift_id and g.owner_id=p.owner_id
 join public.orders o on o.id=p.order_id and o.gift_id=p.gift_id and o.owner_id=p.owner_id
 where p.token_hash=p_hash and o.status='approved' and p.revoked_at is null
 and p.release_at<=now() and (p.expires_at is null or p.expires_at>now())
 and (g.expires_at is null or g.expires_at>now())
 limit 1
$$;
revoke all on function public.redeem_paid_gift(text) from public,anon,authenticated;
grant execute on function public.redeem_paid_gift(text) to service_role;
-- Backend must generate cryptographic token, verify ownership, optionally verify
-- password (scrypt hash), rate limit redemption, use TLS, and check payment.
-- Keep images and other media in private storage; no public URL.
create table public.coupons (
 code text primary key check (length(code) between 4 and 40),
 active boolean not null default false,
 discount_cents integer not null check (discount_cents>0),
 expires_at timestamptz
);
alter table public.coupons enable row level security;
revoke all on public.coupons from anon,authenticated;
-- Coupon schema only: discounts are not accepted by adapter until atomic quota
-- handling and server-defined discounted amounts are implemented.
