create table if not exists public.video_posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  storage_path text not null unique,
  caption text not null default '',
  created_at timestamptz not null default now(),
  constraint video_posts_path_not_empty check (length(storage_path) > 0),
  constraint video_posts_caption_length check (length(caption) <= 500)
);

-- التطبيق لم يعد يستخدم public_url؛ اجعله اختياريًا إن كان موجودًا في قاعدة قديمة.
-- نحتفظ بالعمود مؤقتًا لتجنب كسر أي اعتماد قديم عليه، ولا نقرأه أو نكتب فيه من التطبيق.
do $
begin
  if exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'video_posts'
      and column_name = 'public_url'
  ) then
    alter table public.video_posts alter column public_url drop not null;
  end if;
end
$;

alter table public.video_posts enable row level security;
revoke all on public.video_posts from anon;
grant select, insert, delete on public.video_posts to authenticated;

drop policy if exists "SinaTok public video post reads" on public.video_posts;
drop policy if exists "SinaTok authenticated video post reads" on public.video_posts;
create policy "SinaTok authenticated video post reads"
  on public.video_posts for select
  to authenticated
  using (true);

drop policy if exists "SinaTok users create own video posts" on public.video_posts;
create policy "SinaTok users create own video posts"
  on public.video_posts for insert
  to authenticated
  with check (
    auth.uid() = user_id
    and storage_path like (auth.uid()::text || '/%')
  );

drop policy if exists "SinaTok users delete own video posts" on public.video_posts;
create policy "SinaTok users delete own video posts"
  on public.video_posts for delete
  to authenticated
  using (auth.uid() = user_id);

-- اجعل حاوية الفيديوهات خاصة بدل الروابط العامة.
update storage.buckets
set public = false
where id = 'videos';

drop policy if exists "SinaTok public videos read" on storage.objects;
drop policy if exists "SinaTok authenticated videos read" on storage.objects;
create policy "SinaTok authenticated videos read"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'videos');

drop policy if exists "SinaTok users upload own videos" on storage.objects;
create policy "SinaTok users upload own videos"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'videos'
    and (storage.foldername(name))[1] = auth.uid()::text
    and lower(storage.extension(name)) in ('mp4', 'webm', 'mov', 'm4v', '3gp', 'ogg')
  );

drop policy if exists "SinaTok users delete own videos" on storage.objects;
create policy "SinaTok users delete own videos"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'videos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );


-- تفاعلات الفيديوهات: إعجابات وتعليقات مرتبطة بمنشورات الفيديو.
create table if not exists public.video_likes (
  id uuid primary key default gen_random_uuid(),
  video_id uuid not null references public.video_posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint video_likes_video_user_unique unique (video_id, user_id)
);
create index if not exists video_likes_video_id_idx on public.video_likes(video_id);

create table if not exists public.video_comments (
  id uuid primary key default gen_random_uuid(),
  video_id uuid not null references public.video_posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  content text not null check (char_length(trim(content)) between 1 and 500),
  created_at timestamptz not null default now()
);
create index if not exists video_comments_video_created_idx
  on public.video_comments(video_id, created_at desc);

alter table public.video_likes enable row level security;
alter table public.video_comments enable row level security;

drop policy if exists "Signed-in users can read video likes" on public.video_likes;
create policy "Signed-in users can read video likes"
  on public.video_likes for select to authenticated using (true);
drop policy if exists "Users can like videos as themselves" on public.video_likes;
create policy "Users can like videos as themselves"
  on public.video_likes for insert to authenticated
  with check (user_id = (select auth.uid()));
drop policy if exists "Users can remove their own video likes" on public.video_likes;
create policy "Users can remove their own video likes"
  on public.video_likes for delete to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "Signed-in users can read video comments" on public.video_comments;
create policy "Signed-in users can read video comments"
  on public.video_comments for select to authenticated using (true);
drop policy if exists "Users can comment as themselves" on public.video_comments;
create policy "Users can comment as themselves"
  on public.video_comments for insert to authenticated
  with check (user_id = (select auth.uid()));
drop policy if exists "Users can delete their own video comments" on public.video_comments;
create policy "Users can delete their own video comments"
  on public.video_comments for delete to authenticated
  using (user_id = (select auth.uid()));

grant select, insert, delete on public.video_likes to authenticated;
grant select, insert, delete on public.video_comments to authenticated;
