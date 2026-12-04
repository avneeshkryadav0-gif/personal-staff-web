-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Tasks table
create table if not exists public.tasks (
  id uuid primary key default uuid_generate_v4(),
  category text not null default 'General',
  title text not null,
  summary text not null,
  action_label text not null,
  reasoning text,
  status text not null default 'pending' check (status in ('pending', 'completed', 'dismissed')),
  created_at timestamptz not null default now()
);

-- AI Memory table
create table if not exists public.memories (
  id uuid primary key default uuid_generate_v4(),
  fact text not null,
  created_at timestamptz not null default now()
);

-- Permissions & Guardrails table
create table if not exists public.permissions (
  id text primary key,
  label text not null,
  description text not null,
  enabled boolean not null default false,
  updated_at timestamptz not null default now()
);

alter table public.tasks
  add column if not exists estimated_amount numeric default 0,
  add column if not exists risk_level text not null default 'low' check (risk_level in ('low', 'medium', 'high'));