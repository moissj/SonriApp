# Plan 28 — Evoluciones: fecha editable + ventana de edicion 24h con desbloqueo admin, y notificacion de actualizacion PWA

- **ID:** `28_evoluciones-edicion-y-sw-update`
- **Estado:** Pendiente de ejecución
- **Tracker:** [`gestion/tracker/28_evoluciones-edicion-y-sw-update.md`](../tracker/28_evoluciones-edicion-y-sw-update.md)

## Objetivo
Dos features: (A) en Evoluciones, permitir elegir la **fecha** de la consulta (hoy por defecto, admite fechas pasadas) y **editar** una evolución dentro de una ventana de 24h desde su creación; pasada la ventana queda bloqueada, y el `super_admin` puede **reabrir** otra ventana de 24h por evolución (por id, sin leer datos clínicos). (B) Notificación de **actualización PWA**: cuando el Service Worker detecta nueva versión, mostrar aviso con botón **"Actualizar ahora"** que cierra sesión y activa la nueva versión. Fuera de alcance: versionado por campo, auditoría detallada, pantalla admin que navegue evoluciones ajenas.

## Enfoque
`fecha` = fecha clínica editable; `created_at` = timestamp de servidor inmutable; `editable_hasta` = fin de ventana (solo escribible vía RPC admin). Orden: BD/RLS (`capa-datos`) → tipos+service+funciones puras+componentes (`cliente-web`) → `verificador`. Seguridad por RLS fail-closed + privilegios por columna; `@if` solo UX.

## Archivos a crear / modificar
- `supabase/migrations/<ts>_evoluciones_ventana_edicion.sql` (nuevo)
- `src/app/core/services/historias-clinicas.service.ts` (fecha, updateHistoria, tipo editable_hasta)
- `src/app/features/historias-clinicas/evoluciones/evoluciones.ts` + `.html`
- `src/app/features/historias-clinicas/evoluciones/funciones/ventana-edicion.funcion.ts` (+ `.spec.ts`)
- `src/app/core/services/actualizacion.service.ts` (nuevo, SwUpdate) + banner en shell raíz
- `src/app/features/admin/admin.ts` + `.html` + `src/app/core/services/admin.service.ts` (acción desbloquear por id)
- Manual de la pantalla Evoluciones

## Cambios de BD / SQL / RLS
- `ADD COLUMN editable_hasta` (add→backfill `created_at+24h`→set default `now()+24h`→not null).
- Reemplazo policy UPDATE con `now() < editable_hasta`; revoke+grant por columna para blindar `editable_hasta`.
- RPC `desbloquear_evolucion(uuid)` SECURITY DEFINER gateada por `is_super_admin()`, devuelve solo timestamp.
- Idempotente y reversible (DROP COLUMN + restaurar policy + DROP FUNCTION). **Aplicar a prod requiere OK explícito.**

## Reglas de negocio y contrato
- Contrato versionado: `gestion/fase_de_desarrollo/28_evoluciones-edicion-y-sw-update_expediente.json` (si aplica).
- Cero pérdida o sobrescritura silenciosa de datos clínicos existentes.

## Casos de prueba
- *(Casos borde, pruebas unitarias y aislamiento RLS entre consultorios con datos sintéticos)*
