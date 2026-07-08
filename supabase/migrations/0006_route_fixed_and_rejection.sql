-- =============================================================================
-- 0006_route_fixed_and_rejection.sql — rotas fixas/diárias e motivo de recusa
-- =============================================================================

alter table public.routes
  add column if not exists is_fixed boolean not null default false;

alter table public.route_requests
  add column if not exists is_fixed boolean not null default false;

alter table public.route_requests
  add column if not exists rejection_reason text;

create or replace function public.handle_route_request_approval()
returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.status = 'approved' and old.status is distinct from 'approved' then
    if new.kind = 'create' then
      insert into public.routes
        (title, origin, destination, description, departure_time, duration_min, is_fixed, created_by)
      values
        (new.title, new.origin, new.destination, new.description,
         new.departure_time, new.duration_min, new.is_fixed, new.requested_by);
    elsif new.kind = 'edit' and new.route_id is not null then
      update public.routes set
        title          = new.title,
        origin         = new.origin,
        destination    = new.destination,
        description    = new.description,
        departure_time = new.departure_time,
        duration_min   = new.duration_min,
        is_fixed       = new.is_fixed
      where id = new.route_id;
    end if;
    new.reviewed_by := auth.uid();
    new.reviewed_at := now();
    new.rejection_reason := null;
  elsif new.status = 'rejected' and old.status is distinct from 'rejected' then
    if coalesce(btrim(new.rejection_reason), '') = '' then
      raise exception 'Informe o motivo da recusa';
    end if;
    new.reviewed_by := auth.uid();
    new.reviewed_at := now();
  end if;
  return new;
end;
$$;

drop trigger if exists trg_handle_route_request_approval on public.route_requests;
create trigger trg_handle_route_request_approval
  before update on public.route_requests
  for each row execute function public.handle_route_request_approval();
