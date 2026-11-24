import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';

import {
  Router,
} from '@angular/router';

import {
  ResultadoDiagnosticoService,
} from '../../core/services/resultado-diagnostico.service';

import type {
  ResultadoEnfermedad,
  ResultadoExperimentalConsulta,
  ValorEvidencia,
} from '../../core/models/diagnostico';

import {
  calcularEdad,
} from '../pacientes/pacientes.service';

import {
  ModelosExperimentalesMejoraComponent,
} from './components/modelos-experimentales-mejora/modelos-experimentales-mejora';
import {
  DiagnosticoTabsComponent,
} from './components/diagnostico-tabs/diagnostico-tabs';


interface EvidenciaVisible {
  variable: string;
  valor: ValorEvidencia;
}

export type PestanaDiagnostico = 'clinica' | 'experimentales';
export type FiltroExperimental =
  | 'todos'
  | 'interpretables'
  | 'incompletos'
  | 'informacion_insuficiente';

const ADVERTENCIA_ESPECIALISTA_DEFECTO =
  'Resultados experimentales en mejora. Deben ser interpretados por el profesional junto con las evidencias clínicas disponibles.';


@Component({
  selector: 'app-diagnostico',
  imports: [DiagnosticoTabsComponent, ModelosExperimentalesMejoraComponent],
  templateUrl: './diagnostico.html',
  styleUrl: './diagnostico.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Diagnostico {
  private readonly router = inject(
    Router,
  );

  private readonly resultadoService = inject(
    ResultadoDiagnosticoService,
  );


  readonly resultado = (
    this.resultadoService.resultado
  );

  readonly pestanaActiva = signal<PestanaDiagnostico>('clinica');
  readonly filtroExperimental = signal<FiltroExperimental>('todos');
  readonly detallesAbiertos = signal<Record<string, boolean>>({});

  readonly experimentalesOrdenados = computed<ResultadoExperimentalConsulta[]>(() => {
    const lista = [...(this.resultado()?.experimentalesEnMejora ?? [])];
    return lista.sort((a, b) => {
      if (b.completitud_evidencias !== a.completitud_evidencias) {
        return b.completitud_evidencias - a.completitud_evidencias;
      }
      const probA = a.probabilidad ?? -1;
      const probB = b.probabilidad ?? -1;
      if (probB !== probA) {
        return probB - probA;
      }
      return a.nombre.localeCompare(b.nombre, 'es');
    });
  });

  readonly conteosExperimentales = computed(() => {
    const lista = this.experimentalesOrdenados();
    let interpretables = 0;
    let incompletos = 0;
    let informacionInsuficiente = 0;
    for (const item of lista) {
      if (this.esInformacionInsuficiente(item)) {
        informacionInsuficiente += 1;
      } else if (item.nivel_completitud === 'interpretable' && item.completitud_evidencias >= 0.8) {
        interpretables += 1;
      } else {
        incompletos += 1;
      }
    }
    return {
      todos: lista.length,
      interpretables,
      incompletos,
      informacion_insuficiente: informacionInsuficiente,
    };
  });

  readonly experimentalesFiltrados = computed<ResultadoExperimentalConsulta[]>(() => {
    const lista = this.experimentalesOrdenados();
    const filtro = this.filtroExperimental();
    if (filtro === 'todos') {
      return lista;
    }
    return lista.filter((item) => {
      const insuficiente = this.esInformacionInsuficiente(item);
      if (filtro === 'informacion_insuficiente') {
        return insuficiente;
      }
      if (filtro === 'interpretables') {
        return !insuficiente && item.completitud_evidencias >= 0.8;
      }
      return !insuficiente && item.completitud_evidencias < 0.8;
    });
  });

  readonly advertenciaExperimental = computed<string>(
    () => this.resultado()?.advertenciaEspecialista || ADVERTENCIA_ESPECIALISTA_DEFECTO,
  );

  seleccionarPestana(pestana: PestanaDiagnostico): void {
    this.pestanaActiva.set(pestana);
    if (pestana === 'experimentales') {
      this.resultadoService.marcarConsultaExperimental();
    }
  }

  alternarDetallesExperimental(modeloId: string): void {
    const abierto = !(this.detallesAbiertos()[modeloId] ?? false);
    this.detallesAbiertos.update((prev) => ({
      ...prev,
      [modeloId]: abierto,
    }));
    if (abierto) {
      this.resultadoService.marcarConsultaExperimental(modeloId);
    }
  }

  detalleAbierto(modeloId: string): boolean {
    return this.detallesAbiertos()[modeloId] ?? false;
  }

  esInformacionInsuficiente(item: ResultadoExperimentalConsulta): boolean {
    return (
      item.completitud_evidencias < 0.5
      || item.nivel_completitud === 'informacion_insuficiente'
      || item.probabilidad_porcentaje === null
    );
  }

  porcentajeCompletitud(item: ResultadoExperimentalConsulta): number {
    return Math.round((item.completitud_evidencias ?? 0) * 100);
  }


  nombreEnfermedad(
    enfermedad: string,
  ): string {
    const nombres: Record<
      string,
      string
    > = {
      neumonia: 'Neumonía',

      insuficiencia_respiratoria:
        'Insuficiencia respiratoria',

      epoc: 'EPOC',

      asma: 'Asma',
    };

    return (
      nombres[enfermedad]
      ?? enfermedad
    );
  }


  edad(
    fechaNacimiento: string,
  ): number {
    return calcularEdad(
      fechaNacimiento,
    );
  }


  fechaHora(
    fechaIso: string,
  ): string {
    return new Intl.DateTimeFormat(
      'es-PE',
      {
        dateStyle: 'long',
        timeStyle: 'short',
      },
    ).format(
      new Date(fechaIso),
    );
  }


  porcentajeUmbral(
    umbral: number,
  ): number {
    return Number(
      (umbral * 100).toFixed(2),
    );
  }


  evidenciasUtilizadas(
    detalle: ResultadoEnfermedad,
  ): EvidenciaVisible[] {
    return Object.entries(
      detalle.evidencias_utilizadas,
    ).map(
      ([variable, valor]) => ({
        variable,
        valor,
      }),
    );
  }


    volverConsulta(): void {
    void this.router.navigate([
      '/consulta',
    ]);
  }


  nuevaEvaluacion(): void {
    const idPac = this.resultado()?.paciente.id;
    this.resultadoService.limpiar();
    if (idPac !== undefined) {
      try {
        const crudo = sessionStorage.getItem('prosys_borradores_consulta');
        if (crudo) {
          const mapa = JSON.parse(crudo) as Record<string, unknown>;
          delete mapa[String(idPac)];
          sessionStorage.setItem('prosys_borradores_consulta', JSON.stringify(mapa));
        }
      } catch {
        /* Ignorar fallos de sessionStorage */
      }
    }

    void this.router.navigate([
      '/consulta',
    ]);
  }


  continuarConclusion(): void {
    void this.router.navigate([
      '/diagnostico/conclusion',
    ]);
  }
}

