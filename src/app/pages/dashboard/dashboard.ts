import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';

import { AuthService } from '../../core/auth.service';
import type { ResumenConsultaHistorial } from '../../core/models/consulta';
import { ConsultaService } from '../../core/services/consulta.service';
import { hoyISO, PacientesService } from '../pacientes/pacientes.service';

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink],
  styleUrl: './dashboard.css',
  templateUrl: './dashboard.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Dashboard {
  private readonly consultasService = inject(ConsultaService);
  private readonly pacientesService = inject(PacientesService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly cuenta = toSignal(inject(AuthService).miCuenta().pipe(
    catchError(() => of(null)),
  ), { initialValue: null });

  protected readonly saludo = computed(() => {
    const nombre = this.cuenta()?.nombres?.trim();
    return nombre ? `Buen día, ${nombre}` : 'Bienvenido a ProSys';
  });
  protected readonly fechaHoy = hoyISO();
  protected readonly fecha = new Intl.DateTimeFormat('es-PE', { dateStyle: 'full' }).format(new Date());
  protected readonly pacientes = this.pacientesService.pacientes;
  protected readonly cargandoPacientes = this.pacientesService.cargando;
  protected readonly errorPacientes = this.pacientesService.error;
  protected readonly cargandoConsultas = signal(true);
  protected readonly errorConsultas = signal('');
  protected readonly totalConsultas = signal<number | null>(null);
  protected readonly consultasHoy = signal<number | null>(null);
  protected readonly recientes = signal<ResumenConsultaHistorial[]>([]);

  constructor() {
    this.actualizar();
  }

  protected cargarConsultas(): void {
    this.cargandoConsultas.set(true);
    this.errorConsultas.set('');
    forkJoin({
      recientes: this.consultasService.listarHistorial({ limite: 4 }),
      hoy: this.consultasService.listarHistorial({
        fecha_desde: this.fechaHoy,
        fecha_hasta: this.fechaHoy,
        limite: 1,
      }),
    }).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: ({ recientes, hoy }) => {
        this.totalConsultas.set(recientes.total);
        this.consultasHoy.set(hoy.total);
        this.recientes.set(recientes.items);
        this.cargandoConsultas.set(false);
      },
      error: () => {
        this.totalConsultas.set(null);
        this.consultasHoy.set(null);
        this.recientes.set([]);
        this.errorConsultas.set('No se pudo cargar la actividad clínica.');
        this.cargandoConsultas.set(false);
      },
    });
  }

  protected actualizar(): void {
    this.pacientesService.cargarPacientes();
    this.cargarConsultas();
  }

  protected fechaConsulta(valor: string): string {
    const fecha = new Date(valor);
    return Number.isNaN(fecha.getTime())
      ? 'Fecha no disponible'
      : new Intl.DateTimeFormat('es-PE', { day: 'numeric', month: 'short', year: 'numeric' }).format(fecha);
  }

  protected nombreDiagnostico(valor: string | null): string {
    if (!valor || valor === 'sin_conclusion') return 'Sin conclusión registrada';
    if (valor === 'otro') return 'Otro diagnóstico';
    return valor.replaceAll('_', ' ').replace(/^./, (letra) => letra.toUpperCase());
  }
}
