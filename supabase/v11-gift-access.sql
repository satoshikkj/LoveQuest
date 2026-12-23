-- LoveQuest V11.0: independent migration for encrypted gift delivery.
-- Requires a Supabase project with Auth. Does not depend on v5-commerce.sql.
-- Apply in the SQL editor as project owner. No secrets or personal data.
begin;

create schema if not exists lovequest_private;
revoke all on schema lovequest_private from public, anon, authenticated;
create table if not exists lovequest_private.gift_delivery (
  id text primary key check (id ~ '^[A-F0-9]{20}$'),
  owner_id uuid not null references auth.users(id) on delete cascade,
  proof_hash bytea not null check (octet_length(proof_hash) = 32),
  encrypted_payload jsonb not null,
  payload_bytes integer not null check (payload_bytes between 1 and 8388608),
  created_at timestamptz not null default now(),
  release_at timestamptz not null default now(),
  failures integer not null default 0 check (failures between 0 and 8),
  failure_window timestamptz not null default now(),
  reads integer not null default 0 check (reads between 0 and 12),
  read_window timestamptz not null default now()
);
create index if not exists lq_gift_owner on lovequest_private.gift_delivery(owner_id);
alter table lovequest_private.gift_delivery enable row level security;
revoke all on table lovequest_private.gift_delivery from public, anon, authenticated;
-- No direct policies/grants. Only these narrowly scoped RPCs access records.

create or replace function lovequest_private.lq_publish_gift(
 p_id text, p_proof text, p_payload jsonb, p_release timestamptz default null
) returns jsonb language plpgsql security definer set search_path = ''
as $$
declare
 v_owner uuid := auth.uid();
 v_size integer;
 v_count integer;
 v_used bigint;
 v_global bigint;
 v_now timestamptz := pg_catalog.now();
begin
 if v_owner is null or coalesce(auth.jwt()->>'is_anonymous','false') = 'true' then
  raise exception 'Conta de criador necessária' using errcode='42501';
 end if;
 if p_id is null or p_id !~ '^[A-F0-9]{20}$' or p_proof is null or p_proof !~ '^[a-f0-9]{64}$' or p_payload is null then
  raise exception 'Formato de presente inválido' using errcode='22023';
 end if;
 v_size := pg_catalog.octet_length(p_payload::text);
 if v_size > 8388608 or pg_catalog.jsonb_typeof(p_payload) is distinct from 'object'
    or p_payload->>'format' is distinct from 'lovequest-encrypted-gift'
    or p_payload->>'version' is distinct from '1'
    or p_payload->>'kdf' is distinct from 'PBKDF2-SHA256'
    or p_payload->>'rounds' is distinct from '250000'
    or pg_catalog.jsonb_typeof(p_payload->'ciphertext') is distinct from 'string'
    or pg_catalog.length(p_payload->>'ciphertext') < 24
    or coalesce(p_payload->>'salt','') !~ '^[A-Za-z0-9+/]{22}==$'
    or coalesce(p_payload->>'iv','') !~ '^[A-Za-z0-9+/]{16}$'
    or exists (select 1 from pg_catalog.jsonb_object_keys(p_payload) as k(key)
               where k.key not in ('format','version','kdf','rounds','salt','iv','ciphertext')) then
  raise exception 'Presente criptografado inválido ou acima de 8 MiB' using errcode='22023';
 end if;
 if p_release is not null and (p_release > v_now + interval '2 years' or not pg_catalog.isfinite(p_release)) then
  raise exception 'Data de liberação inválida' using errcode='22023';
 end if;
 -- Serialize small publication quota checks so concurrent clients cannot
 -- bypass storage limits. A fixed key is reserved for this publication table.
 perform pg_catalog.pg_advisory_xact_lock(77110551::bigint);
 select count(*),coalesce(sum(payload_bytes),0) into v_count,v_used
 from lovequest_private.gift_delivery where owner_id=v_owner;
 select coalesce(sum(payload_bytes),0) into v_global from lovequest_private.gift_delivery;
 if v_count >= 10 or v_used + v_size > 41943040 then
  raise exception 'Limite de 10 presentes ou 40 MiB por conta atingido' using errcode='54000';
 end if;
 if v_global + v_size > 262144000 then
  raise exception 'O armazenamento da edição inicial atingiu o limite' using errcode='54000';
 end if;
 insert into lovequest_private.gift_delivery(id,owner_id,proof_hash,encrypted_payload,payload_bytes,release_at)
 values(p_id,v_owner,pg_catalog.sha256(pg_catalog.decode(p_proof,'hex')),p_payload,v_size,
        greatest(coalesce(p_release,v_now),v_now));
 return pg_catalog.jsonb_build_object('id',p_id,'release_at',greatest(coalesce(p_release,v_now),v_now));
end
$$;

create or replace function lovequest_private.lq_redeem_gift(p_id text,p_proof text)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare
 v_hash bytea;
 v_release timestamptz;
 v_failed integer;
 v_window timestamptz;
 v_reads integer;
 v_read_window timestamptz;
 v_payload jsonb;
 v_now timestamptz := pg_catalog.now();
begin
 if p_id is null or p_id !~ '^[A-F0-9]{20}$' or p_proof is null or p_proof !~ '^[a-f0-9]{64}$' then
  return pg_catalog.jsonb_build_object('status','unavailable');
 end if;
 -- Concurrent guesses on the same ID cannot race the counters.
 select proof_hash,release_at,failures,failure_window,reads,read_window
 into v_hash,v_release,v_failed,v_window,v_reads,v_read_window
 from lovequest_private.gift_delivery where id=p_id for update;
 if not found then return pg_catalog.jsonb_build_object('status','unavailable'); end if;
 if v_window <= v_now - interval '10 minutes' then
  v_failed:=0; v_window:=v_now;
 end if;
 if v_failed >= 8 then return pg_catalog.jsonb_build_object('status','unavailable'); end if;
 if v_hash <> pg_catalog.sha256(pg_catalog.decode(p_proof,'hex')) then
  update lovequest_private.gift_delivery set failures=v_failed+1,failure_window=v_window where id=p_id;
  return pg_catalog.jsonb_build_object('status','unavailable');
 end if;
 -- Only the correct access proof can learn the scheduled release date.
 if v_release > v_now then
  return pg_catalog.jsonb_build_object('status','scheduled','release_at',v_release);
 end if;
 if v_read_window <= v_now - interval '1 minute' then
  v_reads:=0; v_read_window:=v_now;
 end if;
 if v_reads>=12 then return pg_catalog.jsonb_build_object('status','unavailable'); end if;
 update lovequest_private.gift_delivery
 set failures=0,failure_window=v_now,reads=v_reads+1,read_window=v_read_window where id=p_id;
 select encrypted_payload into v_payload from lovequest_private.gift_delivery where id=p_id;
 return pg_catalog.jsonb_build_object('status','ok','payload',v_payload);
end
$$;

create or replace function lovequest_private.lq_list_gifts()
returns jsonb language sql stable security definer set search_path = ''
as $$
 select coalesce(pg_catalog.jsonb_agg(
  pg_catalog.jsonb_build_object('id',id,'created_at',created_at,'release_at',release_at,'bytes',payload_bytes)
  order by created_at desc),'[]'::jsonb)
 from lovequest_private.gift_delivery
 where owner_id=auth.uid() and coalesce(auth.jwt()->>'is_anonymous','false') <> 'true'
$$;

create or replace function lovequest_private.lq_delete_gift(p_id text)
returns boolean language plpgsql security definer set search_path = ''
as $$
begin
 if auth.uid() is null or coalesce(auth.jwt()->>'is_anonymous','false')='true' then return false; end if;
 delete from lovequest_private.gift_delivery where id=p_id and owner_id=auth.uid();
 return found;
end
$$;

revoke all on function lovequest_private.lq_publish_gift(text,text,jsonb,timestamptz) from public, anon, authenticated;
revoke all on function lovequest_private.lq_redeem_gift(text,text) from public, anon, authenticated;
revoke all on function lovequest_private.lq_list_gifts() from public, anon, authenticated;
revoke all on function lovequest_private.lq_delete_gift(text) from public, anon, authenticated;
grant execute on function lovequest_private.lq_publish_gift(text,text,jsonb,timestamptz) to authenticated;
grant execute on function lovequest_private.lq_redeem_gift(text,text) to anon, authenticated;
grant execute on function lovequest_private.lq_list_gifts() to authenticated;
grant execute on function lovequest_private.lq_delete_gift(text) to authenticated;
-- Public REST entry points run as caller, not as postgres. Underlying
-- SECURITY DEFINER functions live in a non-exposed schema and enforce ownership
-- or possession of a valid proof; table access remains revoked.
grant usage on schema lovequest_private to anon, authenticated;
create or replace function public.lq_publish_gift(p_id text,p_proof text,p_payload jsonb,p_release timestamptz default null)
returns jsonb language sql security invoker set search_path = ''
as $$ select lovequest_private.lq_publish_gift(p_id,p_proof,p_payload,p_release) $$;
create or replace function public.lq_redeem_gift(p_id text,p_proof text)
returns jsonb language sql security invoker set search_path = ''
as $$ select lovequest_private.lq_redeem_gift(p_id,p_proof) $$;
create or replace function public.lq_list_gifts()
returns jsonb language sql stable security invoker set search_path = ''
as $$ select lovequest_private.lq_list_gifts() $$;
create or replace function public.lq_delete_gift(p_id text)
returns boolean language sql security invoker set search_path = ''
as $$ select lovequest_private.lq_delete_gift(p_id) $$;
revoke all on function public.lq_publish_gift(text,text,jsonb,timestamptz) from public, anon, authenticated;
revoke all on function public.lq_redeem_gift(text,text) from public, anon, authenticated;
revoke all on function public.lq_list_gifts() from public, anon, authenticated;
revoke all on function public.lq_delete_gift(text) from public, anon, authenticated;
grant execute on function public.lq_publish_gift(text,text,jsonb,timestamptz) to authenticated;
grant execute on function public.lq_redeem_gift(text,text) to anon, authenticated;
grant execute on function public.lq_list_gifts() to authenticated;
grant execute on function public.lq_delete_gift(text) to authenticated;
notify pgrst,'reload schema';
commit;
