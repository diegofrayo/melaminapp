-- Projects of Melamina 3D. The scene of each project is stored as a JSON file in the "dfrz-private"
-- bucket, at "melamina-3d/projects/<user_id>/<project-name>-<project-id>.json".

create schema if not exists "melamina-3d";

grant usage on schema "melamina-3d" to authenticated, service_role;

create table "melamina-3d".projects (
	id uuid primary key default gen_random_uuid(),
	name text not null check (char_length(btrim(name)) between 1 and 100),
	user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
	created_at timestamptz not null default now(),
	updated_at timestamptz not null default now(),
	archived_at timestamptz
);

create index projects_user_id_idx on "melamina-3d".projects (user_id);

-- Keeps "updated_at" current on every update
create function "melamina-3d".set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
	new.updated_at = now();
	return new;
end;
$$;

create trigger projects_set_updated_at
before update on "melamina-3d".projects
for each row execute function "melamina-3d".set_updated_at();

-- Every user only sees and changes their own projects.
-- NOTE: There's no delete policy, projects are archived instead.
alter table "melamina-3d".projects enable row level security;

create policy "Users can read their projects"
on "melamina-3d".projects for select to authenticated
using ((select auth.uid()) = user_id);

create policy "Users can create their projects"
on "melamina-3d".projects for insert to authenticated
with check ((select auth.uid()) = user_id);

create policy "Users can update their projects"
on "melamina-3d".projects for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

grant select, insert, update on "melamina-3d".projects to authenticated;
grant all on "melamina-3d".projects to service_role;
