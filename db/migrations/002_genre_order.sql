alter table genres
  add column created_at timestamptz not null default clock_timestamp();
