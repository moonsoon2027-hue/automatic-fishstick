-- Enforce a single allowance of three scored taps per viewer per battle.
alter table public.live_battle_tap_usage drop constraint if exists live_battle_tap_usage_pkey;
alter table public.live_battle_tap_usage add constraint live_battle_tap_usage_pkey primary key (battle_id,viewer_id);

create or replace function public.register_live_battle_tap(p_battle_id uuid, p_target_user_id uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_viewer uuid := auth.uid();
  v_battle public.live_battles%rowtype;
  v_count integer;
  v_engagement bigint;
  v_point_added boolean := false;
begin
  if v_viewer is null then raise exception 'يجب تسجيل الدخول أولاً'; end if;
  select b.* into v_battle from public.live_battles b
   join public.live_rooms r on r.id=b.room_id
   where b.id=p_battle_id and b.status='active' and r.is_live=true
     and (r.host_id=v_viewer or exists(select 1 from public.live_room_participants p where p.room_id=r.id and p.user_id=v_viewer and p.left_at is null))
   for update of b;
  if not found or now() >= v_battle.started_at + interval '3 minutes' then raise exception 'انتهى هذا التحدي أو لم تعد تشاهد البث'; end if;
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