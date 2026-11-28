import {
  Component,
  ChangeDetectionStrategy,
  inject,
  input,
  signal,
  OnInit,
} from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  HistoriasClinicasService,
  HistoriaClinica,
} from '../../../core/services/historias-clinicas.service';
import { CardComponent } from '../../../shared/components/card/card';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state';
import { CodigoBuscadorComponent } from '../../../shared/components/codigo-buscador/codigo-buscador';
import { Cie10Service } from '../../../core/services/cie10.service';
import { esEditable } from './funciones/ventana-edicion.funcion';

@Component({
  selector: 'app-evoluciones',
  standalone: true,
  imports: [ReactiveFormsModule, DatePipe, CardComponent, EmptyStateComponent, CodigoBuscadorComponent],
  templateUrl: './evoluciones.html',
  styleUrl: './evoluciones.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EvolucionesComponent implements OnInit {
  private readonly historiasService = inject(HistoriasClinicasService);
  private readonly fb = inject(FormBuilder);
  private readonly cie10Service = inject(Cie10Service);

  readonly cie10 = signal<{ codigo: string; descripcion: string } | null>(null);
  readonly buscarCie10 = (q: string) => this.cie10Service.buscar(q);

  /** Id del paciente cuyas evoluciones se gestionan */
  readonly pacienteId = input.required<string>();

  readonly historias = signal<HistoriaClinica[]>([]);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly error = signal<string | null>(null);

  /** Muestra/oculta el formulario de nueva entrada */
  readonly showForm = signal(false);
  /** Id de la entrada expandida (tarjeta colapsable) */
  readonly expandedId = signal<string | null>(null);

  /** Evolución en edición (null = creando) */
  readonly editandoId = signal<string | null>(null);

  /** Hoy en America/Bogota como YYYY-MM-DD (sin desfase de medianoche UTC) */
  readonly hoy = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota' }).format(new Date());
  readonly esEditable = esEditable;

  readonly form = this.fb.nonNullable.group({
    fecha: [this.hoy, [Validators.required]],
    motivo_consulta: ['', [Validators.required, Validators.maxLength(200)]],
    diagnostico: [''],
    notas_clinicas: [''],
  });

  ngOnInit(): void {
    this.load();
  }

  private async load(): Promise<void> {
    this.loading.set(true);
    try {
      this.historias.set(await this.historiasService.getHistorias(this.pacienteId()));
    } catch (err: any) {
      // Solo code/message: el objeto crudo de PostgREST puede traer valores de campos clínicos
      console.error('Error cargando evoluciones:', err?.code ?? err?.message ?? 'desconocido');
      this.error.set('No se pudieron cargar las evoluciones.');
    } finally {
      this.loading.set(false);
    }
  }

  toggleForm(): void {
    this.showForm.update((v) => !v);
    if (!this.showForm()) this.cerrarForm();
  }

  private cerrarForm(): void {
    this.form.reset();
    this.cie10.set(null);
    this.editandoId.set(null);
    this.showForm.set(false);
  }

  editar(h: HistoriaClinica): void {
    this.error.set(null);
    this.editandoId.set(h.id);
    this.form.reset({
      fecha: h.fecha,
      motivo_consulta: h.motivo_consulta,
      diagnostico: h.diagnostico ?? '',
      notas_clinicas: h.notas_clinicas ?? '',
    });
    this.cie10.set(h.cie10_codigo ? { codigo: h.cie10_codigo, descripcion: h.cie10_descripcion ?? '' } : null);
    this.showForm.set(true);
  }

  /** Copia el id para pedir el desbloqueo al administrador */
  async copiarId(id: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(id);
    } catch {
      this.error.set('No se pudo copiar el id.');
    }
  }

  toggleExpand(id: string): void {
    this.expandedId.update((current) => (current === id ? null : id));
  }

  async save(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    this.error.set(null);
    const editId = this.editandoId();
    try {
      const { fecha, motivo_consulta, diagnostico, notas_clinicas } = this.form.getRawValue();
      const datos = {
        fecha,
        motivo_consulta,
        diagnostico: diagnostico.trim() || null,
        notas_clinicas: notas_clinicas.trim() || null,
        cie10_codigo: this.cie10()?.codigo ?? null,
      };
      const guardada = editId
        ? await this.historiasService.updateHistoria(editId, datos)
        : await this.historiasService.addHistoria(this.pacienteId(), datos);
      // La descripción viene del código elegido
      const item = { ...guardada, cie10_descripcion: this.cie10()?.descripcion ?? null };
      this.historias.update((prev) =>
        editId ? prev.map((x) => (x.id === editId ? item : x)) : [item, ...prev],
      );
      this.cerrarForm();
    } catch (err: any) {
      // Solo code/message: evitar eco de valores clínicos en logs (datos-sensibles-salud)
      console.error('Error guardando evolución:', err?.code ?? err?.message ?? 'desconocido');
      this.error.set(
        editId
          ? 'No se pudo editar. La ventana de edición (24 h) pudo expirar; pide al administrador que la reabra.'
          : 'No se pudo guardar la entrada. Intenta de nuevo.',
      );
    } finally {
      this.saving.set(false);
    }
  }
}
