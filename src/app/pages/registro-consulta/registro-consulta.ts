import { HttpErrorResponse } from '@angular/common/http';
import {
  Component,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';

import type {
  DatosAntecedentes,
  DatosEnfermedades,
  DatosFormularioConsulta,
  DatosSignosVitales,
  DatosSintomas,
  EstadoSeccionesConsulta,
  ResultadoDiagnosticoGuardado,
} from '../../core/models/consulta';
import type {
  DatosBasicosConsulta,
  EvidenciasBayesianas,
  RespuestaEvaluacionAmpliada,
  RespuestaInferencia,
} from '../../core/models/diagnostico';
import { DiagnosticoService } from '../../core/services/diagnostico.service';
import { ResultadoDiagnosticoService } from '../../core/services/resultado-diagnostico.service';
import { prepararEvidenciasBayesianas } from '../../core/utils/evidencias-bayesianas';
import type { ValorBinario } from '../../core/utils/evidencias-bayesianas';
import {
  PestanaClinicaDestino,
  RegistroVariablesAmpliadas,
  calcularEstadisticasCompletitudConsulta,
  combinarEstadoVariablesAmpliadas,
  crearEstadoInicialVariablesAmpliadas,
  obtenerVariablesPorPestana,
  prepararPayloadEvidenciasAmpliadas,
  variableFueTocadaClinicamente,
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
  Antecedentes,
  crearFormAntecedentes,
} from './tabs/antecedentes/antecedentes';
import {
  Enfermedades,
  crearFormEnfermedades,
} from './tabs/enfermedades/enfermedades';
import { ExamenPruebas } from './tabs/examen-pruebas/examen-pruebas';
import {
  SignosVitales,
  crearFormSignosVitales,
  validarParametrosRespiratoriosAvanzados,
} from './tabs/signos-vitales/signos-vitales';
import {
  Sintomas,
  crearFormSintomas,
} from './tabs/sintomas/sintomas';

export const CLAVE_BORRADORES_CONSULTA = 'prosys_borradores_consulta';

interface BorradorPacienteConsulta {
  datosConsulta: DatosFormularioConsulta;
}

@Component({
  selector: 'app-registro-consulta',
  imports: [
    ReactiveFormsModule,
    SignosVitales,
    Antecedentes,
    Sintomas,
    ExamenPruebas,
    Enfermedades,
  ],
  templateUrl: './registro-consulta.html',
  styleUrl: './registro-consulta.css',
})
export class RegistroConsulta {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly resultadoDiagnosticoService = inject(ResultadoDiagnosticoService);
  private readonly pacientesService = inject(PacientesService);
  private readonly diagnosticoService = inject(DiagnosticoService);

  // ===================================================
  // PACIENTES
  // ===================================================

  readonly pacientes = this.pacientesService.pacientes;

  readonly pacienteId = signal<number | null>(
    this.pacientes()[0]?.id ?? null,
  );

  readonly pacienteSeleccionado = computed(() => {
    return (
      this.pacientes().find((paciente) => paciente.id === this.pacienteId())
      ?? null
    );
  });

  // ===================================================
  // FORMULARIO PRINCIPAL
  // ===================================================

  readonly form = this.fb.group({
    signosVitales: crearFormSignosVitales(this.fb),
    antecedentes: crearFormAntecedentes(this.fb),
    sintomas: crearFormSintomas(this.fb),
    enfermedades: crearFormEnfermedades(this.fb),
  });

  // ===================================================
  // PESTAÑAS (ORDEN CLÍNICO DEFINITIVO)
  // ===================================================

  readonly pestanas = [
    {
      id: 'signosVitales',
      texto: 'Signos vitales',
      accionGuardar: 'signos vitales',
    },
    {
      id: 'antecedentes',
      texto: 'Antecedentes',
      accionGuardar: 'antecedentes',
    },
    {
      id: 'sintomas',
      texto: 'Síntomas',
      accionGuardar: 'síntomas',
    },
    {
      id: 'examenPruebas',
      texto: 'Examen y pruebas',
      accionGuardar: 'examen y pruebas',
    },
    {
      id: 'enfermedades',
      texto: 'Enfermedades',
      accionGuardar: 'enfermedades',
    },
  ] as const;

  readonly variablesAmpliadas = signal<RegistroVariablesAmpliadas>(
    crearEstadoInicialVariablesAmpliadas(),
  );

  readonly pestanaActiva = signal<string>('signosVitales');

  // ===================================================
  // ESTADO DE LA INTERFAZ Y BORRADORES POR PACIENTE
  // ===================================================

  readonly mensaje = signal('');
  readonly evaluando = signal(false);
  readonly errorEvaluacion = signal('');
  readonly intentoGuardarSignos = signal(false);

  readonly resultadoInferencia = signal<RespuestaInferencia | null>(null);

  private readonly cambiosFormulario = signal(0);
  private readonly borradoresMemoria = new Map<number, BorradorPacienteConsulta>();

  readonly seccionesGuardadas = signal<Record<string, boolean>>({
    signosVitales: false,
    antecedentes: false,
    sintomas: false,
    examenPruebas: false,
    enfermedades: false,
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

  readonly estadisticasCompletitud = computed(() =>
    calcularEstadisticasCompletitudConsulta(
      this.variablesAmpliadas(),
      this.datosBasicosConsulta(),
    ),
  );

  readonly erroresAvanzadosSignos = computed(() =>
    validarParametrosRespiratoriosAvanzados(this.variablesAmpliadas()),
  );

  constructor() {
    this.cargarBorradoresSessionStorage();

    if (
      this.pacientes().length === 0
      && !this.pacientesService.cargando()
    ) {
      this.pacientesService.cargarPacientes();
    }

    const evaluacionGuardada = this.resultadoDiagnosticoService.obtener();
    if (evaluacionGuardada) {
      this.restaurarDesdeEvaluacionGuardada(evaluacionGuardada);
    } else {
      const idInicial = this.pacienteId();
      if (idInicial !== null && this.borradoresMemoria.has(idInicial)) {
        this.aplicarDatosFormulario(this.borradoresMemoria.get(idInicial)!.datosConsulta);
      }
    }

    effect(() => {
      const lista = this.pacientes();
      if (this.pacienteId() === null && lista.length > 0) {
        const primerId = lista[0].id;
        this.pacienteId.set(primerId);
        if (!this.resultadoDiagnosticoService.obtener() && this.borradoresMemoria.has(primerId)) {
          this.aplicarDatosFormulario(this.borradoresMemoria.get(primerId)!.datosConsulta);
        }
      }
    });

    for (const idForm of ['signosVitales', 'antecedentes', 'sintomas', 'enfermedades'] as const) {
      this.form
        .get(idForm)
        ?.valueChanges
        .subscribe(() => {
          this.cambiosFormulario.update((cantidad) => cantidad + 1);

          this.seccionesGuardadas.update((estado) => ({
            ...estado,
            [idForm]: false,
          }));

          this.resultadoInferencia.set(null);
          this.errorEvaluacion.set('');
          this.guardarBorradorPacienteActual();
        });
    }
  }

  private cargarBorradoresSessionStorage(): void {
    try {
      const crudo = sessionStorage.getItem(CLAVE_BORRADORES_CONSULTA);
      if (!crudo) {
        return;
      }
      const parsed = JSON.parse(crudo) as Record<string, BorradorPacienteConsulta>;
      if (parsed && typeof parsed === 'object') {
        for (const [idTxt, borrador] of Object.entries(parsed)) {
          const idNum = Number(idTxt);
          if (Number.isInteger(idNum) && borrador?.datosConsulta) {
            this.borradoresMemoria.set(idNum, borrador);
          }
        }
      }
    } catch {
      /* Ignorar fallos de sessionStorage */
    }
  }

  private sincronizarBorradoresSessionStorage(): void {
    try {
      const serializable: Record<string, BorradorPacienteConsulta> = {};
      for (const [id, borrador] of this.borradoresMemoria.entries()) {
        serializable[String(id)] = borrador;
      }
      sessionStorage.setItem(CLAVE_BORRADORES_CONSULTA, JSON.stringify(serializable));
    } catch {
      /* Ignorar fallos de sessionStorage */
    }
  }

  private construirSnapshotDatosConsulta(): DatosFormularioConsulta {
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

    const guardadas = this.seccionesGuardadas();
    const estadoSecciones: EstadoSeccionesConsulta = {
      signosVitales: guardadas['signosVitales'] ?? false,
      antecedentes: guardadas['antecedentes'] ?? false,
      sintomas: guardadas['sintomas'] ?? false,
      examenPruebas: guardadas['examenPruebas'] ?? false,
      enfermedades: guardadas['enfermedades'] ?? false,
    };

    return {
      signosVitales,
      antecedentes: raw.antecedentes as DatosAntecedentes,
      sintomas: raw.sintomas as DatosSintomas,
      enfermedades: raw.enfermedades as DatosEnfermedades,
      variablesAmpliadas: { ...this.variablesAmpliadas() },
      seccionesGuardadas: estadoSecciones,
    };
  }

  private guardarBorradorPacienteActual(): void {
    const idActual = this.pacienteId();
    if (idActual === null) {
      return;
    }
    this.borradoresMemoria.set(idActual, {
      datosConsulta: this.construirSnapshotDatosConsulta(),
    });
    this.sincronizarBorradoresSessionStorage();
  }

  private reiniciarFormularioLimpio(): void {
    this.form.controls.signosVitales.reset({}, { emitEvent: false });

    const antGroup = this.form.controls.antecedentes;
    antGroup.controls.respiratorios.patchValue(
      {
        neumonia: 'DESCONOCIDO',
        insuficienciaRespiratoria: 'DESCONOCIDO',
        epoc: 'DESCONOCIDO',
        asma: 'DESCONOCIDO',
      },
      { emitEvent: false },
    );
    antGroup.controls.alergias.clear({ emitEvent: false });
    antGroup.controls.cronicas.clear({ emitEvent: false });
    antGroup.controls.medicacion.clear({ emitEvent: false });

    for (const ctrl of this.form.controls.sintomas.controls.sintomas.controls) {
      ctrl.patchValue(
        {
          presente: false,
          intensidad: 'Leve',
          duracionDias: null,
        },
        { emitEvent: false },
      );
    }

    for (const ctrl of this.form.controls.enfermedades.controls.enfermedades.controls) {
      ctrl.patchValue({ seleccionada: false }, { emitEvent: false });
    }

    this.variablesAmpliadas.set(crearEstadoInicialVariablesAmpliadas());
    this.seccionesGuardadas.set({
      signosVitales: false,
      antecedentes: false,
      sintomas: false,
      examenPruebas: false,
      enfermedades: false,
    });
    this.intentoGuardarSignos.set(false);
    this.cambiosFormulario.update((c) => c + 1);
  }

  private aplicarDatosFormulario(datos: DatosFormularioConsulta): void {
    this.reiniciarFormularioLimpio();

    this.form.controls.signosVitales.patchValue(
      { ...datos.signosVitales },
      { emitEvent: false },
    );

    const antGroup = this.form.controls.antecedentes;
    antGroup.controls.respiratorios.patchValue(
      datos.antecedentes.respiratorios,
      { emitEvent: false },
    );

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
        examenPruebas: datos.seccionesGuardadas.examenPruebas ?? false,
        enfermedades: datos.seccionesGuardadas.enfermedades ?? false,
      });
    }

    if (datos.variablesAmpliadas) {
      this.variablesAmpliadas.set(
        combinarEstadoVariablesAmpliadas(datos.variablesAmpliadas),
      );
    }

    this.cambiosFormulario.update((c) => c + 1);
  }

  private restaurarDesdeEvaluacionGuardada(
    guardado: ResultadoDiagnosticoGuardado,
  ): void {
    this.pacienteId.set(guardado.paciente.id);

    if (guardado.datosConsulta) {
      this.aplicarDatosFormulario(guardado.datosConsulta);
      this.borradoresMemoria.set(guardado.paciente.id, {
        datosConsulta: guardado.datosConsulta,
      });
    }

    this.resultadoInferencia.set(guardado.respuesta);
    this.cambiosFormulario.update((c) => c + 1);
  }

  // ===================================================
  // VALIDACIÓN DE PESTAÑAS
  // ===================================================

  tieneErrores(id: string): boolean {
    if (
      id === 'signosVitales'
      && this.intentoGuardarSignos()
      && Object.keys(this.erroresAvanzadosSignos()).length > 0
    ) {
      return true;
    }

    const grupo = this.form.get(id);
    return Boolean(grupo && grupo.invalid && grupo.touched);
  }

  seccionGuardada(id: string): boolean {
    return this.seccionesGuardadas()[id] ?? false;
  }

  textoSeccionActual(): string {
    const pestana = this.pestanas.find((el) => el.id === this.pestanaActiva());
    return pestana?.texto ?? 'sección';
  }

  textoBotonGuardarActual(): string {
    const pestana = this.pestanas.find((el) => el.id === this.pestanaActiva());
    return pestana?.accionGuardar ?? 'sección';
  }

  // ===================================================
  // DATOS DEL PACIENTE
  // ===================================================

  cambiarPaciente(valor: string): void {
    const idPrevio = this.pacienteId();
    if (idPrevio !== null) {
      this.guardarBorradorPacienteActual();
    }

    const nuevoId = valor ? Number(valor) : null;
    this.pacienteId.set(nuevoId);

    if (nuevoId !== null) {
      const borradorNuevo = this.borradoresMemoria.get(nuevoId);
      if (borradorNuevo) {
        this.aplicarDatosFormulario(borradorNuevo.datosConsulta);
      } else if (idPrevio !== null) {
        this.reiniciarFormularioLimpio();
      } else {
        this.guardarBorradorPacienteActual();
      }
    }

    this.mensaje.set('');
    this.errorEvaluacion.set('');
    this.resultadoInferencia.set(null);
  }

  edad(paciente: Paciente): number {
    return calcularEdad(paciente.fechaNacimiento);
  }

  fecha(iso: string | null): string {
    return formatoFecha(iso);
  }

  textoEstado(estado: EstadoPaciente): string {
    return TEXTO_ESTADO[estado];
  }

  // ===================================================
  // CONTADORES DEL RESUMEN
  // ===================================================

  cantidadSignosVitales(): number {
    this.cambiosFormulario();
    const controles = this.form.controls.signosVitales.controls;
    const base = Object.values(controles).filter(
      (control) => control.value !== null && control.value !== '',
    ).length;

    const reg = this.variablesAmpliadas();
    const avanzados = obtenerVariablesPorPestana('signosVitales').filter((v) =>
      variableFueTocadaClinicamente(reg[v.clave]),
    ).length;

    return base + avanzados;
  }

  cantidadAntecedentes(): number {
    this.cambiosFormulario();
    const antecedentes = this.form.controls.antecedentes;
    const cantidadListas =
      antecedentes.controls.alergias.length
      + antecedentes.controls.cronicas.length
      + antecedentes.controls.medicacion.length;

    const respiratorios = antecedentes.controls.respiratorios.getRawValue();
    const cantidadRespiratorios = Object.values(respiratorios).filter(
      (valor) => valor === 'SI',
    ).length;

    const reg = this.variablesAmpliadas();
    const ampliados = obtenerVariablesPorPestana('antecedentes').filter((v) =>
      variableFueTocadaClinicamente(reg[v.clave]),
    ).length;

    return cantidadListas + cantidadRespiratorios + ampliados;
  }

  cantidadAlergias(): number {
    this.cambiosFormulario();
    return this.form.controls.antecedentes.controls.alergias.length;
  }

  cantidadSintomas(): number {
    this.cambiosFormulario();
    const sintomas = this.form.controls.sintomas.controls.sintomas.getRawValue();
    const marcadosForm = sintomas.filter((sintoma) => sintoma.presente === true).length;

    const reg = this.variablesAmpliadas();
    const duracionOInicio = ['duracion_sintomas_cat', 'inicio_subito_cat'].filter(
      (k) => reg[k]?.estado === 'valor_registrado',
    ).length;

    return marcadosForm + duracionOInicio;
  }

  cantidadExamenPruebas(): number {
    const reg = this.variablesAmpliadas();
    return obtenerVariablesPorPestana('examenPruebas').filter((v) =>
      variableFueTocadaClinicamente(reg[v.clave]),
    ).length;
  }

  cantidadEnfermedades(): number {
    this.cambiosFormulario();
    const enfermedades =
      this.form.controls.enfermedades.controls.enfermedades.getRawValue();
    return enfermedades.filter((enfermedad) => enfermedad.seleccionada === true).length;
  }

  actualizarVariablesDesdePestana(
    pestana: PestanaClinicaDestino,
    nuevo: RegistroVariablesAmpliadas,
  ): void {
    this.variablesAmpliadas.set(nuevo);
    this.cambiosFormulario.update((c) => c + 1);
    this.seccionesGuardadas.update((estado) => ({
      ...estado,
      [pestana]: false,
    }));
    this.resultadoInferencia.set(null);
    this.errorEvaluacion.set('');
    this.guardarBorradorPacienteActual();
  }

  // ===================================================
  // GUARDADO DE SECCIONES
  // ===================================================

  guardarSeccion(): void {
    const id = this.pestanaActiva();

    if (id === 'signosVitales') {
      this.intentoGuardarSignos.set(true);
      if (Object.keys(this.erroresAvanzadosSignos()).length > 0) {
        this.mensaje.set(
          'Revisa los parámetros respiratorios avanzados fuera de rango en Signos vitales.',
        );
        return;
      }
    }

    if (id === 'examenPruebas') {
      this.seccionesGuardadas.update((estado) => ({
        ...estado,
        examenPruebas: true,
      }));
      this.guardarBorradorPacienteActual();
      this.mensaje.set(`${this.textoSeccionActual()} guardada correctamente.`);
      return;
    }

    const grupo = this.form.get(id);
    if (!grupo) {
      return;
    }

    if (grupo.invalid) {
      grupo.markAllAsTouched();
      this.mensaje.set('Revisa los campos marcados en rojo en esta sección.');
      return;
    }

    this.seccionesGuardadas.update((estado) => ({
      ...estado,
      [id]: true,
    }));
    this.guardarBorradorPacienteActual();

    this.mensaje.set(`${this.textoSeccionActual()} guardada correctamente.`);
  }

  // ===================================================
  // UTILIDADES PARA LA INFERENCIA
  // ===================================================

  private sintomaPresente(idSintoma: number): boolean {
    const sintomas =
      this.form.controls.sintomas.controls.sintomas.getRawValue();
    return sintomas.some(
      (sintoma) => sintoma.id === idSintoma && sintoma.presente === true,
    );
  }

  private numeroONull(valor: unknown): number | null {
    if (valor === null || valor === undefined || valor === '') {
      return null;
    }
    const numero = Number(valor);
    return Number.isFinite(numero) ? numero : null;
  }

  private convertirAntecedente(valor: unknown): ValorBinario {
    if (valor === 'SI' || valor === 'NO' || valor === 'DESCONOCIDO') {
      return valor;
    }
    return 'DESCONOCIDO';
  }

  private prepararEvidencias(): EvidenciasBayesianas {
    const paciente = this.pacienteSeleccionado();
    if (!paciente) {
      throw new Error('No se seleccionó un paciente.');
    }

    const signosVitales = this.form.controls.signosVitales;
    const respiratorios =
      this.form.controls.antecedentes.controls.respiratorios.getRawValue();

    /*
     * Identificadores del catálogo para los 4 modelos clínicos principales:
     * 3  = Disnea
     * 5  = Dolor torácico
     * 11 = Fiebre
     */
    return prepararEvidenciasBayesianas({
      edad: this.edad(paciente),
      sexo: paciente.sexo,
      temperatura: this.numeroONull(signosVitales.get('temperatura')?.value),
      frecuenciaRespiratoria: this.numeroONull(
        signosVitales.get('frecuenciaRespiratoria')?.value,
      ),
      saturacion: this.numeroONull(signosVitales.get('saturacion')?.value),
      frecuenciaCardiaca: this.numeroONull(
        signosVitales.get('frecuencia')?.value,
      ),
      disnea: this.sintomaPresente(3),
      dolorToracico: this.sintomaPresente(5),
      fiebre: this.sintomaPresente(11),
      antNeumonia: this.convertirAntecedente(respiratorios.neumonia),
      antInsuficienciaRespiratoria: this.convertirAntecedente(
        respiratorios.insuficienciaRespiratoria,
      ),
      antEpoc: this.convertirAntecedente(respiratorios.epoc),
      antAsma: this.convertirAntecedente(respiratorios.asma),
    });
  }

  // ===================================================
  // EVALUACIÓN BAYESIANA (4 CLÍNICOS + 12 EN MEJORA)
  // ===================================================

  evaluarModelo(): void {
    const paciente = this.pacienteSeleccionado();

    if (!paciente) {
      this.mensaje.set('Selecciona un paciente antes de ejecutar la evaluación.');
      return;
    }

    this.intentoGuardarSignos.set(true);
    if (
      this.form.controls.signosVitales.invalid
      || Object.keys(this.erroresAvanzadosSignos()).length > 0
    ) {
      this.form.controls.signosVitales.markAllAsTouched();
      this.pestanaActiva.set('signosVitales');
      this.mensaje.set(
        Object.keys(this.erroresAvanzadosSignos()).length > 0
          ? 'Corrige los parámetros respiratorios avanzados fuera de rango antes de evaluar.'
          : 'Completa correctamente los signos vitales obligatorios.',
      );
      return;
    }

    this.evaluando.set(true);
    this.errorEvaluacion.set('');
    this.mensaje.set('');

    let evidencias: EvidenciasBayesianas;
    try {
      evidencias = this.prepararEvidencias();
    } catch {
      this.evaluando.set(false);
      this.errorEvaluacion.set('No fue posible preparar las evidencias clínicas.');
      this.mensaje.set('No se pudo iniciar la evaluación.');
      return;
    }

    const snapshot = this.construirSnapshotDatosConsulta();
    const sintomasLista = snapshot.sintomas.sintomas ?? [];
    const evidenciasAmpliadas = prepararPayloadEvidenciasAmpliadas(
      this.variablesAmpliadas(),
      sintomasLista,
    );
    const datosBasicos = this.datosBasicosConsulta();

    const datosConsulta: DatosFormularioConsulta = {
      ...snapshot,
      variablesAmpliadas: evidenciasAmpliadas,
    };

    this.guardarBorradorPacienteActual();

    this.diagnosticoService
      .evaluarAmpliado({
        evidencias,
        evidencias_ampliadas: evidenciasAmpliadas,
        datos_basicos: datosBasicos,
      })
      .pipe(
        finalize(() => {
          this.evaluando.set(false);
        }),
      )
      .subscribe({
        next: (respuestaAmpliada: RespuestaEvaluacionAmpliada) => {
          this.resultadoDiagnosticoService.guardar({
            paciente,
            datosConsulta,
            evidenciasEnviadas: evidencias,
            respuesta: respuestaAmpliada.evaluacion_clinica,
            experimentalesEnMejora: respuestaAmpliada.experimentales_en_mejora,
            cobertura: respuestaAmpliada.cobertura,
            advertenciaEspecialista: respuestaAmpliada.advertencia_especialista,
            fechaEvaluacion: new Date().toISOString(),
          });

          this.mensaje.set(
            'Evaluación clínica y experimental completada correctamente.',
          );

          void this.router.navigate(['/diagnostico']);
        },

        error: (error: HttpErrorResponse) => {
          const detalle =
            typeof error.error?.detail === 'string' ? error.error.detail : null;

          this.errorEvaluacion.set(
            detalle ?? 'No fue posible comunicarse con el backend de ProSys.',
          );

          this.mensaje.set('No se pudo completar la evaluación probabilística.');
        },
      });
  }

  nombreEnfermedad(enfermedad: string): string {
    const nombres: Record<string, string> = {
      neumonia: 'Neumonía',
      insuficiencia_respiratoria: 'Insuficiencia respiratoria',
      epoc: 'EPOC',
      asma: 'Asma',
    };
    return nombres[enfermedad] ?? enfermedad;
  }

  guardar(): void {
    const paciente = this.pacienteSeleccionado();

    if (!paciente) {
      this.mensaje.set('Selecciona un paciente antes de guardar la consulta.');
      return;
    }

    const existenSeccionesPendientes = this.pestanas.some(
      (pestana) => !this.seccionGuardada(pestana.id),
    );

    if (existenSeccionesPendientes) {
      this.mensaje.set(
        'Guarda cada sección antes de guardar la consulta completa.',
      );
      return;
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.mensaje.set('Revisa los campos marcados en rojo.');
      return;
    }

    this.guardarBorradorPacienteActual();
    this.mensaje.set(
      'Borrador clínico guardado. Ejecuta la evaluación probabilística para continuar.',
    );
  }
}
