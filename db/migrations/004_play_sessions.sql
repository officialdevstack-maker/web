alter table plays add column session_key text;
create unique index plays_session_key on plays (session_key);
create index plays_user_track_day on plays (user_id, track_id, created_at) where counted;
