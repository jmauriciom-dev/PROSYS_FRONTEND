import {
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
import {
  HttpErrorResponse,
} from '@angular/common/http';

import {
  FormBuilder,
  ReactiveFormsModule,
} from '@angular/forms';

import {
  finalize,
} from 'rxjs';

import {
  DiagnosticoService,
} from '../../core/services/diagnostico.service';

import type {
  RespuestaInferencia,
  ValorEvidencia,
} from '../../core/models/diagnostico';

import {
  prepararEvidenciasBayesianas,
} from '../../core/utils/evidencias-bayesianas';

import type {
  ValorBinario,
} from '../../core/utils/evidencias-bayesianas';

import {
  EstadoPaciente,
  Paciente,
  PacientesService,
  TEXTO_ESTADO,
  calcularEdad,
  formatoFecha,
} from '../pacientes/pacientes.service';

import {
  Enfermedades,
  crearFormEnfermedades,
} from './tabs/enfermedades/enfermedades';

import {
  Sintomas,
  crearFormSintomas,
} from './tabs/sintomas/sintomas';

import {
  SignosVitales,
  crearFormSignosVitales,
} from './tabs/signos-vitales/signos-vitales';

import {
  Antecedentes,
  crearFormAntecedentes,
} from './tabs/antecedentes/antecedentes';


@Component({
  selector: 'app-registro-consulta',
  imports: [
    ReactiveFormsModule,
    Enfermedades,
    Sintomas,
    SignosVitales,
    Antecedentes,
  ],
  templateUrl: './registro-consulta.html',
  styleUrl: './registro-consulta.css',
})
export class RegistroConsulta {
  private readonly fb = inject(
    FormBuilder,
  );
private readonly router = inject(
  Router,
);

private readonly resultadoDiagnosticoService = inject(
  ResultadoDiagnosticoService,
);
  private readonly pacientesService = inject(
    PacientesService,
  );

  private readonly diagnosticoService = inject(
    DiagnosticoService,
  );


  // ===================================================
  // PACIENTES
  // ===================================================

  readonly pacientes = (
    this.pacientesService.pacientes
  );

  readonly pacienteId = signal<number | null>(
    this.pacientes()[0]?.id ?? null,
  );

  readonly pacienteSeleccionado = computed(
    () => {
      return (
        this.pacientes().find(
          (paciente) => {
            return (
              paciente.id === this.pacienteId()
            );
          },
        )
        ?? null
      );
    },
  );


  // ===================================================
  // FORMULARIO PRINCIPAL
  // ===================================================

  readonly form = this.fb.group({
    enfermedades: crearFormEnfermedades(
      this.fb,
    ),

    sintomas: crearFormSintomas(
      this.fb,
    ),

    signosVitales: crearFormSignosVitales(
      this.fb,
    ),

    antecedentes: crearFormAntecedentes(
      this.fb,
    ),
  });


  // ===================================================
  // PESTAÑAS
  // ===================================================

  readonly pestanas = [
    {
      id: 'signosVitales',
      texto: 'Signos vitales',
    },
    {
      id: 'antecedentes',
      texto: 'Antecedentes',
    },
    {
      id: 'sintomas',
      texto: 'Síntomas',
    },
    {
      id: 'enfermedades',
      texto: 'Enfermedades',
    },
  ];

  readonly pestanaActiva = signal(
    'signosVitales',
  );


  // ===================================================
  // ESTADO DE LA INTERFAZ
  // ===================================================

  readonly mensaje = signal('');

  readonly evaluando = signal(false);

  readonly errorEvaluacion = signal('');

  readonly resultadoInferencia = signal<
    RespuestaInferencia | null
  >(null);

  private readonly cambiosFormulario = signal(
    0,
  );

  readonly seccionesGuardadas = signal<
    Record<string, boolean>
  >({
    signosVitales: false,
    antecedentes: false,
    sintomas: false,
    enfermedades: false,
  });


  constructor() {
    for (const pestana of this.pestanas) {
      this.form
        .get(pestana.id)
        ?.valueChanges
        .subscribe(() => {
          this.cambiosFormulario.update(
            (cantidad) => cantidad + 1,
          );

          this.seccionesGuardadas.update(
            (estado) => ({
              ...estado,
              [pestana.id]: false,
            }),
          );

          /*
           * Si cambian los datos clínicos,
           * la evaluación anterior deja de
           * representar el formulario actual.
           */
          this.resultadoInferencia.set(null);
          this.errorEvaluacion.set('');
        });
    }
  }


  // ===================================================
  // VALIDACIÓN DE PESTAÑAS
  // ===================================================

  tieneErrores(id: string): boolean {
    const grupo = this.form.get(id);

    return Boolean(
      grupo
      && grupo.invalid
      && grupo.touched,
    );
  }


  seccionGuardada(id: string): boolean {
    return (
      this.seccionesGuardadas()[id]
      ?? false
    );
  }


  textoSeccionActual(): string {
    const pestana = this.pestanas.find(
      (elemento) => {
        return (
          elemento.id
          === this.pestanaActiva()
        );
      },
    );

    return pestana?.texto ?? 'sección';
  }


  // ===================================================
  // DATOS DEL PACIENTE
  // ===================================================

  cambiarPaciente(valor: string): void {
    this.pacienteId.set(
      valor
        ? Number(valor)
        : null,
    );

    this.mensaje.set('');
    this.errorEvaluacion.set('');
    this.resultadoInferencia.set(null);
  }


  edad(paciente: Paciente): number {
    return calcularEdad(
      paciente.fechaNacimiento,
    );
  }


  fecha(iso: string | null): string {
    return formatoFecha(iso);
  }


  textoEstado(
    estado: EstadoPaciente,
  ): string {
    return TEXTO_ESTADO[estado];
  }


  // ===================================================
  // CONTADORES DEL RESUMEN
  // ===================================================

  cantidadAntecedentes(): number {
    this.cambiosFormulario();

    const antecedentes = (
      this.form.controls.antecedentes
    );

    const cantidadListas = (
      antecedentes.controls.alergias.length
      + antecedentes.controls.cronicas.length
      + antecedentes.controls.medicacion.length
    );

    const respiratorios = (
      antecedentes.controls.respiratorios
        .getRawValue()
    );

    const cantidadRespiratorios = (
      Object.values(respiratorios)
        .filter(
          (valor) => valor === 'SI',
        )
        .length
    );

    return (
      cantidadListas
      + cantidadRespiratorios
    );
  }


  cantidadAlergias(): number {
    this.cambiosFormulario();

    return (
      this.form
        .controls
        .antecedentes
        .controls
        .alergias
        .length
    );
  }


  cantidadSintomas(): number {
    this.cambiosFormulario();

    const sintomas = (
      this.form
        .controls
        .sintomas
        .controls
        .sintomas
        .getRawValue()
    );

    return sintomas.filter(
      (sintoma) => {
        return sintoma.presente === true;
      },
    ).length;
  }


  cantidadSignosVitales(): number {
    this.cambiosFormulario();

    const controles = (
      this.form
        .controls
        .signosVitales
        .controls
    );

    return Object.values(controles)
      .filter(
        (control) => {
          return (
            control.value !== null
            && control.value !== ''
          );
        },
      )
      .length;
  }


  cantidadEnfermedades(): number {
    this.cambiosFormulario();

    const enfermedades = (
      this.form
        .controls
        .enfermedades
        .controls
        .enfermedades
        .getRawValue()
    );

    return enfermedades.filter(
      (enfermedad) => {
        return (
          enfermedad.seleccionada === true
        );
      },
    ).length;
  }


  // ===================================================
  // GUARDADO DE SECCIONES
  // ===================================================

  guardarSeccion(): void {
    const id = this.pestanaActiva();

    const grupo = this.form.get(id);

    if (!grupo) {
      return;
    }

    if (grupo.invalid) {
      grupo.markAllAsTouched();

      this.mensaje.set(
        'Revisa los campos marcados '
        + 'en rojo en esta sección.',
      );

      return;
    }

    this.seccionesGuardadas.update(
      (estado) => ({
        ...estado,
        [id]: true,
      }),
    );

    this.mensaje.set(
      `${this.textoSeccionActual()} `
      + 'guardada correctamente.',
    );
  }


  // ===================================================
  // UTILIDADES PARA LA INFERENCIA
  // ===================================================

  private sintomaPresente(
    idSintoma: number,
  ): boolean {
    const sintomas = (
      this.form
        .controls
        .sintomas
        .controls
        .sintomas
        .getRawValue()
    );

    return sintomas.some(
      (sintoma) => {
        return (
          sintoma.id === idSintoma
          && sintoma.presente === true
        );
      },
    );
  }


  private numeroONull(
    valor: unknown,
  ): number | null {
    if (
      valor === null
      || valor === undefined
      || valor === ''
    ) {
      return null;
    }

    const numero = Number(valor);

    return Number.isFinite(numero)
      ? numero
      : null;
  }


  private convertirAntecedente(
    valor: unknown,
  ): ValorBinario {
    if (
      valor === 'SI'
      || valor === 'NO'
      || valor === 'DESCONOCIDO'
    ) {
      return valor;
    }

    return 'DESCONOCIDO';
  }


  private prepararEvidencias(): Record<
    string,
    ValorEvidencia
  > {
    const paciente = (
      this.pacienteSeleccionado()
    );

    if (!paciente) {
      throw new Error(
        'No se seleccionó un paciente.',
      );
    }

    /*
     * El grupo de signos vitales se crea
     * dinámicamente, por lo que se accede
     * a cada control mediante get().
     */
    const signosVitales = (
      this.form.controls.signosVitales
    );

    const respiratorios = (
      this.form
        .controls
        .antecedentes
        .controls
        .respiratorios
        .getRawValue()
    );

    /*
     * Identificadores del catálogo:
     *
     * 3  = Disnea
     * 5  = Dolor torácico
     * 11 = Fiebre
     */
    return prepararEvidenciasBayesianas({
      edad: this.edad(
        paciente,
      ),

      sexo: paciente.sexo,

      temperatura: this.numeroONull(
        signosVitales
          .get('temperatura')
          ?.value,
      ),

      frecuenciaRespiratoria:
        this.numeroONull(
          signosVitales
            .get('frecuenciaRespiratoria')
            ?.value,
        ),

      saturacion: this.numeroONull(
        signosVitales
          .get('saturacion')
          ?.value,
      ),

      frecuenciaCardiaca:
        this.numeroONull(
          signosVitales
            .get('frecuencia')
            ?.value,
        ),

      disnea: this.sintomaPresente(
        3,
      ),

      dolorToracico:
        this.sintomaPresente(
          5,
        ),

      fiebre: this.sintomaPresente(
        11,
      ),

      antNeumonia:
        this.convertirAntecedente(
          respiratorios.neumonia,
        ),

      antInsuficienciaRespiratoria:
        this.convertirAntecedente(
          respiratorios
            .insuficienciaRespiratoria,
        ),

      antEpoc:
        this.convertirAntecedente(
          respiratorios.epoc,
        ),

      antAsma:
        this.convertirAntecedente(
          respiratorios.asma,
        ),
    });
  }


  // ===================================================
  // EVALUACIÓN BAYESIANA
  // ===================================================
evaluarModelo(): void {
  const paciente = (
    this.pacienteSeleccionado()
  );

  if (!paciente) {
    this.mensaje.set(
      'Selecciona un paciente antes '
      + 'de ejecutar la evaluación.',
    );

    return;
  }

  if (
    this.form.controls.signosVitales.invalid
  ) {
    this.form
      .controls
      .signosVitales
      .markAllAsTouched();

    this.pestanaActiva.set(
      'signosVitales',
    );

    this.mensaje.set(
      'Completa correctamente los signos '
      + 'vitales obligatorios.',
    );

    return;
  }

  this.evaluando.set(true);
  this.errorEvaluacion.set('');
  this.mensaje.set('');

  let evidencias: Record<
    string,
    ValorEvidencia
  >;

  try {
    evidencias = (
      this.prepararEvidencias()
    );
  }
  catch {
    this.evaluando.set(false);

    this.errorEvaluacion.set(
      'No fue posible preparar '
      + 'las evidencias clínicas.',
    );

    this.mensaje.set(
      'No se pudo iniciar la evaluación.',
    );

    return;
  }

  this.diagnosticoService
    .inferir({
      evidencias,
    })
    .pipe(
      finalize(
        () => {
          this.evaluando.set(false);
        },
      ),
    )
    .subscribe({
      next: (
        respuesta: RespuestaInferencia,
      ) => {
        /*
         * Conserva el paciente y la respuesta
         * real de los cuatro modelos para
         * mostrarlos en la página Diagnóstico.
         */
        this.resultadoDiagnosticoService.guardar({
          paciente,
          respuesta,
          fechaEvaluacion:
            new Date().toISOString(),
        });

        this.mensaje.set(
          'Evaluación probabilística '
          + 'completada correctamente.',
        );

        /*
         * Abre la página independiente
         * de resultados.
         */
        void this.router.navigate([
          '/diagnostico',
        ]);
      },

      error: (
        error: HttpErrorResponse,
      ) => {
        const detalle = (
          typeof error.error?.detail
            === 'string'
            ? error.error.detail
            : null
        );

        this.errorEvaluacion.set(
          detalle
          ?? (
            'No fue posible comunicarse '
            + 'con el backend de ProSys.'
          ),
        );

        this.mensaje.set(
          'No se pudo completar la '
          + 'evaluación probabilística.',
        );
      },
    });
}


  // ===================================================
  // NOMBRES PARA LA INTERFAZ
  // ===================================================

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


  // ===================================================
  // GUARDADO GENERAL DE LA CONSULTA
  // ===================================================

  guardar(): void {
    const paciente = (
      this.pacienteSeleccionado()
    );

    if (!paciente) {
      this.mensaje.set(
        'Selecciona un paciente antes '
        + 'de guardar la consulta.',
      );

      return;
    }

    const existenSeccionesPendientes = (
      this.pestanas.some(
        (pestana) => {
          return !this.seccionGuardada(
            pestana.id,
          );
        },
      )
    );

    if (existenSeccionesPendientes) {
      this.mensaje.set(
        'Guarda cada sección antes de '
        + 'guardar la consulta completa.',
      );

      return;
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();

      this.mensaje.set(
        'Revisa los campos marcados '
        + 'en rojo.',
      );

      return;
    }

    const consulta = {
      pacienteId: paciente.id,

      datos:
        this.form.getRawValue(),

      evaluacion:
        this.resultadoInferencia(),
    };

    console.log(
      'Consulta:',
      consulta,
    );

    this.mensaje.set(
      'Consulta lista para enviar. '
      + 'El guardado clínico se conectará '
      + 'en una siguiente etapa.',
    );
  }
}
