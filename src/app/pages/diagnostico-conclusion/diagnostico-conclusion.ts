import { HttpErrorResponse } from '@angular/common/http';
import {
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';

import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';

import {
  Router,
} from '@angular/router';

import type {
  ConsultaCompletaRequest,
  NivelConcordancia,
  NivelPrioridad,
} from '../../core/models/consulta';

import {
  ConsultaService,
} from '../../core/services/consulta.service';

import {
  ResultadoDiagnosticoService,
} from '../../core/services/resultado-diagnostico.service';

import {
  calcularEdad,
} from '../pacientes/pacientes.service';
import { PerfilClusterComponent } from '../diagnostico/components/perfil-cluster/perfil-cluster';

export type { NivelConcordancia, NivelPrioridad } from '../../core/models/consulta';


@Component({
  selector: 'app-diagnostico-conclusion',
  imports: [
    ReactiveFormsModule,
    PerfilClusterComponent,
  ],
  templateUrl:
    './diagnostico-conclusion.html',
  styleUrl:
    './diagnostico-conclusion.css',
})
export class DiagnosticoConclusion {
  private readonly fb = inject(
    FormBuilder,
  );

  private readonly router = inject(
    Router,
  );

  private readonly resultadoService = inject(
    ResultadoDiagnosticoService,
  );

  private readonly consultaService = inject(
    ConsultaService,
  );


  readonly evaluacion = (
    this.resultadoService.resultado
  );

  readonly intentoGuardar = signal(false);

  readonly mensaje = signal('');

  readonly guardando = signal(false);

  readonly errorGuardado = signal('');

  readonly mensajeGuardado = signal('');


  readonly enfermedadesDisponibles = [
    {
      valor: 'insuficiencia_respiratoria',
      texto: 'Insuficiencia respiratoria',
    },
    {
      valor: 'neumonia',
      texto: 'Neumonía',
    },
    {
      valor: 'epoc',
      texto: 'EPOC',
    },
    {
      valor: 'asma',
      texto: 'Asma',
    },
    {
      valor: 'otro',
      texto: 'Otro diagnóstico',
    },
    {
      valor: 'sin_conclusion',
      texto: 'Sin diagnóstico concluyente',
    },
  ];


  readonly prioridades = [
    {
      valor: 'baja',
      texto: 'Baja',
    },
    {
      valor: 'moderada',
      texto: 'Moderada',
    },
    {
      valor: 'alta',
      texto: 'Alta',
    },
    {
      valor: 'inmediata',
      texto: 'Atención inmediata',
    },
  ];


  readonly concordancias = [
    {
      valor: 'coincide',
      texto:
        'Coincide con el resultado principal',
    },
    {
      valor: 'parcial',
      texto:
        'Coincide parcialmente',
    },
    {
      valor: 'no_coincide',
      texto:
        'No coincide',
    },
    {
      valor: 'insuficiente',
      texto:
        'Información insuficiente',
    },
  ];


  readonly form = this.fb.nonNullable.group({
    diagnosticoPrincipal: [
      '',
      [
        Validators.required,
      ],
    ],

    insuficienciaRespiratoria: [
      false,
    ],

    neumonia: [
      false,
    ],

    epoc: [
      false,
    ],

    asma: [
      false,
    ],

    concordancia: [
      '',
      [
        Validators.required,
      ],
    ],

    prioridad: [
      '',
      [
        Validators.required,
      ],
    ],

    observaciones: [
      '',
      [
        Validators.required,
        Validators.minLength(10),
        Validators.maxLength(1000),
      ],
    ],

    recomendaciones: [
      '',
      [
        Validators.required,
        Validators.minLength(10),
        Validators.maxLength(1000),
      ],
    ],

    consultoResultadosExperimentales: [
      this.evaluacion()?.consultoModelosExperimentales ?? false,
    ],

    utilizoResultadosExperimentales: [
      false,
    ],
  });

  readonly modelosExperimentalesRevisados = signal<string[]>(
    this.evaluacion()?.modelosExperimentalesRevisados ?? [],
  );

  readonly experimentalesDisponibles = computed(
    () => this.evaluacion()?.experimentalesEnMejora ?? [],
  );

  alternarModeloExperimentalConsultado(modeloId: string): void {
    this.modelosExperimentalesRevisados.update((actual) => {
      const existe = actual.includes(modeloId);
      const siguiente = existe
        ? actual.filter((m) => m !== modeloId)
        : [...actual, modeloId];
      if (siguiente.length > 0 && !this.form.controls.consultoResultadosExperimentales.value) {
        this.form.controls.consultoResultadosExperimentales.setValue(true);
      }
      return siguiente;
    });
  }

  modeloExperimentalSeleccionado(modeloId: string): boolean {
    return this.modelosExperimentalesRevisados().includes(modeloId);
  }


  readonly resultadoPrincipal = computed(
    () => {
      const evaluacion = this.evaluacion();

      return (
        evaluacion
          ?.respuesta
          .ranking_probabilistico[0]
        ?? null
      );
    },
  );


  nombreEnfermedad(
    enfermedad: string,
  ): string {
    const nombres: Record<
      string,
      string
    > = {
      insuficiencia_respiratoria:
        'Insuficiencia respiratoria',

      neumonia:
        'Neumonía',

      epoc:
        'EPOC',

      asma:
        'Asma',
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


  error(
    campo:
      | 'diagnosticoPrincipal'
      | 'concordancia'
      | 'prioridad'
      | 'observaciones'
      | 'recomendaciones',
  ): string {
    const control = (
      this.form.controls[campo]
    );

    if (
      !this.intentoGuardar()
      || control.valid
    ) {
      return '';
    }

    if (control.hasError('required')) {
      return 'Campo obligatorio';
    }

    if (control.hasError('minlength')) {
      return (
        'Ingresa al menos 10 caracteres'
      );
    }

    if (control.hasError('maxlength')) {
      return (
        'El texto no debe superar '
        + 'los 1000 caracteres'
      );
    }

    return 'Valor no válido';
  }


  volverResultado(): void {
    void this.router.navigate([
      '/diagnostico',
    ]);
  }

  guardarConclusion(): void {
    if (this.guardando()) {
      return;
    }

    this.intentoGuardar.set(true);
    this.mensaje.set('');
    this.errorGuardado.set('');
    this.mensajeGuardado.set('');

    if (this.form.invalid) {
      this.form.markAllAsTouched();

      this.mensaje.set(
        'Completa los campos obligatorios '
        + 'antes de continuar.',
      );

      return;
    }

    const evaluacion = this.evaluacion();

    if (!evaluacion) {
      this.errorGuardado.set(
        'No existe una evaluación '
        + 'probabilística disponible.',
      );

      return;
    }

    const valores = this.form.getRawValue();
    const diagnosticosSecundarios: string[] = [];

    if (valores.insuficienciaRespiratoria) {
      diagnosticosSecundarios.push('insuficiencia_respiratoria');
    }
    if (valores.neumonia) {
      diagnosticosSecundarios.push('neumonia');
    }
    if (valores.epoc) {
      diagnosticosSecundarios.push('epoc');
    }
    if (valores.asma) {
      diagnosticosSecundarios.push('asma');
    }

    const { datosConsulta } = evaluacion;
    const sv = datosConsulta.signosVitales;

    if (
      sv.sistolica === null
      || sv.diastolica === null
      || sv.glucosa === null
      || sv.temperatura === null
    ) {
      this.errorGuardado.set(
        'Faltan signos vitales obligatorios en la consulta. '
        + 'Vuelve a Registro de consulta para completarlos.',
      );
      return;
    }

    const solicitud: ConsultaCompletaRequest = {
      id_paciente: evaluacion.paciente.id,
      fecha_evaluacion: evaluacion.fechaEvaluacion,
      datos_consulta: {
        signos_vitales: {
          presion_sistolica: Number(sv.sistolica),
          presion_diastolica: Number(sv.diastolica),
          glucosa: Number(sv.glucosa),
          temperatura: Number(sv.temperatura),
          saturacion_o2: sv.saturacion !== null ? Number(sv.saturacion) : null,
          frecuencia_cardiaca: sv.frecuencia !== null ? Number(sv.frecuencia) : null,
          frecuencia_respiratoria:
            sv.frecuenciaRespiratoria !== null ? Number(sv.frecuenciaRespiratoria) : null,
        },
        antecedentes: {
          respiratorios: {
            neumonia: datosConsulta.antecedentes.respiratorios.neumonia,
            insuficiencia_respiratoria:
              datosConsulta.antecedentes.respiratorios.insuficienciaRespiratoria,
            epoc: datosConsulta.antecedentes.respiratorios.epoc,
            asma: datosConsulta.antecedentes.respiratorios.asma,
          },
          alergias: datosConsulta.antecedentes.alergias,
          cronicas: datosConsulta.antecedentes.cronicas,
          medicacion: datosConsulta.antecedentes.medicacion,
        },
        sintomas: datosConsulta.sintomas.sintomas.filter((s) => s.presente !== null).map((s) => ({
          id: s.id,
          nombre: s.nombre,
          categoria: s.categoria,
          presente: s.presente === true,
          intensidad: s.intensidad,
          duracion_dias: s.duracionDias,
        })),
        enfermedades: datosConsulta.enfermedades.enfermedades.map((e) => ({
          id: e.id,
          codigo: e.codigo,
          nombre: e.nombre,
          categoria: e.categoria,
          seleccionada: e.seleccionada,
        })),
        variables_ampliadas: datosConsulta.variablesAmpliadas ?? {},
      },
      evidencias_modelo: evaluacion.evidenciasEnviadas,
      resultado_probabilistico: evaluacion.respuesta,
      resultados_clinicos: evaluacion.respuesta,
      resultados_experimentales: evaluacion.experimentalesEnMejora ?? [],
      conclusion_profesional: {
        diagnostico_principal: valores.diagnosticoPrincipal,
        diagnosticos_secundarios: diagnosticosSecundarios,
        concordancia: valores.concordancia as NivelConcordancia,
        prioridad: valores.prioridad as NivelPrioridad,
        observaciones: valores.observaciones.trim(),
        recomendaciones: valores.recomendaciones.trim(),
        consulto_resultados_experimentales:
          valores.consultoResultadosExperimentales || this.modelosExperimentalesRevisados().length > 0,
        utilizo_resultados_experimentales: valores.utilizoResultadosExperimentales,
        modelos_experimentales_consultados: this.modelosExperimentalesRevisados(),
      },
    };

    this.guardando.set(true);

    this.consultaService.guardarConsultaCompleta(solicitud).subscribe({
      next: (respuesta) => {
        this.guardando.set(false);
        this.mensajeGuardado.set(
          `${respuesta.mensaje} (Consulta #${respuesta.id_consulta}).`,
        );
        this.resultadoService.limpiar();
        try {
          const crudo = sessionStorage.getItem('prosys_borradores_consulta');
          if (crudo) {
            const mapa = JSON.parse(crudo) as Record<string, unknown>;
            delete mapa[String(evaluacion.paciente.id)];
            sessionStorage.setItem('prosys_borradores_consulta', JSON.stringify(mapa));
          }
        } catch {
          /* Ignorar fallos de sessionStorage */
        }
        void this.router.navigate(['/historial'], {
          queryParams: { nueva: respuesta.id_consulta },
        });
      },
      error: (err: HttpErrorResponse) => {
        this.guardando.set(false);
        const detalle =
          err.status === 0
            ? 'No fue posible comunicarse con el servidor de ProSys.'
            : typeof err.error?.detail === 'string'
              ? err.error.detail
              : `No fue posible guardar la consulta (error ${err.status}).`;
        this.errorGuardado.set(detalle);
      },
    });
  }
}
