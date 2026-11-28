import { DestroyRef, Injectable, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { SwUpdate, VersionReadyEvent } from '@angular/service-worker';
import { filter } from 'rxjs';
import { AuthService } from './auth.service';

/** Detecta nuevas versiones desplegadas (PWA) y las aplica cerrando sesión. */
@Injectable({ providedIn: 'root' })
export class ActualizacionService {
  private readonly swUpdate = inject(SwUpdate);
  private readonly auth = inject(AuthService);

  private readonly _disponible = signal(false);
  readonly disponible = this._disponible.asReadonly();

  constructor() {
    if (!this.swUpdate.isEnabled) return;
    this.swUpdate.versionUpdates
      .pipe(
        filter((e): e is VersionReadyEvent => e.type === 'VERSION_READY'),
        takeUntilDestroyed(inject(DestroyRef)),
      )
      .subscribe(() => this._disponible.set(true));
  }

  async actualizarAhora(): Promise<void> {
    try {
      await this.auth.logout();
      await this.swUpdate.activateUpdate();
    } finally {
      document.location.reload();
    }
  }
}
