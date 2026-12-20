-- Run manually in a new Supabase project. No public photo bucket.
create table public.gifts (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null references auth.users(id) on delete cascade,
 theme smallint not null check(theme between 0 and 2),
 payload jsonb not null,
 share_token uuid unique not null default gen_random_uuid(),
 created_at timestamptz not null default now(),
 expires_at timestamptz
);
create table public.orders (
 id uuid primary key default gen_random_uuid(),
 gift_id uuid not null references public.gifts(id) on delete cascade,
 owner_id uuid not null references auth.users(id) on delete cascade,
 plan text not null check(plan in ('essential','special','premium')),
 amount_cents integer not null check(amount_cents in (490,990,1490)),
 status text not null default 'pending' check(status in ('pending','approved','cancelled','refunded')),
 provider_payment_id text unique,
 created_at timestamptz not null default now()
);
alter table public.gifts enable row level security;
alter table public.orders enable row level security;
create policy gift_read on public.gifts for select to authenticated using(auth.uid()=owner_id);
create policy gift_insert on public.gifts for insert to authenticated with check(auth.uid()=owner_id);
create policy gift_delete on public.gifts for delete to authenticated using(auth.uid()=owner_id);
create policy order_read on public.orders for select to authenticated using(auth.uid()=owner_id);
-- Order creation, payment status and token redemption must be handled by trusted server functions.
-- No anonymous access to either table.
