import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  HostListener,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  DetalleCatalogoModeloAdmin,
  DetalleEstructuraModeloAdmin,
  MetricasModeloAdmin,
  NodoModeloAdmin,
  obtenerAvisoContextualModelo,
  RespuestaSimulacionAdmin,
  RespuestaSimulacionCatalogoAdmin,
  RespuestaValidacionModelosAdmin,
  ResumenCatalogoModeloAdmin,
  TablaCpdAdmin,
  TabExploradorModelos,
  TipoModeloCatalogoAdmin,
  traducirEstadoEstructura,
  traducirEstadoModelo,
  traducirEtiquetaEstadoCorta,
  traducirTipoCategoria,
} from '../../core/models/admin-modelos';
import { AdminModelosService } from '../../core/services/admin-modelos.service';
import { FichaModeloComponent } from './components/ficha-modelo/ficha-modelo';
import { GrafoBayesianoComponent } from './components/grafo-bayesiano/grafo-bayesiano';
import { InspectorNodoComponent } from './components/inspector-nodo/inspector-nodo';
import { ResumenModeloComponent } from './components/resumen-modelo/resumen-modelo';
import {
  FiltroCategoriaNavegador,
  SelectorModeloComponent,
} from './components/selector-modelo/selector-modelo';
import { SimuladorModeloComponent } from './components/simulador-modelo/simulador-modelo';
import { SimuladorNoClinicoComponent } from './components/simulador-no-clinico/simulador-no-clinico';
import { TablaCpdComponent } from './components/tabla-cpd/tabla-cpd';

function leerNumero(obj: Record<string, unknown> | null | undefined, clave: string): number | null {
  if (!obj) return null;
  const val = obj[clave];
  return typeof val === 'number' && Number.isFinite(val) ? val : null;
}

function leerObjeto(
  obj: Record<string, unknown> | null | undefined,
  clave: string,
): Record<string, unknown> | null {
  if (!obj) return null;
  const val = obj[clave];
  return typeof val === 'object' && val !== null ? (val as Record<string, unknown>) : null;
}

function adaptarDetalleCatalogo(det: DetalleCatalogoModeloAdmin): DetalleEstructuraModeloAdmin | null {
  if (det.tipo_categoria === 'conceptual') {
    return null;
  }
  if (det.tipo_categoria === 'clinico' && det.detalle_clinico) {
    return det.detalle_clinico;
  }

  if (det.tipo_categoria === 'sintetico_experimental') {
    const ms = det.metricas_sinteticas_detalle ?? {};
    const test = leerObjeto(ms, 'test') ?? {};
    const matrizRaw = leerObjeto(test, 'matriz_confusion');
    let matriz: Record<string, number> | null = null;
    if (matrizRaw) {
      matriz = {};
      for (const [k, v] of Object.entries(matrizRaw)) {
        if (typeof v === 'number' && Number.isFinite(v)) {
          matriz[k] = v;
        }
      }
    }
    const umbralExp = leerNumero(ms, 'umbral_experimental') ?? 0.5;
    const metricasSint: MetricasModeloAdmin = {
      roc_auc: leerNumero(test, 'roc_auc'),
      brier_score: leerNumero(test, 'brier_score'),
      log_loss: leerNumero(test, 'log_loss'),
      accuracy: leerNumero(test, 'accuracy'),
      sensibilidad_recall: leerNumero(test, 'sensibilidad'),
      especificidad: leerNumero(test, 'especificidad'),
      precision: leerNumero(test, 'precision'),
      f1_score: leerNumero(test, 'f1'),
      indice_youden: null,
      umbral_evaluacion: umbralExp,
      umbral_experimental: umbralExp,
      criterio_seleccion_umbral: 'Evaluación sobre cohorte sintética de prueba (no clínica)',
      casos_entrenamiento: det.cantidad_registros_sinteticos ?? 20000,
      casos_prueba: leerNumero(test, 'n_registros'),
      pacientes_entrenamiento: det.cantidad_registros_sinteticos ?? 20000,
      pacientes_prueba: leerNumero(test, 'n_registros'),
      positivos_entrenamiento: null,
      positivos_prueba: leerNumero(test, 'positivos'),
      matriz_confusion: matriz,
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
      estimador: det.estimador ?? 'BayesianEstimator',
      prior: det.estrategia_desbalance ?? 'Cohorte sintética controlada',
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
      metricas: metricasSint,
      nodos: det.nodos,
      aristas: det.aristas,
      variables_evidencia: det.variables_evidencia,
      advertencias: det.advertencias,
      limitaciones: det.limitaciones,
      nota_probabilistica: det.nota_probabilistica,
    };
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
    SelectorModeloComponent,
    ResumenModeloComponent,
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
  private readonly hostEl = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly modelos = signal<ResumenCatalogoModeloAdmin[]>([]);
  readonly filtroCategoria = signal<FiltroCategoriaNavegador>('todos');
  readonly busquedaModelo = signal<string>('');
  readonly validacion = signal<RespuestaValidacionModelosAdmin | null>(null);
  readonly comprobandoModelos = signal<boolean>(false);
  readonly errorValidacion = signal<string | null>(null);

  readonly modeloActualClave = signal<string | null>(null);
  readonly detalleCatalogo = signal<DetalleCatalogoModeloAdmin | null>(null);
  readonly tabActiva = signal<TabExploradorModelos>('resumen');
  readonly identificadorCopiadoMsg = signal<string | null>(null);
  readonly ayudaVistaAbierta = signal<boolean>(false);

  readonly navegadorOculto = signal<boolean>(false);
  readonly modoEnfoqueGrafo = signal<boolean>(false);
  readonly inspectorAbierto = signal<boolean>(false);

  readonly nodoSeleccionadoId = signal<string | null>(null);
  readonly cpdActual = signal<TablaCpdAdmin | null>(null);
  readonly simulacion = signal<RespuestaSimulacionAdmin | null>(null);
  readonly simulacionCatalogo = signal<RespuestaSimulacionCatalogoAdmin | null>(null);

  readonly cargandoInicial = signal<boolean>(true);
  readonly cargandoDetalle = signal<boolean>(false);
  readonly cargandoCpd = signal<boolean>(false);
  readonly simulando = signal<boolean>(false);
  readonly error = signal<string | null>(null);
  readonly errorDetalle = signal<string | null>(null);
  readonly errorCpd = signal<string | null>(null);
  readonly errorSimulacion = signal<string | null>(null);

  readonly conteosPorCategoria = computed<Record<FiltroCategoriaNavegador, number>>(() => {
    const lista = this.modelos();
    return {
      todos: lista.length,
      clinico: lista.filter((m) => m.tipo_categoria === 'clinico').length,
      epidemiologico: lista.filter((m) => m.tipo_categoria === 'epidemiologico').length,
      experimental: lista.filter((m) => m.tipo_categoria === 'experimental').length,
      sintetico_experimental: lista.filter((m) => m.tipo_categoria === 'sintetico_experimental').length,
      bloqueado: lista.filter((m) => m.tipo_categoria === 'bloqueado').length,
      conceptual: lista.filter((m) => m.tipo_categoria === 'conceptual').length,
    };
  });

  readonly modelosFiltrados = computed<ResumenCatalogoModeloAdmin[]>(() => {
    const filtro = this.filtroCategoria();
    const termino = this.busquedaModelo().trim().toLowerCase();
    const lista = this.modelos();

    return lista.filter((m) => {
      if (filtro !== 'todos' && m.tipo_categoria !== filtro) {
        return false;
      }
      if (!termino) {
        return true;
      }
      const tipoTexto = traducirTipoCategoria(m.tipo_categoria).toLowerCase();
      const estadoTexto = traducirEstadoModelo(m.estado, m.tipo_categoria).toLowerCase();
      const estructuraTexto = traducirEstadoEstructura(m.tiene_pkl, m.validado).toLowerCase();
      return (
        m.nombre.toLowerCase().includes(termino) ||
        m.clave.toLowerCase().includes(termino) ||
        m.nombre_modelo.toLowerCase().includes(termino) ||
        tipoTexto.includes(termino) ||
        estadoTexto.includes(termino) ||
        estructuraTexto.includes(termino)
      );
    });
  });

  readonly detalle = computed<DetalleEstructuraModeloAdmin | null>(() => {
    const det = this.detalleCatalogo();
    return det ? adaptarDetalleCatalogo(det) : null;
  });

  readonly etiquetaEstadoCabecera = computed<string>(() => {
    const det = this.detalleCatalogo();
    return det ? traducirEtiquetaEstadoCorta(det.tipo_categoria) : '';
  });

  readonly nombreModeloCabecera = computed<string>(() => {
    const det = this.detalleCatalogo();
    if (!det) return '';
    return det.nombre_legible.replace(/\s*\(Sintético\)\s*$/i, '').trim() || det.nombre_legible;
  });

  readonly avisoModeloActual = computed(() => {
    const det = this.detalleCatalogo();
    if (!det) return null;
    if (det.tipo_categoria === 'clinico') {
      return null;
    }
    return obtenerAvisoContextualModelo(det.tipo_categoria);
  });

  readonly anuncioEstado = computed<string>(() => {
    if (this.cargandoInicial()) return 'Cargando catálogo de modelos probabilísticos…';
    if (this.cargandoDetalle()) return 'Cargando estructura del modelo…';
    const det = this.detalleCatalogo();
    if (det) return `Modelo seleccionado: ${det.nombre_legible}.`;
    return '';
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
    const metricasUmbral =
      det.tipo_categoria === 'sintetico_experimental'
        ? (leerNumero(det.metricas_sinteticas_detalle, 'umbral_experimental') ?? 0)
        : (leerNumero(det.metricas_epidemiologicas, 'umbral_operativo') ?? 0);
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

    this.adminModelosService
      .listarCatalogo()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (catalogo) => {
          this.modelos.set(catalogo);
          this.cargandoInicial.set(false);

          if (catalogo.length > 0) {
            const inicial =
              catalogo.find((m) => m.clave === 'neumonia') ??
              catalogo.find((m) => m.tiene_pkl && m.validado) ??
              catalogo[0];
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

  actualizarBusqueda(valor: string): void {
    this.busquedaModelo.set(valor);
  }

  cambiarFiltroCategoria(filtro: FiltroCategoriaNavegador): void {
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

  reintentarDetalle(): void {
    const clave = this.modeloActualClave();
    if (!clave) {
      this.cargarDatosIniciales();
      return;
    }
    const item = this.modelos().find((m) => m.clave === clave);
    this.cargarDetalleModelo(item?.tipo_categoria ?? 'clinico', clave);
  }

  private cargarDetalleModelo(tipo: TipoModeloCatalogoAdmin, clave: string): void {
    this.modeloActualClave.set(clave);
    this.cargandoDetalle.set(true);
    this.errorDetalle.set(null);
    this.identificadorCopiadoMsg.set(null);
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
          this.inspectorAbierto.set(false);
          this.nodoSeleccionadoId.set(null);
          this.cargandoDetalle.set(false);

          const tabActual = this.tabActiva();
          if (
            det.tipo_categoria === 'conceptual' &&
            tabActual !== 'resumen' &&
            tabActual !== 'ficha'
          ) {
            this.modoEnfoqueGrafo.set(false);
            this.tabActiva.set('resumen');
            return;
          }
          if (!det.permite_simulacion && tabActual === 'simulador') {
            this.tabActiva.set('resumen');
            return;
          }
          if (tabActual === 'cpds' && det.permite_cpd) {
            this.nodoSeleccionadoId.set(det.objetivo || det.nodos[0]?.id || null);
            this.cargarCpdActual();
          }
        },
        error: (err) => {
          this.cargandoDetalle.set(false);
          this.errorDetalle.set(
            err?.error?.detail ?? `No fue posible cargar la información del modelo ${clave}.`,
          );
        },
      });
  }

  @HostListener('document:click', ['$event'])
  onClicDocumento(evento: MouseEvent): void {
    if (!this.ayudaVistaAbierta()) return;
    const target = evento.target as HTMLElement | null;
    if (!target || !this.hostEl.nativeElement.contains(target) || !target.closest('.ayuda-vista-wrap')) {
      this.ayudaVistaAbierta.set(false);
    }
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.ayudaVistaAbierta()) {
      this.ayudaVistaAbierta.set(false);
      return;
    }
    if (this.inspectorAbierto()) {
      this.cerrarInspector();
      return;
    }
    if (this.modoEnfoqueGrafo()) {
      this.modoEnfoqueGrafo.set(false);
    }
  }

  alternarNavegadorModelos(): void {
    this.navegadorOculto.update((v) => !v);
  }

  alternarModoEnfoqueGrafo(): void {
    const activar = !this.modoEnfoqueGrafo();
    this.modoEnfoqueGrafo.set(activar);
    if (activar) {
      this.tabActiva.set('estructura');
      this.inspectorAbierto.set(false);
      this.nodoSeleccionadoId.set(null);
    }
  }

  cerrarInspector(): void {
    this.inspectorAbierto.set(false);
    this.nodoSeleccionadoId.set(null);
  }

  cambiarTab(tab: TabExploradorModelos): void {
    const det = this.detalleCatalogo();
    if (det && det.tipo_categoria === 'conceptual' && (tab === 'estructura' || tab === 'cpds')) {
      return;
    }
    if (det && !det.permite_simulacion && tab === 'simulador') {
      return;
    }
    if (det && !det.permite_cpd && tab === 'cpds') {
      return;
    }
    if (tab !== 'estructura' && this.modoEnfoqueGrafo()) {
      this.modoEnfoqueGrafo.set(false);
    }
    if (tab === 'estructura' && !this.inspectorAbierto()) {
      this.nodoSeleccionadoId.set(null);
    }
    this.tabActiva.set(tab);
    if (tab === 'cpds') {
      if (!this.nodoSeleccionadoId() && det) {
        this.nodoSeleccionadoId.set(det.objetivo || det.nodos[0]?.id || null);
      }
      this.cargarCpdActual();
    }
  }

  seleccionarNodo(nodoId: string): void {
    this.nodoSeleccionadoId.set(nodoId);
    if (this.tabActiva() === 'estructura') {
      this.inspectorAbierto.set(true);
    }
    if (this.tabActiva() === 'cpds') {
      this.cargarCpdActual();
    }
  }

  abrirCpdDesdeInspector(nodoId: string): void {
    const det = this.detalleCatalogo();
    if (!det || !det.permite_cpd) return;
    if (this.modoEnfoqueGrafo()) {
      this.modoEnfoqueGrafo.set(false);
    }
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
          this.errorCpd.set(
            err?.error?.detail ?? `No fue posible consultar la tabla de probabilidad de ${nodo}.`,
          );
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
            err?.error?.detail ?? 'Error al ejecutar simulación administrativa.',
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
    this.comprobandoModelos.set(true);
    this.errorValidacion.set(null);

    this.adminModelosService
      .obtenerValidacion()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (val) => {
          this.validacion.set(val);
          this.comprobandoModelos.set(false);
        },
        error: (err) => {
          this.comprobandoModelos.set(false);
          this.errorValidacion.set(
            err?.error?.detail ?? 'No fue posible comprobar la consistencia de los modelos.',
          );
        },
      });
  }

  async copiarIdentificadorModelo(idModelo: string): Promise<void> {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(idModelo);
        this.identificadorCopiadoMsg.set('Copiado');
      } else {
        this.identificadorCopiadoMsg.set(idModelo);
      }
    } catch {
      this.identificadorCopiadoMsg.set(idModelo);
    }
  }
}
