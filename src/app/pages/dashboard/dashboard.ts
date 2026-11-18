import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, of } from 'rxjs';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-dashboard',
  styleUrl: './dashboard.css',
  templateUrl: './dashboard.html',
})
export class Dashboard {
  private readonly cuenta = toSignal(inject(AuthService).miCuenta().pipe(
    catchError(() => of(null)),
  ), { initialValue: null });

  protected readonly saludo = computed(() => {
    const cuenta = this.cuenta();
    const nombre = [cuenta?.nombres, cuenta?.apellidos].filter(Boolean).join(' ').trim();
    return nombre ? 'Hola, ' + nombre : 'Bienvenido a ProSys';
  });

  protected readonly hoy = new Date();
  protected readonly fecha = new Intl.DateTimeFormat('es-PE', { dateStyle: 'full' }).format(this.hoy);
}
