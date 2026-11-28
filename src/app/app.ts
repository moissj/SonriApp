import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { HeaderComponent } from './layout/header/header';
import { SidenavComponent } from './layout/sidenav/sidenav';
import { BottomNavComponent } from './layout/bottom-nav/bottom-nav';
import { ActualizacionService } from './core/services/actualizacion.service';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map } from 'rxjs';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, HeaderComponent, SidenavComponent, BottomNavComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  private readonly router = inject(Router);
  readonly actualizacion = inject(ActualizacionService);
  /** Posponer el aviso; reaparece en el próximo arranque */
  readonly avisoCerrado = signal(false);

  /** Ocultar navegación en rutas de auth y onboarding */
  readonly showLayout = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      map((e) => {
        const url = (e as NavigationEnd).urlAfterRedirects;
        return !url.startsWith('/auth') && !url.startsWith('/onboarding');
      }),
    ),
    { initialValue: false },
  );
}
