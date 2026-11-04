-- Run only against an isolated local/test Supabase database as postgres.
-- The transaction rolls back all fixtures. There are no production seed votes.
begin;
insert into auth.users(id) values ('00000000-0000-0000-0000-000000000001'), ('00000000-0000-0000-0000-000000000002');
do $$
declare before_count bigint; before_sum numeric; result jsonb; n integer;
begin
  select count(*), coalesce(sum(rating), 0) into before_count, before_sum from portfolio_private.ratings;
  perform public.portfolio_submit('00000000-0000-0000-0000-000000000001', 1);
  perform public.portfolio_submit('00000000-0000-0000-0000-000000000002', 5);
  result := public.portfolio_submit('00000000-0000-0000-0000-000000000001', 3);
  assert (result->>'count')::bigint = before_count + 2, 'updating must not inflate count';
  assert (result->>'average')::numeric = round((before_sum + 8) / (before_count + 2), 1), 'aggregate includes low and high votes equally';
  assert public.portfolio_my_rating('00000000-0000-0000-0000-000000000001') = 3;
  begin
    perform public.portfolio_submit('00000000-0000-0000-0000-000000000001', 6);
    raise exception 'invalid value accepted';
  exception when invalid_parameter_value then null;
  end;
  assert not has_schema_privilege('anon', 'portfolio_private', 'USAGE');
  assert not has_table_privilege('authenticated', 'portfolio_private.ratings', 'SELECT,INSERT,UPDATE,DELETE');
  assert not has_function_privilege('anon', 'public.portfolio_summary()', 'EXECUTE');
  assert not has_function_privilege('authenticated', 'public.portfolio_submit(uuid,integer)', 'EXECUTE');
  for n in 1..6 loop
    assert public.portfolio_rate_limit('test:rating-limit', 6);
  end loop;
  assert not public.portfolio_rate_limit('test:rating-limit', 6), 'shared rate limit must reject seventh attempt';
end $$;
rollback;
