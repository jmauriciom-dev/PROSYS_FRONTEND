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

import {
  ResultadoDiagnosticoService,
} from '../../core/services/resultado-diagnostico.service';

import {
  calcularEdad,
} from '../pacientes/pacientes.service';


export type NivelPrioridad =
  | 'baja'
  | 'moderada'
  | 'alta'
  | 'inmediata';


export type NivelConcordancia =
  | 'coincide'
  | 'parcial'
  | 'no_coincide'
  | 'insuficiente';


@Component({
  selector: 'app-diagnostico-conclusion',
  imports: [
    ReactiveFormsModule,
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


  readonly evaluacion = (
    this.resultadoService.resultado
  );

  readonly intentoGuardar = signal(false);

  readonly mensaje = signal('');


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
  });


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
continuarConclusion(): void {
  void this.router.navigate([
    '/diagnostico/conclusion',
  ]);
}
guardarConclusion(): void {
  this.intentoGuardar.set(true);
  this.mensaje.set('');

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
    this.mensaje.set(
      'No existe una evaluación '
      + 'probabilística disponible.',
    );

    return;
  }

  const valores = (
    this.form.getRawValue()
  );

  const diagnosticosSecundarios: string[] = [];

  if (valores.insuficienciaRespiratoria) {
    diagnosticosSecundarios.push(
      'insuficiencia_respiratoria',
    );
  }

  if (valores.neumonia) {
    diagnosticosSecundarios.push(
      'neumonia',
    );
  }

  if (valores.epoc) {
    diagnosticosSecundarios.push(
      'epoc',
    );
  }

  if (valores.asma) {
    diagnosticosSecundarios.push(
      'asma',
    );
  }

  const consultaCompleta = {
    paciente: evaluacion.paciente,

    fechaEvaluacion:
      evaluacion.fechaEvaluacion,

    resultadoProbabilistico:
      evaluacion.respuesta,

    conclusionProfesional: {
      diagnosticoPrincipal:
        valores.diagnosticoPrincipal,

      diagnosticosSecundarios,

      concordancia:
        valores.concordancia,

      prioridad:
        valores.prioridad,

      observaciones:
        valores.observaciones.trim(),

      recomendaciones:
        valores.recomendaciones.trim(),
    },
  };

  console.log(
    'Consulta completa:',
    consultaCompleta,
  );

  this.mensaje.set(
    'Conclusión preparada correctamente. '
    + 'El siguiente paso será guardarla '
    + 'en Supabase.',
  );
}

}
