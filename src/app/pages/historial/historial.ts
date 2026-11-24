import { DOCUMENT } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, DestroyRef, computed, effect, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';

import type {
  DetalleConsultaHistorial,
  ResumenConsultaHistorial,
} from '../../core/models/consulta';
import { ConsultaService } from '../../core/services/consulta.service';
import { nombreLegibleVariableAmpliada } from '../../core/utils/variables-ampliadas';
import { PacientesService } from '../pacientes/pacientes.service';
import { PerfilClusterComponent } from '../diagnostico/components/perfil-cluster/perfil-cluster';

const LIMITE_POR_PAGINA = 10;

@Component({
  selector: 'app-historial',
  imports: [PerfilClusterComponent],
  templateUrl: './historial.html',
  styleUrl: './historial.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Historial {
  private readonly consultaService = inject(ConsultaService);
  private readonly pacientesService = inject(PacientesService);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  private readonly document = inject(DOCUMENT);

  readonly pacientes = this.pacientesService.pacientes;

  readonly consultas = signal<ResumenConsultaHistorial[]>([]);
  readonly total = signal(0);
  readonly salto = signal(0);
  readonly limite = LIMITE_POR_PAGINA;

  readonly cargando = signal(true);
  readonly error = signal('');
  readonly consultaDestacada = signal<number | null>(null);

  // Filtros
  readonly busqueda = signal('');
  readonly filtroPacienteId = signal<number | null>(null);
  readonly filtroDiagnostico = signal('');
  readonly filtroPrioridad = signal('');
  readonly filtroDesde = signal('');
  readonly filtroHasta = signal('');

  // Modal de detalle
  readonly detalleSeleccionado = signal<DetalleConsultaHistorial | null>(null);
  readonly cargandoDetalle = signal(false);
  readonly errorDetalle = signal('');
  readonly modalDetalleAbierto = computed(
    () => this.cargandoDetalle() || Boolean(this.errorDetalle()) || this.detalleSeleccionado() !== null,
  );

  readonly paginaActual = computed(() => Math.floor(this.salto() / this.limite) + 1);
  readonly totalPaginas = computed(() => Math.max(1, Math.ceil(this.total() / this.limite)));

  readonly hayFiltrosActivos = computed(
    () =>
      Boolean(
        this.busqueda().trim()
        || this.filtroPacienteId() !== null
        || this.filtroDiagnostico()
        || this.filtroPrioridad()
        || this.filtroDesde()
        || this.filtroHasta(),
      ),
  );

  readonly enfermedadesOpciones = [
    { valor: 'insuficiencia_respiratoria', texto: 'Insuficiencia respiratoria' },
    { valor: 'neumonia', texto: 'Neumonía' },
    { valor: 'epoc', texto: 'EPOC' },
    { valor: 'asma', texto: 'Asma' },
    { valor: 'otro', texto: 'Otro diagnóstico' },
    { valor: 'sin_conclusion', texto: 'Sin diagnóstico concluyente' },
  ];

  readonly prioridadesOpciones = [
    { valor: 'baja', texto: 'Baja' },
    { valor: 'moderada', texto: 'Moderada' },
    { valor: 'alta', texto: 'Alta' },
    { valor: 'inmediata', texto: 'Atención inmediata' },
  ];

  constructor() {
    if (this.pacientes().length === 0 && !this.pacientesService.cargando()) {
      this.pacientesService.cargarPacientes();
    }

    this.route.queryParams
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((params) => {
        const nueva = Number(params['nueva']);
        if (Number.isInteger(nueva) && nueva > 0) {
          this.consultaDestacada.set(nueva);
        }
      });

    effect(() => {
      this.document.body.classList.toggle('modal-detalle-abierto', this.modalDetalleAbierto());
    });

    this.destroyRef.onDestroy(() => {
      this.document.body.classList.remove('modal-detalle-abierto');
    });

    this.cargarHistorial();
  }

  cargarHistorial(): void {
    this.cargando.set(true);
    this.error.set('');

    this.consultaService
      .listarHistorial({
        id_paciente: this.filtroPacienteId(),
        fecha_desde: this.filtroDesde() || undefined,
        fecha_hasta: this.filtroHasta() || undefined,
        prioridad: this.filtroPrioridad() || undefined,
        diagnostico_principal: this.filtroDiagnostico() || undefined,
        busqueda: this.busqueda().trim() || undefined,
        salto: this.salto(),
        limite: this.limite,
      })
      .subscribe({
        next: (respuesta) => {
          this.consultas.set(respuesta.items);
          this.total.set(respuesta.total);
          this.cargando.set(false);
        },
        error: (err: HttpErrorResponse) => {
          this.cargando.set(false);
          this.error.set(
            err.status === 0
              ? 'No fue posible comunicarse con el servidor.'
              : typeof err.error?.detail === 'string'
                ? err.error.detail
                : `No se pudo cargar el historial clínico (error ${err.status}).`,
          );
        },
      });
  }

  aplicarFiltros(): void {
    this.salto.set(0);
    this.cargarHistorial();
  }

  limpiarFiltros(): void {
    this.busqueda.set('');
    this.filtroPacienteId.set(null);
    this.filtroDiagnostico.set('');
    this.filtroPrioridad.set('');
    this.filtroDesde.set('');
    this.filtroHasta.set('');
    this.salto.set(0);
    this.cargarHistorial();
  }

  paginaAnterior(): void {
    if (this.salto() <= 0) return;
    this.salto.update((actual) => Math.max(0, actual - this.limite));
    this.cargarHistorial();
  }

  paginaSiguiente(): void {
    if (this.salto() + this.limite >= this.total()) return;
    this.salto.update((actual) => actual + this.limite);
    this.cargarHistorial();
  }

  verDetalle(idConsulta: number): void {
    this.cargandoDetalle.set(true);
    this.errorDetalle.set('');
    this.detalleSeleccionado.set(null);

    this.consultaService.obtenerDetalleConsulta(idConsulta).subscribe({
      next: (detalle) => {
        this.detalleSeleccionado.set(detalle);
        this.cargandoDetalle.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.cargandoDetalle.set(false);
        this.errorDetalle.set(
          err.status === 0
            ? 'No fue posible comunicarse con el servidor.'
            : typeof err.error?.detail === 'string'
              ? err.error.detail
              : 'No se pudo cargar el detalle de la consulta.',
        );
      },
    });
  }

  cerrarDetalle(): void {
    this.detalleSeleccionado.set(null);
    this.errorDetalle.set('');
    this.cargandoDetalle.set(false);
  }

  nombreEnfermedad(codigo: string | null | undefined): string {
    if (!codigo) return 'Sin definir';
    const mapa: Record<string, string> = {
      insuficiencia_respiratoria: 'Insuficiencia respiratoria',
      neumonia: 'Neumonía',
      epoc: 'EPOC',
      asma: 'Asma',
      otro: 'Otro diagnóstico',
      sin_conclusion: 'Sin diagnóstico concluyente',
    };
    return mapa[codigo] ?? codigo;
  }

  textoPrioridad(prioridad: string | null | undefined): string {
    const mapa: Record<string, string> = {
      baja: 'Baja',
      moderada: 'Moderada',
      alta: 'Alta',
      inmediata: 'Atención inmediata',
    };
    return prioridad ? (mapa[prioridad] ?? prioridad) : '—';
  }

  textoConcordancia(concordancia: string | null | undefined): string {
    const mapa: Record<string, string> = {
      coincide: 'Coincide',
      parcial: 'Parcial',
      no_coincide: 'No coincide',
      insuficiente: 'Insuficiente',
    };
    return concordancia ? (mapa[concordancia] ?? concordancia) : '—';
  }

  fechaHora(iso: string | null | undefined): string {
    if (!iso) return '—';
    return new Intl.DateTimeFormat('es-PE', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(iso));
  }

  evidenciasLista(detalle: DetalleConsultaHistorial): { variable: string; valor: string }[] {
    return Object.entries(detalle.evidencias_modelo || {}).map(([variable, valor]) => ({
      variable,
      valor: String(valor ?? '—'),
    }));
  }

  sintomasMarcados(detalle: DetalleConsultaHistorial) {
    return (detalle.sintomas || []).filter((s) => s.presente);
  }

  enfermedadesMarcadas(detalle: DetalleConsultaHistorial) {
    return (detalle.enfermedades || []).filter((e) => e.seleccionada);
  }

  antecedentesRespLista(detalle: DetalleConsultaHistorial): { nombre: string; valor: string }[] {
    const resp = detalle.antecedentes?.respiratorios;
    if (!resp) return [];
    return [
      { nombre: 'Neumonía', valor: resp.neumonia ?? 'DESCONOCIDO' },
      {
        nombre: 'Insuficiencia respiratoria',
        valor: resp.insuficiencia_respiratoria ?? 'DESCONOCIDO',
      },
      { nombre: 'EPOC', valor: resp.epoc ?? 'DESCONOCIDO' },
      { nombre: 'Asma', valor: resp.asma ?? 'DESCONOCIDO' },
    ];
  }

  resultadosExperimentalesSeparados(detalle: DetalleConsultaHistorial) {
    return (detalle.resultados_experimentales || []).filter(
      (item) => Boolean(item && item.modelo_id),
    );
  }

  porcentajeCompletitudExp(completitud: number): number {
    return Math.round((completitud ?? 0) * 100);
  }

  variablesClinicasAdicionales(
    detalle: DetalleConsultaHistorial,
  ): { nombre: string; texto: string }[] {
    const mapa = detalle.variables_ampliadas || {};
    const salida: { nombre: string; texto: string }[] = [];
    for (const [clave, entrada] of Object.entries(mapa)) {
      if (!entrada || typeof entrada !== 'object') {
        continue;
      }
      if (entrada.estado === 'valor_registrado' && entrada.valor) {
        const extraNum =
          entrada.detalle?.valorNumerico !== undefined && entrada.detalle?.valorNumerico !== null
            ? ` (${entrada.detalle.valorNumerico}${entrada.detalle.unidad ? ' ' + entrada.detalle.unidad : ''})`
            : '';
        salida.push({
          nombre: nombreLegibleVariableAmpliada(clave),
          texto: `${entrada.valor}${extraNum}`,
        });
      } else if (entrada.estado === 'pendiente') {
        salida.push({
          nombre: nombreLegibleVariableAmpliada(clave),
          texto: 'Pendiente de resultado',
        });
      } else if (entrada.estado === 'no_presente') {
        salida.push({
          nombre: nombreLegibleVariableAmpliada(clave),
          texto: 'No presente',
        });
      }
    }
    return salida;
  }
}
