alter table assignments add column if not exists feedback_mode text not null default 'review';

alter table probe_sessions add column if not exists feedback_mode text not null default 'review';

create table if not exists skill_settings (
  owner_key text not null,
  pack_id text not null,
  video_url text not null default '',
  updated_at timestamptz not null default now(),
  primary key (owner_key, pack_id)
);
