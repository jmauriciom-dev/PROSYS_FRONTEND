import { DecimalPipe } from '@angular/common';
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
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import {
  DetalleCatalogoModeloAdmin,
  DetalleEstructuraModeloAdmin,
  MetricasModeloAdmin,
  NodoModeloAdmin,
  RespuestaSimulacionAdmin,
  RespuestaSimulacionCatalogoAdmin,
  RespuestaValidacionModelosAdmin,
  ResumenCatalogoModeloAdmin,
  TablaCpdAdmin,
  TabExploradorModelos,
  TipoModeloCatalogoAdmin,
} from '../../core/models/admin-modelos';
import { AdminModelosService } from '../../core/services/admin-modelos.service';
import { FichaModeloComponent } from './components/ficha-modelo/ficha-modelo';
import { GrafoBayesianoComponent } from './components/grafo-bayesiano/grafo-bayesiano';
import { InspectorNodoComponent } from './components/inspector-nodo/inspector-nodo';
import { SelectorModeloComponent } from './components/selector-modelo/selector-modelo';
import { SimuladorModeloComponent } from './components/simulador-modelo/simulador-modelo';
import { SimuladorNoClinicoComponent } from './components/simulador-no-clinico/simulador-no-clinico';
import { TablaCpdComponent } from './components/tabla-cpd/tabla-cpd';

export type FiltroCategoriaCatalogo = 'todos' | TipoModeloCatalogoAdmin;

function leerNumero(obj: Record<string, unknown> | null | undefined, clave: string): number | null {
  if (!obj) return null;
  const val = obj[clave];
  return typeof val === 'number' && Number.isFinite(val) ? val : null;
}

function adaptarDetalleCatalogo(det: DetalleCatalogoModeloAdmin): DetalleEstructuraModeloAdmin | null {
  if (det.tipo_categoria === 'conceptual') {
    return null;
  }
  if (det.tipo_categoria === 'clinico' && det.detalle_clinico) {
    return det.detalle_clinico;
  }

  const m = det.metricas_epidemiologicas ?? {};
  const metricas: MetricasModeloAdmin = {
    roc_auc: leerNumero(m, 'roc_auc'),
    brier_score: leerNumero(m, 'brier_score'),
    log_loss: leerNumero(m, 'log_loss'),
    accuracy: null,
    sensibilidad_recall: null,
    especificidad: null,
    precision: null,
    f1_score: null,
    indice_youden: null,
    umbral_evaluacion: leerNumero(m, 'umbral_operativo'),
    umbral_experimental: leerNumero(m, 'umbral_operativo') ?? 0,
    criterio_seleccion_umbral: String(m['estado_umbral'] ?? 'EVALUACION_EPIDEMIOLOGICA'),
    casos_entrenamiento: null,
    casos_prueba: leerNumero(m, 'n_registros_test') ?? leerNumero(m, 'n_pacientes_test'),
    pacientes_entrenamiento: null,
    pacientes_prueba: leerNumero(m, 'n_pacientes_test'),
    positivos_entrenamiento: null,
    positivos_prueba: leerNumero(m, 'positivos_test'),
    matriz_confusion: null,
  };

  return {
    clave: det.clave,
    nombre_legible: det.nombre_legible,
    nombre_modelo: det.nombre_modelo,
    enfermedad: det.clave,
    version: det.version,
    estado: det.estado,
    tipo_modelo: det.tipo_modelo,
    estructura: det.estructura,
    estimador: det.estimador ?? 'DiscreteBayesianNetwork',
    prior: det.estrategia_desbalance ?? null,
    equivalent_sample_size: null,
    semilla_utilizada: det.semilla_utilizada ?? null,
    proporcion_prueba: null,
    fecha_entrenamiento: det.fecha_entrenamiento ?? null,
    objetivo: det.objetivo,
    objetivo_legible: det.objetivo_legible,
    numero_nodos: det.numero_nodos,
    numero_aristas: det.numero_aristas,
    numero_cpds: det.numero_cpds,
    validado: det.validado,
    archivo_pkl: det.archivo_pkl ?? {
      nombre_archivo: '',
      ruta_relativa: '',
      sha256: '',
      tamano_bytes: 0,
      fecha_modificacion_iso: '',
    },
    metricas,
    nodos: det.nodos,
    aristas: det.aristas,
    variables_evidencia: det.variables_evidencia,
    advertencias: det.advertencias,
    limitaciones: det.limitaciones,
    nota_probabilistica: det.nota_probabilistica,
  };
}

@Component({
  selector: 'app-admin-modelos',
  standalone: true,
  imports: [
    DecimalPipe,
    SelectorModeloComponent,
    GrafoBayesianoComponent,
    InspectorNodoComponent,
    TablaCpdComponent,
    SimuladorModeloComponent,
    SimuladorNoClinicoComponent,
    FichaModeloComponent,
  ],
  templateUrl: './admin-modelos.html',
  styleUrl: './admin-modelos.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminModelos implements OnInit {
  private readonly adminModelosService = inject(AdminModelosService);
  private readonly destroyRef = inject(DestroyRef);

  readonly categoriasFiltro: readonly { valor: FiltroCategoriaCatalogo; etiqueta: string }[] = [
    { valor: 'todos', etiqueta: 'Todos' },
    { valor: 'clinico', etiqueta: 'Clínicos' },
    { valor: 'epidemiologico', etiqueta: 'Epidemiológicos' },
    { valor: 'experimental', etiqueta: 'Experimentales' },
    { valor: 'bloqueado', etiqueta: 'Bloqueados' },
    { valor: 'conceptual', etiqueta: 'Conceptuales' },
  ];

  readonly modelos = signal<ResumenCatalogoModeloAdmin[]>([]);
  readonly filtroCategoria = signal<FiltroCategoriaCatalogo>('todos');
  readonly validacion = signal<RespuestaValidacionModelosAdmin | null>(null);
  readonly modeloActualClave = signal<string | null>(null);
  readonly detalleCatalogo = signal<DetalleCatalogoModeloAdmin | null>(null);
  readonly tabActiva = signal<TabExploradorModelos>('estructura');

  readonly nodoSeleccionadoId = signal<string | null>(null);
  readonly cpdActual = signal<TablaCpdAdmin | null>(null);
  readonly simulacion = signal<RespuestaSimulacionAdmin | null>(null);
  readonly simulacionCatalogo = signal<RespuestaSimulacionCatalogoAdmin | null>(null);

  readonly cargandoInicial = signal<boolean>(true);
  readonly cargandoDetalle = signal<boolean>(false);
  readonly cargandoCpd = signal<boolean>(false);
  readonly simulando = signal<boolean>(false);
  readonly error = signal<string | null>(null);
  readonly errorCpd = signal<string | null>(null);
  readonly errorSimulacion = signal<string | null>(null);

  readonly conteosPorCategoria = computed<Record<FiltroCategoriaCatalogo, number>>(() => {
    const lista = this.modelos();
    return {
      todos: lista.length,
      clinico: lista.filter((m) => m.tipo_categoria === 'clinico').length,
      epidemiologico: lista.filter((m) => m.tipo_categoria === 'epidemiologico').length,
      experimental: lista.filter((m) => m.tipo_categoria === 'experimental').length,
      bloqueado: lista.filter((m) => m.tipo_categoria === 'bloqueado').length,
      conceptual: lista.filter((m) => m.tipo_categoria === 'conceptual').length,
    };
  });

  readonly modelosFiltrados = computed<ResumenCatalogoModeloAdmin[]>(() => {
    const filtro = this.filtroCategoria();
    const lista = this.modelos();
    return filtro === 'todos' ? lista : lista.filter((m) => m.tipo_categoria === filtro);
  });

  readonly detalle = computed<DetalleEstructuraModeloAdmin | null>(() => {
    const det = this.detalleCatalogo();
    return det ? adaptarDetalleCatalogo(det) : null;
  });

  readonly nodoSeleccionado = computed<NodoModeloAdmin | null>(() => {
    const det = this.detalle();
    const id = this.nodoSeleccionadoId();
    if (!det || !id) return null;
    return det.nodos.find((n) => n.id === id) ?? null;
  });

  readonly simulacionParaGrafo = computed<RespuestaSimulacionAdmin | null>(() => {
    const det = this.detalleCatalogo();
    if (!det) return null;
    if (det.tipo_categoria === 'clinico') {
      return this.simulacion();
    }
    const simCat = this.simulacionCatalogo();
    if (!simCat) return null;
    const metricasUmbral = leerNumero(det.metricas_epidemiologicas, 'umbral_operativo') ?? 0;
    return {
      enfermedad: simCat.modelo_id,
      nombre_legible: simCat.nombre_legible,
      nombre_modelo: simCat.nombre_modelo,
      objetivo: simCat.objetivo,
      probabilidad_presencia: simCat.probabilidad_presencia,
      probabilidad_ausencia: simCat.probabilidad_ausencia,
      probabilidad_porcentaje: simCat.probabilidad_porcentaje,
      umbral_experimental: metricasUmbral,
      senal_probabilistica_positiva: false,
      evidencias_utilizadas: simCat.evidencias_utilizadas,
      evidencias_descartadas: Object.entries(simCat.evidencias_descartadas).map(
        ([variable, motivo]) => ({ variable, motivo: String(motivo) }),
      ),
      advertencias: det.advertencias,
      version: det.version,
      duracion_ms: simCat.duracion_ms,
      avisos_simulacion: simCat.avisos_simulacion,
    };
  });

  readonly metricasNoClinicas = computed(() => {
    const det = this.detalleCatalogo();
    if (!det || det.tipo_categoria === 'clinico' || !det.metricas_epidemiologicas) {
      return null;
    }
    const m = det.metricas_epidemiologicas;
    return {
      roc_auc: leerNumero(m, 'roc_auc'),
      pr_auc: leerNumero(m, 'pr_auc'),
      brier_score: leerNumero(m, 'brier_score'),
      log_loss: leerNumero(m, 'log_loss'),
      ece: leerNumero(m, 'ece'),
      prevalencia_base: leerNumero(m, 'prevalencia_base'),
      ratio_pr_sobre_prevalencia: leerNumero(m, 'ratio_pr_sobre_prevalencia'),
      n_pacientes_test: leerNumero(m, 'n_pacientes_test'),
      positivos_test: leerNumero(m, 'positivos_test'),
      umbral_operativo: leerNumero(m, 'umbral_operativo'),
      estado_umbral: typeof m['estado_umbral'] === 'string' ? m['estado_umbral'] : 'N/D',
    };
  });

  readonly aristasConceptuales = computed(() => {
    const det = this.detalleCatalogo();
    const raw = det?.diseno_conceptual?.estructura_conceptual?.['aristas_propuestas'];
    if (!Array.isArray(raw)) return [] as { origen: string; destino: string }[];
    return raw
      .filter((e): e is Record<string, unknown> => typeof e === 'object' && e !== null)
      .map((e) => ({
        origen: String(e['origen'] ?? ''),
        destino: String(e['destino'] ?? ''),
      }));
  });

  ngOnInit(): void {
    this.cargarDatosIniciales();
  }

  cargarDatosIniciales(): void {
    this.cargandoInicial.set(true);
    this.error.set(null);

    forkJoin({
      catalogo: this.adminModelosService.listarCatalogo(),
      validacion: this.adminModelosService.obtenerValidacion().pipe(catchError(() => of(null))),
    })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ catalogo, validacion }) => {
          this.modelos.set(catalogo);
          this.validacion.set(validacion);
          this.cargandoInicial.set(false);

          if (catalogo.length > 0) {
            const inicial = catalogo.find((m) => m.clave === 'neumonia') ?? catalogo[0];
            this.cargarDetalleModelo(inicial.tipo_categoria, inicial.clave);
          }
        },
        error: (err) => {
          this.cargandoInicial.set(false);
          this.error.set(
            err?.error?.detail ?? 'No fue posible cargar el catálogo de modelos probabilísticos.',
          );
        },
      });
  }

  cambiarFiltroCategoria(filtro: FiltroCategoriaCatalogo): void {
    this.filtroCategoria.set(filtro);
    const filtrados = this.modelosFiltrados();
    const actual = this.modeloActualClave();
    if (filtrados.length > 0 && !filtrados.some((m) => m.clave === actual)) {
      const primero = filtrados[0];
      this.cargarDetalleModelo(primero.tipo_categoria, primero.clave);
    }
  }

  seleccionarModelo(clave: string): void {
    if (this.modeloActualClave() === clave && this.detalleCatalogo()) return;
    const item = this.modelos().find((m) => m.clave === clave);
    const tipo: TipoModeloCatalogoAdmin = item?.tipo_categoria ?? 'clinico';
    this.cargarDetalleModelo(tipo, clave);
  }

  private cargarDetalleModelo(tipo: TipoModeloCatalogoAdmin, clave: string): void {
    this.modeloActualClave.set(clave);
    this.cargandoDetalle.set(true);
    this.error.set(null);
    this.cpdActual.set(null);
    this.simulacion.set(null);
    this.simulacionCatalogo.set(null);
    this.errorCpd.set(null);
    this.errorSimulacion.set(null);

    this.adminModelosService
      .obtenerDetalleCatalogo(tipo, clave)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (det) => {
          this.detalleCatalogo.set(det);
          this.nodoSeleccionadoId.set(det.objetivo || det.nodos[0]?.id || null);
          this.cargandoDetalle.set(false);

          if (det.tipo_categoria === 'conceptual') {
            this.tabActiva.set('ficha');
            return;
          }
          if (!det.permite_simulacion && this.tabActiva() === 'simulador') {
            this.tabActiva.set('estructura');
          }
          if (this.tabActiva() === 'cpds' && det.permite_cpd) {
            this.cargarCpdActual();
          }
        },
        error: (err) => {
          this.cargandoDetalle.set(false);
          this.error.set(err?.error?.detail ?? `No fue posible cargar el modelo ${clave}.`);
        },
      });
  }

  cambiarTab(tab: TabExploradorModelos): void {
    const det = this.detalleCatalogo();
    if (det && !det.permite_simulacion && tab === 'simulador') {
      return;
    }
    if (det && !det.permite_cpd && tab === 'cpds') {
      return;
    }
    this.tabActiva.set(tab);
    if (tab === 'cpds') {
      this.cargarCpdActual();
    }
  }

  seleccionarNodo(nodoId: string): void {
    this.nodoSeleccionadoId.set(nodoId);
    if (this.tabActiva() === 'cpds') {
      this.cargarCpdActual();
    }
  }

  abrirCpdDesdeInspector(nodoId: string): void {
    const det = this.detalleCatalogo();
    if (!det || !det.permite_cpd) return;
    this.nodoSeleccionadoId.set(nodoId);
    this.tabActiva.set('cpds');
    this.cargarCpdActual();
  }

  private cargarCpdActual(): void {
    const det = this.detalleCatalogo();
    const nodo = this.nodoSeleccionadoId();
    if (!det || !det.permite_cpd || !nodo) return;

    this.cargandoCpd.set(true);
    this.errorCpd.set(null);

    this.adminModelosService
      .obtenerCpdCatalogo(det.tipo_categoria, det.clave, nodo)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (cpd) => {
          this.cpdActual.set(cpd);
          this.cargandoCpd.set(false);
        },
        error: (err) => {
          this.cargandoCpd.set(false);
          this.errorCpd.set(err?.error?.detail ?? `No fue posible consultar la CPD de ${nodo}.`);
        },
      });
  }

  ejecutarSimulacion(evidencias: Record<string, string>): void {
    const det = this.detalleCatalogo();
    if (!det || !det.permite_simulacion) return;

    this.simulando.set(true);
    this.errorSimulacion.set(null);

    if (det.tipo_categoria === 'clinico') {
      this.adminModelosService
        .simularModelo(det.clave, evidencias)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (res) => {
            this.simulacion.set(res);
            this.simulando.set(false);
          },
          error: (err) => {
            this.simulando.set(false);
            this.errorSimulacion.set(err?.error?.detail ?? 'Error al ejecutar simulación clínica.');
          },
        });
      return;
    }

    this.adminModelosService
      .simularCatalogo(det.tipo_categoria, det.clave, evidencias)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this.simulacionCatalogo.set(res);
          this.simulando.set(false);
        },
        error: (err) => {
          this.simulando.set(false);
          this.errorSimulacion.set(
            err?.error?.detail ?? 'Error al ejecutar simulación administrativa experimental.',
          );
        },
      });
  }

  limpiarSimulacion(): void {
    this.simulacion.set(null);
    this.simulacionCatalogo.set(null);
    this.errorSimulacion.set(null);
  }

  irAlGrafoDesdeSimulador(): void {
    this.tabActiva.set('estructura');
  }

  revalidarModelos(): void {
    this.adminModelosService
      .obtenerValidacion()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (val) => this.validacion.set(val),
      });
  }
}
