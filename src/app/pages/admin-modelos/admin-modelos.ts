import { DecimalPipe, SlicePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  DetalleEstructuraModeloAdmin,
  RespuestaSimulacionAdmin,
  RespuestaValidacionModelosAdmin,
  ResumenModeloAdmin,
  TabExploradorModelos,
  TablaCpdAdmin,
} from '../../core/models/admin-modelos';
import { AdminModelosService } from '../../core/services/admin-modelos.service';
import { FichaModeloComponent } from './components/ficha-modelo/ficha-modelo';
import { GrafoBayesianoComponent } from './components/grafo-bayesiano/grafo-bayesiano';
import { InspectorNodoComponent } from './components/inspector-nodo/inspector-nodo';
import { SelectorModeloComponent } from './components/selector-modelo/selector-modelo';
import { SimuladorModeloComponent } from './components/simulador-modelo/simulador-modelo';
import { TablaCpdComponent } from './components/tabla-cpd/tabla-cpd';

@Component({
  selector: 'app-admin-modelos',
  standalone: true,
  imports: [
    DecimalPipe,
    SlicePipe,
    SelectorModeloComponent,
    GrafoBayesianoComponent,
    InspectorNodoComponent,
    TablaCpdComponent,
    SimuladorModeloComponent,
    FichaModeloComponent,
  ],
  templateUrl: './admin-modelos.html',
  styleUrl: './admin-modelos.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminModelos implements OnInit {
  private readonly adminModelosService = inject(AdminModelosService);
  private readonly destroyRef = inject(DestroyRef);

  readonly modelos = signal<ResumenModeloAdmin[]>([]);
  readonly validacion = signal<RespuestaValidacionModelosAdmin | null>(null);
  readonly modeloActualClave = signal<string | null>(null);
  readonly detalle = signal<DetalleEstructuraModeloAdmin | null>(null);
  readonly nodoSeleccionadoId = signal<string | null>(null);
  readonly cpdActual = signal<TablaCpdAdmin | null>(null);
  readonly simulacionActual = signal<RespuestaSimulacionAdmin | null>(null);
  readonly tabActivo = signal<TabExploradorModelos>('estructura');

  readonly cargandoListado = signal<boolean>(true);
  readonly cargandoDetalle = signal<boolean>(false);
  readonly cargandoCpd = signal<boolean>(false);
  readonly simulando = signal<boolean>(false);
  readonly cargandoValidacion = signal<boolean>(false);

  readonly errorGeneral = signal<string | null>(null);
  readonly errorCpd = signal<string | null>(null);
  readonly errorSimulacion = signal<string | null>(null);

  readonly nodoSeleccionado = computed(() => {
    const det = this.detalle();
    const id = this.nodoSeleccionadoId();
    if (!det || !id) return null;
    return det.nodos.find((n) => n.id === id) ?? null;
  });

  readonly modelosValidosCount = computed(() => {
    const val = this.validacion();
    if (!val) return 0;
    return val.modelos.filter(
      (m) => m.archivos_presentes && m.pkl_cargado && m.check_model && m.cpds_coinciden_con_nodos,
    ).length;
  });

  ngOnInit(): void {
    this.cargarInicio();
  }

  cargarInicio(): void {
    this.cargandoListado.set(true);
    this.errorGeneral.set(null);

    this.adminModelosService
      .listarModelos()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (lista) => {
          this.modelos.set(lista);
          this.cargandoListado.set(false);
          if (lista.length > 0) {
            const clave = this.modeloActualClave() ?? lista[0].clave;
            this.seleccionarModelo(clave);
          }
        },
        error: (err) => {
          this.cargandoListado.set(false);
          this.errorGeneral.set(
            this.extraerMensajeError(
              err,
              'No fue posible obtener el catálogo de modelos probabilísticos.',
            ),
          );
        },
      });

    this.revalidarTodos();
  }

  revalidarTodos(): void {
    this.cargandoValidacion.set(true);
    this.adminModelosService
      .obtenerValidacion()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this.validacion.set(res);
          this.cargandoValidacion.set(false);
        },
        error: () => {
          this.cargandoValidacion.set(false);
        },
      });
  }

  seleccionarModelo(clave: string): void {
    this.modeloActualClave.set(clave);
    this.simulacionActual.set(null);
    this.cpdActual.set(null);
    this.errorCpd.set(null);
    this.errorSimulacion.set(null);
    this.errorGeneral.set(null);
    this.cargandoDetalle.set(true);

    this.adminModelosService
      .obtenerDetalleModelo(clave)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (det) => {
          this.detalle.set(det);
          const nodoInicial = det.objetivo || det.nodos[0]?.id || null;
          this.nodoSeleccionadoId.set(nodoInicial);
          this.cargandoDetalle.set(false);

          if (this.tabActivo() === 'cpds' && nodoInicial) {
            this.cargarCpdNodo(nodoInicial);
          }
        },
        error: (err) => {
          this.cargandoDetalle.set(false);
          this.detalle.set(null);
          this.errorGeneral.set(
            this.extraerMensajeError(
              err,
              `No fue posible cargar la estructura del modelo '${clave}'.`,
            ),
          );
        },
      });
  }

  cambiarTab(tab: TabExploradorModelos): void {
    this.tabActivo.set(tab);
    if (tab === 'cpds') {
      const det = this.detalle();
      const nodoId = this.nodoSeleccionadoId() ?? det?.objetivo ?? det?.nodos[0]?.id ?? null;
      if (det && nodoId) {
        this.nodoSeleccionadoId.set(nodoId);
        const actual = this.cpdActual();
        if (!actual || actual.enfermedad !== det.clave || actual.variable !== nodoId) {
          this.cargarCpdNodo(nodoId);
        }
      }
    }
  }

  seleccionarNodo(nodoId: string): void {
    this.nodoSeleccionadoId.set(nodoId);
    if (this.tabActivo() === 'cpds') {
      this.cargarCpdNodo(nodoId);
    }
  }

  verCpdDeNodo(nodoId: string): void {
    this.nodoSeleccionadoId.set(nodoId);
    this.tabActivo.set('cpds');
    this.cargarCpdNodo(nodoId);
  }

  cargarCpdNodo(nodoId: string): void {
    const clave = this.detalle()?.clave ?? this.modeloActualClave();
    if (!clave || !nodoId) return;

    this.nodoSeleccionadoId.set(nodoId);
    this.cargandoCpd.set(true);
    this.errorCpd.set(null);

    this.adminModelosService
      .obtenerCpdNodo(clave, nodoId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (tabla) => {
          this.cpdActual.set(tabla);
          this.cargandoCpd.set(false);
        },
        error: (err) => {
          this.cpdActual.set(null);
          this.cargandoCpd.set(false);
          this.errorCpd.set(
            this.extraerMensajeError(
              err,
              `No fue posible obtener la tabla CPD de '${nodoId}'.`,
            ),
          );
        },
      });
  }

  ejecutarSimulacion(evidencias: Record<string, string>): void {
    const clave = this.detalle()?.clave ?? this.modeloActualClave();
    if (!clave) return;

    this.simulando.set(true);
    this.errorSimulacion.set(null);

    this.adminModelosService
      .simularModelo(clave, evidencias)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this.simulacionActual.set(res);
          this.simulando.set(false);
        },
        error: (err) => {
          this.simulando.set(false);
          this.errorSimulacion.set(
            this.extraerMensajeError(
              err,
              'No fue posible ejecutar la simulación administrativa.',
            ),
          );
        },
      });
  }

  limpiarSimulacion(): void {
    this.simulacionActual.set(null);
    this.errorSimulacion.set(null);
  }

  irAlGrafoDesdeSimulador(): void {
    this.tabActivo.set('estructura');
  }

  private extraerMensajeError(err: unknown, respaldo: string): string {
    if (
      typeof err === 'object' &&
      err !== null &&
      'error' in err &&
      typeof (err as { error?: { detail?: unknown } }).error?.detail === 'string'
    ) {
      return (err as { error: { detail: string } }).error.detail;
    }
    return respaldo;
  }
}
