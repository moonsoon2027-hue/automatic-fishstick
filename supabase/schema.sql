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
