import {
  Component,
  computed,
  effect,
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
  Validators,
} from '@angular/forms';

import {
  finalize,
} from 'rxjs';

import {
  DiagnosticoService,
} from '../../core/services/diagnostico.service';

import type {
  DatosAntecedentes,
  DatosEnfermedades,
  DatosFormularioConsulta,
  DatosSignosVitales,
  DatosSintomas,
  ResultadoDiagnosticoGuardado,
} from '../../core/models/consulta';

import type {
  DatosBasicosConsulta,
  EvidenciasBayesianas,
  RespuestaEvaluacionAmpliada,
  RespuestaInferencia,
} from '../../core/models/diagnostico';

import {
  prepararEvidenciasBayesianas,
} from '../../core/utils/evidencias-bayesianas';

import type {
  ValorBinario,
} from '../../core/utils/evidencias-bayesianas';

import {
  CATALOGO_VARIABLES_AMPLIADAS,
  RegistroVariablesAmpliadas,
  combinarEstadoVariablesAmpliadas,
  crearEstadoInicialVariablesAmpliadas,
  prepararPayloadEvidenciasAmpliadas,
  variableTieneDatoValido,
} from '../../core/utils/variables-ampliadas';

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

import {
  VariablesAmpliadasTab,
} from './tabs/variables-ampliadas/variables-ampliadas';


@Component({
  selector: 'app-registro-consulta',
  imports: [
    ReactiveFormsModule,
    Enfermedades,
    Sintomas,
    SignosVitales,
    Antecedentes,
    VariablesAmpliadasTab,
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
    {
      id: 'variablesAmpliadas',
      texto: 'Variables ampliadas',
    },
  ];

  readonly variablesAmpliadas = signal<RegistroVariablesAmpliadas>(
    crearEstadoInicialVariablesAmpliadas(),
  );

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
    variablesAmpliadas: false,
  });

  readonly datosBasicosConsulta = computed<DatosBasicosConsulta>(() => {
    this.cambiosFormulario();
    const paciente = this.pacienteSeleccionado();
    const sv = this.form.controls.signosVitales;
    return {
      edad: paciente ? this.edad(paciente) : null,
      sexo: paciente ? paciente.sexo : null,
      temperatura: this.numeroONull(sv.get('temperatura')?.value),
      saturacion_o2: this.numeroONull(sv.get('saturacion')?.value),
      frecuencia_respiratoria: this.numeroONull(sv.get('frecuenciaRespiratoria')?.value),
      frecuencia_cardiaca: this.numeroONull(sv.get('frecuencia')?.value),
    };
  });


  constructor() {
    if (
      this.pacientes().length === 0
      && !this.pacientesService.cargando()
    ) {
      this.pacientesService.cargarPacientes();
    }

    const evaluacionGuardada = this.resultadoDiagnosticoService.obtener();
    if (evaluacionGuardada) {
      this.restaurarDesdeEvaluacionGuardada(evaluacionGuardada);
    }

    effect(() => {
      const lista = this.pacientes();
      if (this.pacienteId() === null && lista.length > 0) {
        this.pacienteId.set(lista[0].id);
      }
    });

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


  private restaurarDesdeEvaluacionGuardada(
    guardado: ResultadoDiagnosticoGuardado,
  ): void {
    this.pacienteId.set(guardado.paciente.id);

    const datos = guardado.datosConsulta;
    if (datos) {
      this.form.controls.signosVitales.patchValue(
        { ...datos.signosVitales },
        { emitEvent: false },
      );

      const antGroup = this.form.controls.antecedentes;
      antGroup.controls.respiratorios.patchValue(
        datos.antecedentes.respiratorios,
        { emitEvent: false },
      );

      antGroup.controls.alergias.clear({ emitEvent: false });
      for (const alergia of datos.antecedentes.alergias) {
        antGroup.controls.alergias.push(
          this.fb.group({
            agente: [alergia.agente, Validators.required],
            tipo: [alergia.tipo],
            severidad: [alergia.severidad],
          }),
          { emitEvent: false },
        );
      }

      antGroup.controls.cronicas.clear({ emitEvent: false });
      for (const cronica of datos.antecedentes.cronicas) {
        antGroup.controls.cronicas.push(
          this.fb.group({
            nombre: [cronica.nombre, Validators.required],
            anio: this.fb.control<number | null>(
              cronica.anio,
              [Validators.min(1900), Validators.max(2100)],
            ),
          }),
          { emitEvent: false },
        );
      }

      antGroup.controls.medicacion.clear({ emitEvent: false });
      for (const med of datos.antecedentes.medicacion) {
        antGroup.controls.medicacion.push(
          this.fb.group({
            nombre: [med.nombre, Validators.required],
          }),
          { emitEvent: false },
        );
      }

      const sintomasMap = new Map(
        datos.sintomas.sintomas.map((s) => [s.id, s]),
      );
      for (const ctrl of this.form.controls.sintomas.controls.sintomas.controls) {
        const id = ctrl.get('id')?.value as number;
        const previo = sintomasMap.get(id);
        if (previo) {
          ctrl.patchValue(
            {
              presente: previo.presente,
              intensidad: previo.intensidad,
              duracionDias: previo.duracionDias,
            },
            { emitEvent: false },
          );
        }
      }

      const enfMap = new Map(
        datos.enfermedades.enfermedades.map((e) => [e.id, e]),
      );
      for (const ctrl of this.form.controls.enfermedades.controls.enfermedades.controls) {
        const id = ctrl.get('id')?.value as number;
        const previo = enfMap.get(id);
        if (previo) {
          ctrl.patchValue(
            {
              seleccionada: previo.seleccionada,
            },
            { emitEvent: false },
          );
        }
      }

      if (datos.seccionesGuardadas) {
        this.seccionesGuardadas.set({
          signosVitales: datos.seccionesGuardadas.signosVitales ?? false,
          antecedentes: datos.seccionesGuardadas.antecedentes ?? false,
          sintomas: datos.seccionesGuardadas.sintomas ?? false,
          enfermedades: datos.seccionesGuardadas.enfermedades ?? false,
          variablesAmpliadas: datos.seccionesGuardadas.variablesAmpliadas ?? false,
        });
      }
      if (datos.variablesAmpliadas) {
        this.variablesAmpliadas.set(
          combinarEstadoVariablesAmpliadas(datos.variablesAmpliadas),
        );
      }
    }

    this.resultadoInferencia.set(guardado.respuesta);
    this.cambiosFormulario.update((c) => c + 1);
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

  cantidadVariablesAmpliadas(): number {
    const actual = this.variablesAmpliadas();
    return CATALOGO_VARIABLES_AMPLIADAS.filter((v) => variableTieneDatoValido(actual[v.clave]))
      .length;
  }

  actualizarVariablesAmpliadas(nuevo: RegistroVariablesAmpliadas): void {
    this.variablesAmpliadas.set(nuevo);
    this.cambiosFormulario.update((c) => c + 1);
    this.seccionesGuardadas.update((estado) => ({
      ...estado,
      variablesAmpliadas: false,
    }));
    this.resultadoInferencia.set(null);
    this.errorEvaluacion.set('');
  }


  // ===================================================
  // GUARDADO DE SECCIONES
  // ===================================================

  guardarSeccion(): void {
    const id = this.pestanaActiva();

    if (id === 'variablesAmpliadas') {
      this.seccionesGuardadas.update(
        (estado) => ({
          ...estado,
          variablesAmpliadas: true,
        }),
      );
      this.mensaje.set(
        `${this.textoSeccionActual()} guardada correctamente.`,
      );
      return;
    }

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


  private prepararEvidencias(): EvidenciasBayesianas {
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

  let evidencias: EvidenciasBayesianas;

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

  const raw = this.form.getRawValue();
  const svRaw = raw.signosVitales;
  const signosVitales: DatosSignosVitales = {
    sistolica: this.numeroONull(svRaw['sistolica']),
    diastolica: this.numeroONull(svRaw['diastolica']),
    glucosa: this.numeroONull(svRaw['glucosa']),
    temperatura: this.numeroONull(svRaw['temperatura']),
    saturacion: this.numeroONull(svRaw['saturacion']),
    frecuencia: this.numeroONull(svRaw['frecuencia']),
    frecuenciaRespiratoria: this.numeroONull(svRaw['frecuenciaRespiratoria']),
  };

  const sintomasLista = (raw.sintomas as DatosSintomas).sintomas ?? [];
  const evidenciasAmpliadas = prepararPayloadEvidenciasAmpliadas(
    this.variablesAmpliadas(),
    sintomasLista,
  );
  const datosBasicos = this.datosBasicosConsulta();

  const datosConsulta: DatosFormularioConsulta = {
    signosVitales,
    antecedentes: raw.antecedentes as DatosAntecedentes,
    sintomas: raw.sintomas as DatosSintomas,
    enfermedades: raw.enfermedades as DatosEnfermedades,
    variablesAmpliadas: evidenciasAmpliadas,
    seccionesGuardadas: {
      signosVitales: this.seccionesGuardadas()['signosVitales'] ?? false,
      antecedentes: this.seccionesGuardadas()['antecedentes'] ?? false,
      sintomas: this.seccionesGuardadas()['sintomas'] ?? false,
      enfermedades: this.seccionesGuardadas()['enfermedades'] ?? false,
      variablesAmpliadas: this.seccionesGuardadas()['variablesAmpliadas'] ?? false,
    },
  };

  this.diagnosticoService
    .evaluarAmpliado({
      evidencias,
      evidencias_ampliadas: evidenciasAmpliadas,
      datos_basicos: datosBasicos,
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
        respuestaAmpliada: RespuestaEvaluacionAmpliada,
      ) => {
        /*
         * Conserva el paciente, los datos clínicos, las evidencias enviadas,
         * la evaluación clínica de 4 modelos separada y los 12 experimentales.
         */
        this.resultadoDiagnosticoService.guardar({
          paciente,
          datosConsulta,
          evidenciasEnviadas: evidencias,
          respuesta: respuestaAmpliada.evaluacion_clinica,
          experimentalesEnMejora: respuestaAmpliada.experimentales_en_mejora,
          cobertura: respuestaAmpliada.cobertura,
          advertenciaEspecialista: respuestaAmpliada.advertencia_especialista,
          fechaEvaluacion:
            new Date().toISOString(),
        });

        this.mensaje.set(
          'Evaluación clínica y experimental '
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
