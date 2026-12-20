create table if not exists custom_packs (
  owner_key text not null,
  pack_id text not null,
  payload jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (owner_key, pack_id)
);

create index if not exists custom_packs_owner_idx on custom_packs (owner_key);

create table if not exists students (
  id text primary key,
  owner_key text not null,
  display_code text not null,
  notes text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists students_owner_idx on students (owner_key);

create table if not exists assignments (
  id text primary key,
  owner_key text not null,
  student_id text not null references students (id) on delete cascade,
  pack_id text not null,
  mastery_percent numeric,
  goal_statement text,
  created_at timestamptz not null default now(),
  unique (student_id, pack_id)
);

create index if not exists assignments_owner_idx on assignments (owner_key);
create index if not exists assignments_student_idx on assignments (student_id);

create table if not exists attempts (
  id text primary key,
  owner_key text not null,
  assignment_id text not null references assignments (id) on delete cascade,
  student_id text not null references students (id) on delete cascade,
  pack_id text not null,
  probe_number integer not null,
  administered_at timestamptz not null default now(),
  responses jsonb not null,
  item_results jsonb not null,
  open_ended_suggested numeric not null,
  open_ended_score numeric not null,
  open_ended_override numeric,
  teacher_notes text not null default '',
  accommodations_used text not null default '',
  points_earned numeric not null,
  points_possible numeric not null,
  accuracy numeric not null,
  reviewed boolean not null default false
);

create index if not exists attempts_owner_idx on attempts (owner_key);
create index if not exists attempts_assignment_idx on attempts (assignment_id, probe_number, administered_at);
create index if not exists attempts_student_idx on attempts (student_id);
