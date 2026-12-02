-- PSC AI per-user usage quota
create table if not exists public.psc_ai_usage(id bigint generated always as identity primary key,user_id uuid not null references auth.users(id) on delete cascade,created_at timestamptz not null default now());
create index if not exists psc_ai_usage_user_created_idx on public.psc_ai_usage(user_id,created_at desc);
alter table public.psc_ai_usage enable row level security;
revoke all on public.psc_ai_usage from anon,authenticated;
create or replace function public.psc_ai_consume_quota(p_user_id uuid,p_hourly_limit integer default 15,p_daily_limit integer default 60)
returns boolean language plpgsql security definer set search_path=public,pg_temp as $$
declare h integer; d integer;
begin
 if p_user_id is null or p_hourly_limit<1 or p_daily_limit<1 then return false; end if;
 perform pg_advisory_xact_lock(hashtextextended(p_user_id::text,0));
 select count(*) into h from public.psc_ai_usage where user_id=p_user_id and created_at>now()-interval '1 hour';
 select count(*) into d from public.psc_ai_usage where user_id=p_user_id and created_at>now()-interval '24 hours';
 if h>=p_hourly_limit or d>=p_daily_limit then return false; end if;
 insert into public.psc_ai_usage(user_id) values(p_user_id);
 delete from public.psc_ai_usage where created_at<now()-interval '7 days';return true;
end;$$;
revoke all on function public.psc_ai_consume_quota(uuid,integer,integer) from public,anon,authenticated;
grant execute on function public.psc_ai_consume_quota(uuid,integer,integer) to service_role;