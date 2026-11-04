create schema if not exists portfolio_private;
revoke all on schema portfolio_private from public, anon, authenticated;

create table portfolio_private.ratings (
  user_id uuid not null references auth.users(id) on delete cascade,
  scope text not null default 'hashmath-portfolio' check (scope = 'hashmath-portfolio'),
  rating smallint not null check (rating between 1 and 5),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, scope)
);
alter table portfolio_private.ratings enable row level security;
revoke all on portfolio_private.ratings from public, anon, authenticated;

create table portfolio_private.rate_limits (
  key text not null,
  bucket timestamptz not null,
  hits integer not null,
  primary key (key, bucket)
);
alter table portfolio_private.rate_limits enable row level security;
revoke all on portfolio_private.rate_limits from public, anon, authenticated;
create index rate_limits_expiry on portfolio_private.rate_limits(bucket);

-- Atomic shared counters, called before CAPTCHA verification. A failed attempt counts.
create function public.portfolio_rate_limit(p_key text, p_limit integer)
returns boolean language plpgsql security definer set search_path = '' as $$
declare n integer;
begin
  delete from portfolio_private.rate_limits where bucket < now() - interval '2 minutes';
  insert into portfolio_private.rate_limits(key, bucket, hits)
    values (p_key, date_trunc('minute', now()), 1)
    on conflict (key, bucket) do update set hits = portfolio_private.rate_limits.hits + 1
    returning hits into n;
  return n <= p_limit;
end;
$$;

create function public.portfolio_summary()
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('count', count(*), 'average', round(avg(rating), 1))
  from portfolio_private.ratings where scope = 'hashmath-portfolio';
$$;

create function public.portfolio_my_rating(p_user uuid)
returns smallint language sql stable security definer set search_path = '' as $$
  select rating from portfolio_private.ratings where user_id = p_user and scope = 'hashmath-portfolio';
$$;

create function public.portfolio_submit(p_user uuid, p_rating integer)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if p_rating is null or p_rating < 1 or p_rating > 5 then
    raise exception 'Invalid rating' using errcode = '22023';
  end if;
  insert into portfolio_private.ratings(user_id, rating) values (p_user, p_rating)
    on conflict (user_id, scope) do update set rating = excluded.rating, updated_at = now();
  return public.portfolio_summary() || jsonb_build_object('rating', p_rating);
end;
$$;

revoke all on function public.portfolio_rate_limit(text, integer) from public, anon, authenticated;
revoke all on function public.portfolio_summary() from public, anon, authenticated;
revoke all on function public.portfolio_my_rating(uuid) from public, anon, authenticated;
revoke all on function public.portfolio_submit(uuid, integer) from public, anon, authenticated;
grant execute on function public.portfolio_rate_limit(text, integer) to service_role;
grant execute on function public.portfolio_summary() to service_role;
grant execute on function public.portfolio_my_rating(uuid) to service_role;
grant execute on function public.portfolio_submit(uuid, integer) to service_role;
