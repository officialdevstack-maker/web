create table users (
  id text primary key,
  name text not null default '',
  email text,
  suspended boolean not null default false,
  suspended_at timestamptz,
  created_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now()
);

create index users_created on users (created_at desc);
