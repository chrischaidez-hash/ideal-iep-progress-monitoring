create table if not exists owner_flags (
  owner_key text primary key,
  behavior_demo_seeded boolean not null default false
);

create table if not exists behavior_goals (
  id text primary key,
  owner_key text not null,
  student_id text not null references students (id) on delete cascade,
  title text not null,
  kind text not null,
  direction text not null,
  measurement text not null,
  operational_definition text not null default '',
  baseline numeric,
  target_value numeric not null,
  target_comparator text not null,
  unit text not null,
  interval_count integer,
  opportunity_count integer,
  template_id text,
  created_at timestamptz not null default now()
);

create index if not exists behavior_goals_owner_idx on behavior_goals (owner_key);
create index if not exists behavior_goals_student_idx on behavior_goals (student_id);

create table if not exists behavior_logs (
  id text primary key,
  owner_key text not null,
  goal_id text not null references behavior_goals (id) on delete cascade,
  student_id text not null references students (id) on delete cascade,
  logged_at timestamptz not null default now(),
  session_label text not null default '',
  value numeric not null,
  raw_count integer,
  duration_seconds integer,
  intervals_observed integer,
  intervals_success integer,
  opportunities_met integer,
  opportunities_total integer,
  notes text not null default ''
);

create index if not exists behavior_logs_goal_idx on behavior_logs (goal_id, logged_at);
create index if not exists behavior_logs_student_idx on behavior_logs (student_id);

create table if not exists abc_entries (
  id text primary key,
  owner_key text not null,
  student_id text not null references students (id) on delete cascade,
  goal_id text references behavior_goals (id) on delete set null,
  log_id text references behavior_logs (id) on delete set null,
  logged_at timestamptz not null default now(),
  setting text not null default '',
  antecedent text not null default '',
  behavior_text text not null default '',
  consequence text not null default '',
  intensity text not null default '',
  hypothesized_function text not null default '',
  notes text not null default ''
);

create index if not exists abc_entries_student_idx on abc_entries (student_id, logged_at);
create index if not exists abc_entries_goal_idx on abc_entries (goal_id);
