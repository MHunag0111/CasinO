-- Only for new deployments. Does not overwrite existing cloud profiles.
create table if not exists public.casino_state (
  id integer primary key check (id = 1),
  revision bigint not null default 0,
  profiles jsonb not null default '{}'::jsonb
);
insert into public.casino_state(id) values (1) on conflict (id) do nothing;
alter table public.casino_state enable row level security;
revoke all on public.casino_state from anon, authenticated;
grant select, insert, update on public.casino_state to service_role;
