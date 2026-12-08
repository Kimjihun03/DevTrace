begin;
insert into auth.users(id) values ('a8130000-0000-4000-8000-000000000001');
insert into public.projects(id,owner_id,name,genre,is_demo) values
 ('a8130000-0000-4000-8000-000000000002','a8130000-0000-4000-8000-000000000001','Explore Alpha','Puzzle',false),
 ('a8130000-0000-4000-8000-000000000003','a8130000-0000-4000-8000-000000000001','Explore Demo','Puzzle',true),
 ('a8130000-0000-4000-8000-000000000004','a8130000-0000-4000-8000-000000000001','Explore Private','Puzzle',false);
insert into public.project_connections(project_id,tool) values ('a8130000-0000-4000-8000-000000000002','unity');
set local role authenticated;
select set_config('request.jwt.claim.sub','a8130000-0000-4000-8000-000000000001',true);
select public.set_project_publication('a8130000-0000-4000-8000-000000000002','public','development-overview-v1');
select public.set_project_publication('a8130000-0000-4000-8000-000000000003','public','development-overview-v1');
do $$ begin
 begin
  update public.projects set game_url='javascript:alert(1)' where id='a8130000-0000-4000-8000-000000000002';
  raise exception 'unsafe URL accepted';
 exception when check_violation then null; end;
 update public.projects set game_url='https://example.test/play' where id='a8130000-0000-4000-8000-000000000002';
end $$;
set local role anon;
select set_config('request.jwt.claim.sub','',true);
do $$ begin
 if (select count(*) from public.explore_public_projects('Explore','puzzle','','all',null))<>2
 or (select count(*) from public.explore_public_projects('Explore','','','demo',null))<>1
 or (select count(*) from public.explore_public_projects('Explore','','unity','real',null))<>1
 or (select count(*) from public.explore_public_projects('Explore','','','all','a8130000-0000-4000-8000-000000000003'))<>1
 or exists(select from public.explore_public_projects('Explore Private','','','all',null))
 then raise exception 'invalid public search boundary'; end if;
end $$;
rollback;
select 'PASS: public search, demo filter, cursor and game link; fixtures rolled back' as result;
