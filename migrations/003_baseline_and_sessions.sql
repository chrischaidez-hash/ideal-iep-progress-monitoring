alter table assignments add column if not exists question_count integer not null default 6;

alter table attempts add column if not exists phase text not null default 'progress';
alter table attempts add column if not exists question_count integer;
alter table attempts add column if not exists session_number integer;
alter table attempts add column if not exists item_ids jsonb;

alter table behavior_logs add column if not exists phase text not null default 'progress';

create table if not exists probe_sessions (
  id text primary key,
  owner_key text not null,
  student_id text not null references students (id) on delete cascade,
  pack_id text not null,
  assignment_id text references assignments (id) on delete set null,
  phase text not null,
  question_count integer not null,
  item_ids jsonb not null,
  created_at timestamptz not null default now(),
  submitted_attempt_id text
);

create index if not exists probe_sessions_owner_idx on probe_sessions (owner_key, student_id, pack_id);
create index if not exists attempts_phase_idx on attempts (assignment_id, phase, administered_at);
create index if not exists behavior_logs_phase_idx on behavior_logs (goal_id, phase, logged_at);
