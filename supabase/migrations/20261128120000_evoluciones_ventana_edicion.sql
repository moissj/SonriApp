-- Plan 28: ventana de edicion de 24h para evoluciones (historias_clinicas)
-- y RPC de desbloqueo para super_admin.
-- ADITIVO, idempotente y reversible. Filas existentes quedan bloqueadas
-- (editable_hasta = created_at + 24h, ya vencido).
--
-- REVERSION (manual):
--   drop function if exists public.desbloquear_evolucion(uuid);
--   drop policy if exists "historias: actualizar propias" on public.historias_clinicas;
--   create policy "historias: actualizar propias" on public.historias_clinicas
--     for update using (odontologo_id = auth.uid()) with check (odontologo_id = auth.uid());
--   grant update on public.historias_clinicas to authenticated;
--   grant insert on public.historias_clinicas to authenticated;
--   alter table public.historias_clinicas drop column if exists editable_hasta;

-- 1) Columna (orden critico: backfill antes de default/not null)
alter table public.historias_clinicas add column if not exists editable_hasta timestamptz;
update public.historias_clinicas set editable_hasta = created_at + interval '24 hours' where editable_hasta is null;
alter table public.historias_clinicas alter column editable_hasta set default now() + interval '24 hours';
alter table public.historias_clinicas alter column editable_hasta set not null;

-- 2) Policy UPDATE: la ventana va solo en USING (no en WITH CHECK)
drop policy if exists "historias: actualizar propias" on public.historias_clinicas;
create policy "historias: actualizar propias" on public.historias_clinicas
  for update
  using (odontologo_id = auth.uid() and public.is_cuenta_activa() and now() < editable_hasta)
  with check (odontologo_id = auth.uid() and public.is_cuenta_activa());

-- 3) El odontologo no puede fijar editable_hasta ni en UPDATE ni en INSERT
--    (privilegios por columna). editable_hasta queda a cargo del default
--    (now()+24h) y solo lo mueve la RPC de desbloqueo. created_at/id tampoco
--    son escribibles por el cliente (conservan sus defaults de servidor).
revoke update on public.historias_clinicas from authenticated;
grant update (fecha, motivo_consulta, diagnostico, notas_clinicas, cie10_codigo)
  on public.historias_clinicas to authenticated;
revoke insert on public.historias_clinicas from authenticated;
grant insert (paciente_id, odontologo_id, fecha, motivo_consulta, diagnostico, notas_clinicas, cie10_codigo)
  on public.historias_clinicas to authenticated;

-- 4) RPC de desbloqueo (solo super_admin; no devuelve datos clinicos)
create or replace function public.desbloquear_evolucion(p_id uuid)
returns timestamptz
language plpgsql
security definer
set search_path = public
as $$
declare
  v_nuevo timestamptz;
begin
  if not public.is_super_admin() then
    raise exception 'no autorizado' using errcode = '42501';
  end if;
  update public.historias_clinicas
    set editable_hasta = now() + interval '24 hours'
    where id = p_id
    returning editable_hasta into v_nuevo;
  if v_nuevo is null then
    raise exception 'evolucion no encontrada' using errcode = 'P0002';
  end if;
  return v_nuevo;
end;
$$;
revoke execute on function public.desbloquear_evolucion(uuid) from public, anon;
grant execute on function public.desbloquear_evolucion(uuid) to authenticated;
