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
  using (coalesce((select auth.jwt()->>'is_anonymous')::boolean,false) = false and user_id = (select auth.uid()));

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


-- غرف دردشة سيناتوك ورسائلها الفورية.

create table if not exists public.chat_rooms (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 2 and 60),
  description text not null default '' check (char_length(description) <= 240),
  created_by uuid not null references auth.users(id) on delete cascade,
  is_public boolean not null default true,
  created_at timestamptz not null default now()
);
create table if not exists public.chat_room_members (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.chat_rooms(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'member' check (role in ('host','member')),
  joined_at timestamptz not null default now(),
  constraint chat_room_members_room_user_unique unique (room_id,user_id)
);
create table if not exists public.chat_room_messages (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.chat_rooms(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  content text not null check (char_length(trim(content)) between 1 and 1000),
  created_at timestamptz not null default now()
);
create index if not exists chat_rooms_created_at_idx on public.chat_rooms(created_at desc);
create index if not exists chat_room_members_user_idx on public.chat_room_members(user_id,room_id);
create index if not exists chat_room_messages_room_created_idx on public.chat_room_messages(room_id,created_at desc);
alter table public.chat_rooms enable row level security;
alter table public.chat_room_members enable row level security;
alter table public.chat_room_messages enable row level security;
grant select,insert,update,delete on public.chat_rooms to authenticated;
grant select,insert,delete on public.chat_room_members to authenticated;
grant select,insert on public.chat_room_messages to authenticated;
drop policy if exists "chat rooms visible to signed in users" on public.chat_rooms;
create policy "chat rooms visible to signed in users" on public.chat_rooms for select to authenticated using (coalesce((select auth.jwt()->>'is_anonymous')::boolean,false) = false and (is_public = true or created_by = (select auth.uid())));
drop policy if exists "users create their own chat rooms" on public.chat_rooms;
create policy "users create their own chat rooms" on public.chat_rooms for insert to authenticated with check (coalesce((select auth.jwt()->>'is_anonymous')::boolean,false) = false and created_by = (select auth.uid()));
drop policy if exists "hosts update their chat rooms" on public.chat_rooms;
create policy "hosts update their chat rooms" on public.chat_rooms for update to authenticated using (created_by = (select auth.uid())) with check (created_by = (select auth.uid()));
drop policy if exists "hosts delete their chat rooms" on public.chat_rooms;
create policy "hosts delete their chat rooms" on public.chat_rooms for delete to authenticated using (coalesce((select auth.jwt()->>'is_anonymous')::boolean,false) = false and created_by = (select auth.uid()));
drop policy if exists "members can read public room members" on public.chat_room_members;
create policy "members can read public room members" on public.chat_room_members for select to authenticated using (coalesce((select auth.jwt()->>'is_anonymous')::boolean,false) = false and (user_id = (select auth.uid()) or exists (select 1 from public.chat_rooms r where r.id = room_id and r.is_public = true)));
drop policy if exists "users join public chat rooms as themselves" on public.chat_room_members;
create policy "users join public chat rooms as themselves" on public.chat_room_members for insert to authenticated with check (coalesce((select auth.jwt()->>'is_anonymous')::boolean,false) = false and user_id = (select auth.uid()) and exists (select 1 from public.chat_rooms r where r.id = room_id and (r.is_public = true or r.created_by = (select auth.uid()))));
drop policy if exists "users leave rooms themselves" on public.chat_room_members;
create policy "users leave rooms themselves" on public.chat_room_members for delete to authenticated using (user_id = (select auth.uid()));
drop policy if exists "room members read room messages" on public.chat_room_messages;
create policy "room members read room messages" on public.chat_room_messages for select to authenticated using (coalesce((select auth.jwt()->>'is_anonymous')::boolean,false) = false and exists (select 1 from public.chat_room_members m where m.room_id = chat_room_messages.room_id and m.user_id = (select auth.uid())));
drop policy if exists "room members send messages as themselves" on public.chat_room_messages;
create policy "room members send messages as themselves" on public.chat_room_messages for insert to authenticated with check (coalesce((select auth.jwt()->>'is_anonymous')::boolean,false) = false and user_id = (select auth.uid()) and exists (select 1 from public.chat_room_members m where m.room_id = chat_room_messages.room_id and m.user_id = (select auth.uid())));
create or replace function public.add_chat_room_creator() returns trigger language plpgsql set search_path = '' as $$
begin
  insert into public.chat_room_members(room_id,user_id,role) values (new.id,new.created_by,'host') on conflict (room_id,user_id) do nothing;
  return new;
end;
$$;
drop trigger if exists chat_room_add_creator on public.chat_rooms;
create trigger chat_room_add_creator after insert on public.chat_rooms for each row execute function public.add_chat_room_creator();
