create table if not exists public.auth_audit_logs (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  event_type text not null,
  ip text,
  email_hash text
);

create index if not exists idx_auth_audit_logs_created_at
  on public.auth_audit_logs(created_at);

create index if not exists idx_auth_audit_logs_event_type
  on public.auth_audit_logs(event_type);

alter table public.auth_audit_logs enable row level security;
