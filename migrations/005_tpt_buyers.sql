create table if not exists app_runtime_secrets (
  name text primary key,
  value text not null,
  created_at timestamptz not null default now()
);

create table if not exists buyer_accounts (
  id text primary key,
  email text not null,
  password_hash text not null,
  created_at timestamptz not null default now()
);

create unique index if not exists buyer_accounts_email_idx on buyer_accounts (lower(email));

create table if not exists buyer_sessions (
  id text primary key,
  buyer_id text not null references buyer_accounts (id) on delete cascade,
  token_hash text not null unique,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create index if not exists buyer_sessions_buyer_idx on buyer_sessions (buyer_id);

create table if not exists tpt_product_map (
  tpt_product_id text primary key,
  pack_id text not null unique,
  title text not null default '',
  category text not null default '',
  updated_at timestamptz not null default now()
);

create table if not exists tpt_purchases (
  order_id text not null,
  tpt_product_id text not null,
  pack_id text not null,
  buyer_username text not null default '',
  quantity integer not null default 1,
  purchased_at date,
  refunded boolean not null default false,
  claimed_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (order_id, tpt_product_id)
);

create index if not exists tpt_purchases_pack_idx on tpt_purchases (pack_id);
create index if not exists tpt_purchases_username_idx on tpt_purchases (lower(buyer_username));

create table if not exists tpt_claims (
  id text primary key,
  buyer_id text not null references buyer_accounts (id) on delete cascade,
  order_id text not null,
  tpt_product_id text not null,
  pack_id text not null,
  claimed_at timestamptz not null default now(),
  unique (buyer_id, order_id, tpt_product_id)
);

create index if not exists tpt_claims_order_idx on tpt_claims (order_id, tpt_product_id);

create table if not exists entitlements (
  buyer_id text not null references buyer_accounts (id) on delete cascade,
  pack_id text not null,
  granted_at timestamptz not null default now(),
  primary key (buyer_id, pack_id)
);

create table if not exists claim_attempts (
  id text primary key,
  attempt_key text not null,
  attempted_at timestamptz not null default now()
);

create index if not exists claim_attempts_key_idx on claim_attempts (attempt_key, attempted_at);
