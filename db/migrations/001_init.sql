create table genres (
  id text primary key default gen_random_uuid()::text,
  name text not null unique,
  slug text not null unique
);

create table artists (
  id text primary key default gen_random_uuid()::text,
  name text not null,
  bio text not null default '',
  image_key text,
  verified boolean not null default false,
  verified_at timestamptz,
  payouts_frozen boolean not null default false,
  created_at timestamptz not null default now()
);

create table albums (
  id text primary key default gen_random_uuid()::text,
  title text not null,
  artist_id text not null references artists(id) on delete cascade,
  year int not null,
  cover_key text
);

create table tracks (
  id text primary key default gen_random_uuid()::text,
  title text not null,
  artist_id text not null references artists(id),
  album_id text references albums(id) on delete set null,
  genre_id text not null references genres(id),
  audio_key text not null default '',
  cover_key text,
  duration_sec int not null default 0,
  release_date date not null,
  rights_notes text not null default '',
  status text not null default 'draft' check (status in ('draft', 'published')),
  plays int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index tracks_status_plays on tracks (status, plays desc);
create index tracks_genre on tracks (genre_id) where status = 'published';
create index tracks_artist on tracks (artist_id);

create table plays (
  id bigint generated always as identity primary key,
  track_id text not null references tracks(id) on delete cascade,
  user_id text,
  listened_sec int not null,
  counted boolean not null default false,
  reject_reason text,
  created_at timestamptz not null default now()
);

create index plays_created on plays (created_at);
create index plays_track on plays (track_id, created_at);

create table likes (
  user_id text not null,
  track_id text not null references tracks(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, track_id)
);
