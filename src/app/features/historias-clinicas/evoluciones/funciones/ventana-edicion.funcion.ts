/** Indica si la ventana de edición (editable_hasta, ISO) sigue abierta. El control real es RLS. */
export function esEditable(editableHasta: string, ahora: Date = new Date()): boolean {
  return new Date(editableHasta) > ahora;
}
