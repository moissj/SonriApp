# Tracker 28 — Evoluciones: fecha editable + ventana de edicion 24h con desbloqueo admin, y notificacion de actualizacion PWA

- **Plan:** [`28_evoluciones-edicion-y-sw-update_plan.md`](../fase_de_desarrollo/28_evoluciones-edicion-y-sw-update_plan.md)
- **Herramienta en uso:** Claude

## Checklist
- [x] Revisar plan y contrato (`28_..._expediente.json` v1)
- [x] Pista datos: migración `20261128120000_evoluciones_ventana_edicion.sql` (editable_hasta + RLS UPDATE con ventana + grants por columna + RPC `desbloquear_evolucion`). Verificada por lectura; sin aplicar a prod.
- [x] Pista cliente: service (fecha/updateHistoria/rpc) + función pura `esEditable`+spec + evoluciones (fecha+editar+bloqueo+copiar id) + admin desbloqueo + `actualizacion.service` + banner shell (`cliente-web`)
- [x] Manual pantalla Evoluciones (`docs/manual/evoluciones.md`, incl. aviso de actualización)
- [x] Gates locales: tsc 0 ✓ · sincronizar 19 ✓ · tests 144/144 ✓ · build OK (solo warning preexistente NG8113)
- [x] Revisión adversarial (`verificador`): apto, 0 críticos. ALTO cerrado (blindaje INSERT de `editable_hasta`) + log sensible endurecido. Deuda menor: `admin.ts` >200 líneas (preexistente).
- [x] Re-gates tras fixes: tsc 0 · 144/144 · build OK
- [x] Commit local
- [ ] **Pendiente OK explícito:** aplicar migración `20261128120000` a prod + `git push`
- [ ] OK explícito + aplicar migración a prod + commit (sin atribución IA)
