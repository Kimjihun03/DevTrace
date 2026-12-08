begin;
insert into auth.users(id) values ('a8100000-0000-4000-8000-000000000001'),('a8100000-0000-4000-8000-000000000002');
set local role service_role;
do $$
declare
  a constant uuid := 'a8100000-0000-4000-8000-000000000001';
  b constant uuid := 'a8100000-0000-4000-8000-000000000002';
  req constant uuid := 'a8100000-0000-4000-8000-000000000003';
  event constant uuid := 'a8100000-0000-4000-8000-000000000004';
  target uuid;
begin
  target := (public.create_demo_project(a,req)).id;
  if target is distinct from (public.create_demo_project(a,req)).id then raise exception 'demo create retry'; end if;
  perform public.simulate_demo_event(a,target,event,'script.changed');
  perform public.simulate_demo_event(a,target,event,'script.changed');
  if (select count(*) from public.demo_events where project_id=target and source='simulation') <> 1
    or exists(select from public.development_events where project_id=target) then raise exception 'demo separation'; end if;
  begin
    perform public.simulate_demo_event(b,target,event,'script.changed');
    raise exception 'foreign demo write';
  exception when sqlstate 'PT404' then null; end;
  begin
    insert into public.project_connections(project_id,tool) values(target,'unity');
    raise exception 'real connection on demo';
  exception when sqlstate 'PT422' then null; end;
  begin
    update public.projects set is_demo=false where id=target;
    raise exception 'changed demo flag';
  exception when sqlstate 'PT409' then null; end;
end $$;
reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub','a8100000-0000-4000-8000-000000000001',true);
do $$
declare target uuid := (select id from public.projects where request_id='a8100000-0000-4000-8000-000000000003');
begin
  if not exists(select from public.demo_events where project_id=target)
    or has_function_privilege('authenticated','public.simulate_demo_event(uuid,uuid,uuid,text)','EXECUTE')
  then raise exception 'demo owner/grant invalid'; end if;
  if (public.create_devlog_draft(target,gen_random_uuid(),'Demo','Example',
    array['a8100000-0000-4000-8000-000000000004'::uuid])).body not like '%선택한 시뮬레이션 기록%'
  then raise exception 'demo draft missing label'; end if;
  perform public.set_project_publication(target,'public','development-overview-v1');
  if (public.public_development_overview(target)->>'activity_days')::int <> 0
    or (public.public_development_overview(target)->'patterns'->>'total_changes')::int <> 0
  then raise exception 'demo contaminated actual aggregates'; end if;
end $$;
select set_config('request.jwt.claim.sub','a8100000-0000-4000-8000-000000000002',true);
do $$ begin
  if exists(select from public.demo_events where id='a8100000-0000-4000-8000-000000000004')
  then raise exception 'foreign demo read'; end if;
end $$;
rollback;
select 'PASS: demo isolation, immutable type, owner access and devlogs; fixtures rolled back' as result;
