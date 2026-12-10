-- Run this in Supabase SQL Editor
create table if not exists pixels (
  id uuid primary key default gen_random_uuid(),
  x int not null, y int not null, w int not null default 1, h int not null default 1,
  tier text not null, price int not null,
  dog_name text not null, message text, link_url text, link_type text,
  photo_url text not null, color text default '#FF8FAB',
  status text default 'claimed', created_at timestamptz default now()
);
create index if not exists idx_pixels_xy on pixels(x,y);
alter table pixels enable row level security;
create policy "read all" on pixels for select using (true);
create policy "insert all" on pixels for insert with check (true);
-- Storage: Dashboard > Storage > New bucket dog-photos > Public ON
