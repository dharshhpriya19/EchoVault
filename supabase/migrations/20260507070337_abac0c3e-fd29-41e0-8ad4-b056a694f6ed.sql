
-- Profiles
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text,
  avatar_url text,
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
create policy "profiles are viewable by everyone" on public.profiles for select using (true);
create policy "users update own profile" on public.profiles for update using (auth.uid() = id);
create policy "users insert own profile" on public.profiles for insert with check (auth.uid() = id);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, username)
  values (new.id, coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1)));
  return new;
end; $$;

create trigger on_auth_user_created
after insert on auth.users for each row execute function public.handle_new_user();

-- Journals
create table public.journals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text,
  content text not null,
  emotion text,
  emotion_score numeric,
  ai_reflection text,
  created_at timestamptz not null default now()
);
alter table public.journals enable row level security;
create policy "users select own journals" on public.journals for select using (auth.uid() = user_id);
create policy "users insert own journals" on public.journals for insert with check (auth.uid() = user_id);
create policy "users update own journals" on public.journals for update using (auth.uid() = user_id);
create policy "users delete own journals" on public.journals for delete using (auth.uid() = user_id);
create index on public.journals(user_id, created_at desc);

-- Voice memories
create table public.voice_memories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text,
  description text,
  audio_path text not null,
  unlock_at timestamptz not null,
  created_at timestamptz not null default now()
);
alter table public.voice_memories enable row level security;
create policy "users select own voice" on public.voice_memories for select using (auth.uid() = user_id);
create policy "users insert own voice" on public.voice_memories for insert with check (auth.uid() = user_id);
create policy "users delete own voice" on public.voice_memories for delete using (auth.uid() = user_id);

-- Future capsules
create table public.future_capsules (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  message text,
  media_path text,
  media_type text,
  unlock_at timestamptz not null,
  created_at timestamptz not null default now()
);
alter table public.future_capsules enable row level security;
create policy "users select own caps" on public.future_capsules for select using (auth.uid() = user_id);
create policy "users insert own caps" on public.future_capsules for insert with check (auth.uid() = user_id);
create policy "users delete own caps" on public.future_capsules for delete using (auth.uid() = user_id);

-- Community posts
create table public.community_posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  content text not null,
  emotion text,
  is_anonymous boolean not null default false,
  likes_count int not null default 0,
  created_at timestamptz not null default now()
);
alter table public.community_posts enable row level security;
create policy "posts viewable by all auth" on public.community_posts for select using (auth.uid() is not null);
create policy "users create posts" on public.community_posts for insert with check (auth.uid() = user_id);
create policy "users delete own posts" on public.community_posts for delete using (auth.uid() = user_id);
create index on public.community_posts(created_at desc);

-- Likes
create table public.post_likes (
  post_id uuid not null references public.community_posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);
alter table public.post_likes enable row level security;
create policy "likes viewable" on public.post_likes for select using (auth.uid() is not null);
create policy "users like" on public.post_likes for insert with check (auth.uid() = user_id);
create policy "users unlike" on public.post_likes for delete using (auth.uid() = user_id);

-- Comments
create table public.post_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.community_posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  content text not null,
  is_anonymous boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.post_comments enable row level security;
create policy "comments viewable" on public.post_comments for select using (auth.uid() is not null);
create policy "users add comments" on public.post_comments for insert with check (auth.uid() = user_id);
create policy "users delete comments" on public.post_comments for delete using (auth.uid() = user_id);

-- Storage buckets
insert into storage.buckets (id, name, public) values
  ('voice-memories', 'voice-memories', false),
  ('capsule-media', 'capsule-media', false);

create policy "users read own voice files" on storage.objects for select
  using (bucket_id = 'voice-memories' and auth.uid()::text = (storage.foldername(name))[1]);
create policy "users upload own voice files" on storage.objects for insert
  with check (bucket_id = 'voice-memories' and auth.uid()::text = (storage.foldername(name))[1]);
create policy "users delete own voice files" on storage.objects for delete
  using (bucket_id = 'voice-memories' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "users read own capsule files" on storage.objects for select
  using (bucket_id = 'capsule-media' and auth.uid()::text = (storage.foldername(name))[1]);
create policy "users upload own capsule files" on storage.objects for insert
  with check (bucket_id = 'capsule-media' and auth.uid()::text = (storage.foldername(name))[1]);
create policy "users delete own capsule files" on storage.objects for delete
  using (bucket_id = 'capsule-media' and auth.uid()::text = (storage.foldername(name))[1]);
