-- SinaTok live PK battle core: two competitors, 3-minute rounds, 3 scored taps per viewer.
alter table public.live_battle_participants
  add column if not exists tap_points bigint not null default 0;

create table if not exists public.live_battle_tap_usage (
  battle_id uuid not null references public.live_battles(id) on delete cascade,
  viewer_id uuid not null references auth.users(id) on delete cascade,
  target_user_id uuid not null references auth.users(id) on delete cascade,
  counted_taps integer not null default 0 check (counted_taps between 0 and 3),
  engagement_taps bigint not null default 0 check (engagement_taps >= 0),
  updated_at timestamptz not null default now(),
  primary key (battle_id, viewer_id)
);
alter table public.live_battle_tap_usage enable row level security;
create unique index if not exists live_battles_one_active_per_room
  on public.live_battles(room_id) where status = 'active';

create or replace function public.start_live_battle(p_room_id uuid, p_opponent_id uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_host uuid := auth.uid(); v_battle_id uuid; v_started timestamptz := now();
begin
  if v_host is null then raise exception 'يجب تسجيل الدخول أولاً'; end if;
  if p_room_id is null or p_opponent_id is null or p_opponent_id = v_host then raise exception 'بيانات التحدي غير صحيحة'; end if;
  if not exists(select 1 from public.live_rooms r where r.id=p_room_id and r.host_id=v_host and r.is_live=true) then raise exception 'صاحب البث فقط يمكنه بدء التحدي'; end if;
  if not exists(select 1 from public.live_room_participants p where p.room_id=p_room_id and p.user_id=p_opponent_id and p.left_at is null) then raise exception 'المتحدي الآخر يجب أن يكون موجوداً في البث'; end if;
  if exists(select 1 from public.live_battles b where b.room_id=p_room_id and b.status='active') then raise exception 'يوجد تحدٍ نشط بالفعل'; end if;
  insert into public.live_battles(room_id,battle_type,status,started_at) values(p_room_id,2,'active',v_started) returning id into v_battle_id;
  insert into public.live_battle_participants(battle_id,user_id) values(v_battle_id,v_host),(v_battle_id,p_opponent_id);
  return jsonb_build_object('success',true,'battle_id',v_battle_id,'started_at',v_started,'ends_at',v_started+interval '3 minutes');
end;
$$;

create or replace function public.register_live_battle_tap(p_battle_id uuid, p_target_user_id uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_viewer uuid := auth.uid(); v_battle public.live_battles%rowtype; v_count integer; v_engagement bigint; v_point_added boolean := false;
begin
  if v_viewer is null then raise exception 'يجب تسجيل الدخول أولاً'; end if;
  select * into v_battle from public.live_battles where id=p_battle_id and status='active' for update;
  if not found or now() >= v_battle.started_at+interval '3 minutes' then raise exception 'انتهى هذا التحدي'; end if;
  if not exists(select 1 from public.live_battle_participants where battle_id=p_battle_id and user_id=p_target_user_id) then raise exception 'المشارك غير موجود في التحدي'; end if;
  select counted_taps into v_count from public.live_battle_tap_usage where battle_id=p_battle_id and viewer_id=v_viewer for update;
  if not found then
    insert into public.live_battle_tap_usage(battle_id,viewer_id,target_user_id,counted_taps,engagement_taps) values(p_battle_id,v_viewer,p_target_user_id,1,1);
    v_point_added := true;
  else
    v_point_added := v_count < 3;
    update public.live_battle_tap_usage set counted_taps=least(3,counted_taps+1),engagement_taps=engagement_taps+1,target_user_id=p_target_user_id,updated_at=now()
      where battle_id=p_battle_id and viewer_id=v_viewer returning engagement_taps into v_engagement;
  end if;
  if v_point_added then update public.live_battle_participants set tap_points=tap_points+1 where battle_id=p_battle_id and user_id=p_target_user_id; end if;
  select engagement_taps into v_engagement from public.live_battle_tap_usage where battle_id=p_battle_id and viewer_id=v_viewer;
  return jsonb_build_object('success',true,'point_added',v_point_added,'engagement_taps',v_engagement);
end;
$$;

create or replace function public.get_live_battle_state(p_room_id uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_user uuid := auth.uid(); v_battle public.live_battles%rowtype; v_result jsonb;
begin
  if v_user is null then raise exception 'يجب تسجيل الدخول أولاً'; end if;
  if not exists(select 1 from public.live_rooms r where r.id=p_room_id and r.is_live=true and
    (r.host_id=v_user or exists(select 1 from public.live_room_participants p where p.room_id=r.id and p.user_id=v_user and p.left_at is null))) then
    raise exception 'غير مصرح بعرض حالة التحدي';
  end if;
  select * into v_battle from public.live_battles where room_id=p_room_id and status='active' order by started_at desc limit 1;
  if not found then return jsonb_build_object('active',false); end if;
  select jsonb_build_object('active',true,'battle_id',v_battle.id,'started_at',v_battle.started_at,'ends_at',v_battle.started_at+interval '3 minutes',
    'participants',coalesce(jsonb_agg(jsonb_build_object('user_id',bp.user_id,'name',coalesce(nullif(up.display_name,''),nullif(up.username,''),'مشارك'),
    'total_coins',bp.total_coins,'tap_points',bp.tap_points,'total_points',bp.total_coins+bp.tap_points) order by bp.joined_at),'[]'::jsonb))
  into v_result from public.live_battle_participants bp left join public.user_profiles up on up.user_id=bp.user_id where bp.battle_id=v_battle.id;
  return v_result;
end;
$$;

create or replace function public.finish_live_battle(p_battle_id uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_battle public.live_battles%rowtype; v_winner uuid; v_user uuid := auth.uid();
begin
  if v_user is null then raise exception 'يجب تسجيل الدخول أولاً'; end if;
  select * into v_battle from public.live_battles where id=p_battle_id for update;
  if not found then raise exception 'التحدي غير موجود'; end if;
  if v_battle.status <> 'active' then return jsonb_build_object('success',true,'status',v_battle.status); end if;
  if now() < v_battle.started_at+interval '3 minutes' and not exists(select 1 from public.live_rooms where id=v_battle.room_id and host_id=v_user) then raise exception 'لا يمكن إنهاء التحدي قبل انتهاء الوقت'; end if;
  select user_id into v_winner from public.live_battle_participants where battle_id=p_battle_id order by total_coins+tap_points desc,joined_at asc limit 1;
  update public.live_battles set status='finished',ended_at=now() where id=p_battle_id;
  return jsonb_build_object('success',true,'status','finished','winner_id',v_winner);
end;
$$;

create or replace function public.apply_live_battle_gift_points()
returns trigger language plpgsql security definer set search_path = '' as $$
declare v_battle_id uuid;
begin
  select id into v_battle_id from public.live_battles where room_id=new.room_id and status='active' and now()<started_at+interval '3 minutes' order by started_at desc limit 1;
  if v_battle_id is not null then update public.live_battle_participants set total_coins=total_coins+new.total_coins where battle_id=v_battle_id and user_id=new.receiver_id; end if;
  return new;
end;
$$;
drop trigger if exists live_battle_gift_points on public.gift_transactions;
create trigger live_battle_gift_points after insert on public.gift_transactions for each row when (new.room_id is not null) execute function public.apply_live_battle_gift_points();
drop trigger if exists live_battle_test_gift_points on public.test_gift_transactions;
create trigger live_battle_test_gift_points after insert on public.test_gift_transactions for each row execute function public.apply_live_battle_gift_points();

revoke all on function public.start_live_battle(uuid,uuid) from public,anon;
revoke all on function public.register_live_battle_tap(uuid,uuid) from public,anon;
revoke all on function public.get_live_battle_state(uuid) from public,anon;
revoke all on function public.finish_live_battle(uuid) from public,anon;
grant execute on function public.start_live_battle(uuid,uuid) to authenticated;
grant execute on function public.register_live_battle_tap(uuid,uuid) to authenticated;
grant execute on function public.get_live_battle_state(uuid) to authenticated;
grant execute on function public.finish_live_battle(uuid) to authenticated;
