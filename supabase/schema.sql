do $$
begin
  if to_regclass('public."visitor_ID"') is null
    and to_regclass('public.visits') is not null then
    alter table public.visits rename to "visitor_ID";
  end if;
end;
$$;

create table if not exists public."visitor_ID" (
  id uuid primary key,
  code text not null unique,
  creation_key text not null unique,
  selections jsonb not null,
  question_answers jsonb not null default '[]'::jsonb,
  revision integer not null default 0,
  visitor_name text not null default '来場者',
  hanakotaba text not null,
  flowers text not null,
  created_at timestamptz not null default now()
);

alter table public."visitor_ID" enable row level security;

alter table public."visitor_ID"
  add column if not exists question_answers jsonb not null default '[]'::jsonb;

grant usage on schema public to service_role;
grant select, insert, update, delete on table public."visitor_ID" to service_role;

notify pgrst, 'reload schema';
