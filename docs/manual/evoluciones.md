# Historial de evoluciones

**Pantalla:** evoluciones del paciente · dentro de la historia clínica (`/historia-clinica/:pacienteId`)
**Para:** odontólogo
**revisado:** 2026-11-28

## Qué muestra

- **Línea de tiempo** de las consultas del paciente, más recientes primero. Cada tarjeta muestra la **fecha de la consulta**, el motivo y, si aplica, el diagnóstico CIE10.
- Al expandir una tarjeta se ven el **diagnóstico** y las **notas clínicas**, y las acciones de edición.

## Crear una evolución

1. Pulsa **Nueva evolución**.
2. Elige la **Fecha de la consulta**. Por defecto es **hoy** (hora de Colombia), pero puedes registrar **consultas antiguas** seleccionando una fecha pasada. No se permiten fechas futuras.
3. Completa motivo de consulta (obligatorio), diagnóstico CIE10 (buscador), diagnóstico y notas.
4. **Guardar evolución.**

## Editar una evolución

- Puedes editar una evolución (incluida su fecha) **durante las 24 horas siguientes a su creación**. Dentro de ese plazo aparece el botón **Editar** al expandir la tarjeta.
- Pasadas las 24 horas la evolución queda **Bloqueada para edición** (protección de la historia clínica). El botón Editar desaparece.
- Para volver a editar una evolución bloqueada, pulsa **Copiar id** y envía ese identificador al **administrador**, que puede reabrir una ventana de edición de 24 horas (ver _Desbloquear evolución_ en la pantalla de administración).

> La fecha de la consulta es editable; el registro guarda además un sello de tiempo del servidor que no se modifica.

## Aviso de actualización

Cuando se publica una **nueva versión** de la aplicación, aparece arriba un aviso **"Hay una nueva versión disponible"** con el botón **Actualizar ahora**. Al pulsarlo se **cierra tu sesión** y la app se recarga en la última versión. Puedes cerrar el aviso con la **×** y actualizar más tarde.
