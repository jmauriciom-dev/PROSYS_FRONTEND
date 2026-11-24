import { Component, computed, effect, inject, input, output, signal } from '@angular/core';
import {
  FormArray,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';

import type { EvidenciaAmpliadaValor } from '../../../../core/models/diagnostico';
import {
  RegistroVariablesAmpliadas,
  categorizarPaquetesAnio,
  crearEstadoInicialVariablesAmpliadas,
  etiquetasModelosAsociados,
  variableFueTocadaClinicamente,
} from '../../../../core/utils/variables-ampliadas';

export const CLAVES_ANTECEDENTES_AMPLIADOS = [
  'tabaquismo_cat',
  'paquetes_anio_cat',
  'exposicion_ocupacional_cat',
  'contacto_tuberculosis_cat',
  'contacto_covid_cat',
  'contacto_influenza_cat',
  'vacunacion_covid_cat',
  'vacunacion_influenza_cat',
  'inmovilizacion_cat',
  'cirugia_reciente_cat',
  'cancer_activo_cat',
  'antecedente_cancer_cat',
  'antecedente_tromboembolico_cat',
  'antecedente_autoinmune_cat',
  'infecciones_recurrentes_cat',
  'antecedente_tuberculosis_cat',
  'infeccion_respiratoria_previa_cat',
  'inmunosupresion_cat',
  'antecedente_cardiaco_cat',
] as const;

export interface ItemAntecedenteBinario {
  clave: (typeof CLAVES_ANTECEDENTES_AMPLIADOS)[number];
  etiqueta: string;
  modelos: readonly string[];
  permitePeriodo?: boolean;
  placeholderPeriodo?: string;
}

export function crearFormAntecedentes(fb: FormBuilder) {
  return fb.group({
    respiratorios: fb.group({
      neumonia: ['DESCONOCIDO'],
      insuficienciaRespiratoria: ['DESCONOCIDO'],
      epoc: ['DESCONOCIDO'],
      asma: ['DESCONOCIDO'],
    }),

    alergias: fb.array<FormGroup>([]),
    cronicas: fb.array<FormGroup>([]),
    medicacion: fb.array<FormGroup>([]),
  });
}

@Component({
  selector: 'app-antecedentes',
  imports: [ReactiveFormsModule],
  templateUrl: './antecedentes.html',
  styleUrls: ['../tab-comun.css', './antecedentes.css'],
})
export class Antecedentes {
  form = input.required<FormGroup>();
  variablesAmpliadas = input<RegistroVariablesAmpliadas>(
    crearEstadoInicialVariablesAmpliadas(),
  );

  variablesChange = output<RegistroVariablesAmpliadas>();

  private fb = inject(FormBuilder);
  private estadoLocalPendiente: RegistroVariablesAmpliadas | null = null;

  constructor() {
    effect(() => {
      this.variablesAmpliadas();
      this.estadoLocalPendiente = null;
    });
  }

  private clonarEstadoActual(): RegistroVariablesAmpliadas {
    return { ...(this.estadoLocalPendiente ?? this.variablesAmpliadas()) };
  }

  private emitirEstado(nuevo: RegistroVariablesAmpliadas): void {
    this.estadoLocalPendiente = nuevo;
    this.variablesChange.emit(nuevo);
  }

  protected readonly bloquesAbiertos = signal<Record<string, boolean>>({
    tabacoOcupacional: true,
    contactosVacunas: false,
    tromboOncologico: false,
    infecciosoSistemico: false,
  });

  opcionesBinarias = [
    { valor: 'DESCONOCIDO', texto: 'No registrado' },
    { valor: 'NO', texto: 'No' },
    { valor: 'SI', texto: 'Sí' },
  ];

  antecedentesRespiratorios = [
    { control: 'neumonia', etiqueta: 'Antecedente de neumonía' },
    {
      control: 'insuficienciaRespiratoria',
      etiqueta: 'Antecedente de insuficiencia respiratoria',
    },
    { control: 'epoc', etiqueta: 'Antecedente de EPOC' },
    { control: 'asma', etiqueta: 'Antecedente de asma' },
  ];

  protected readonly contactosEpidemiologicos: readonly ItemAntecedenteBinario[] = [
    {
      clave: 'contacto_tuberculosis_cat',
      etiqueta: 'Contacto con tuberculosis',
      modelos: ['tuberculosis_pulmonar'],
    },
    {
      clave: 'contacto_covid_cat',
      etiqueta: 'Contacto con COVID-19',
      modelos: ['covid_19'],
    },
    {
      clave: 'contacto_influenza_cat',
      etiqueta: 'Contacto con influenza / cuadro gripal',
      modelos: ['influenza'],
    },
    {
      clave: 'vacunacion_influenza_cat',
      etiqueta: 'Vacunación estacional influenza',
      modelos: ['influenza'],
    },
  ];

  protected readonly factoresTromboOncologicos: readonly ItemAntecedenteBinario[] = [
    {
      clave: 'cirugia_reciente_cat',
      etiqueta: 'Cirugía reciente (últimas 4 semanas)',
      modelos: ['embolia_pulmonar'],
      permitePeriodo: true,
      placeholderPeriodo: 'Fecha o periodo (ej. hace 2 semanas)',
    },
    {
      clave: 'inmovilizacion_cat',
      etiqueta: 'Inmovilización reciente (>= 3 días o viaje prolongado)',
      modelos: ['embolia_pulmonar'],
      permitePeriodo: true,
      placeholderPeriodo: 'Periodo o motivo (ej. reposo 4 días)',
    },
    {
      clave: 'antecedente_tromboembolico_cat',
      etiqueta: 'Antecedente tromboembólico (TVP / TEP)',
      modelos: ['embolia_pulmonar'],
    },
    {
      clave: 'cancer_activo_cat',
      etiqueta: 'Cáncer activo',
      modelos: ['embolia_pulmonar'],
    },
    {
      clave: 'antecedente_cancer_cat',
      etiqueta: 'Antecedente de cáncer (personal o familiar)',
      modelos: ['cancer_pulmon'],
    },
  ];

  protected readonly antecedentesInfecciososSistemicos: readonly ItemAntecedenteBinario[] = [
    {
      clave: 'antecedente_tuberculosis_cat',
      etiqueta: 'Antecedente previo de tuberculosis',
      modelos: ['bronquiectasias'],
    },
    {
      clave: 'infecciones_recurrentes_cat',
      etiqueta: 'Infecciones respiratorias recurrentes',
      modelos: ['bronquiectasias'],
    },
    {
      clave: 'infeccion_respiratoria_previa_cat',
      etiqueta: 'Infección respiratoria alta reciente',
      modelos: ['laringitis_aguda'],
    },
    {
      clave: 'antecedente_autoinmune_cat',
      etiqueta: 'Enfermedad autoinmune / tejido conectivo',
      modelos: ['fibrosis_pulmonar'],
    },
    {
      clave: 'inmunosupresion_cat',
      etiqueta: 'Inmunosupresión',
      modelos: ['tuberculosis_pulmonar'],
    },
    {
      clave: 'antecedente_cardiaco_cat',
      etiqueta: 'Cardiopatía o insuficiencia cardíaca',
      modelos: ['derrame_pleural'],
    },
  ];

  tiposAlergia = [
    { valor: 'medicamento', texto: 'Medicamento' },
    { valor: 'alimento', texto: 'Alimento' },
    { valor: 'ambiental', texto: 'Ambiental (polen, polvo…)' },
    { valor: 'otro', texto: 'Otro' },
  ];
  severidades = [
    { valor: 'leve', texto: 'Leve' },
    { valor: 'moderada', texto: 'Moderada' },
    { valor: 'grave', texto: 'Grave' },
  ];

  get alergias() {
    return this.form().get('alergias') as FormArray;
  }
  get cronicas() {
    return this.form().get('cronicas') as FormArray;
  }
  get medicacion() {
    return this.form().get('medicacion') as FormArray;
  }

  protected readonly paquetesAnioHabilitado = computed(() => {
    const tab = this.variablesAmpliadas()['tabaquismo_cat'];
    return (
      tab?.estado === 'valor_registrado'
      && (tab.valor === 'EXFUMADOR' || tab.valor === 'ACTIVO')
    );
  });

  alternarBloque(id: string): void {
    this.bloquesAbiertos.update((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  contarEvaluados(claves: readonly string[]): number {
    const reg = this.variablesAmpliadas();
    return claves.filter((k) => variableFueTocadaClinicamente(reg[k])).length;
  }

  etiquetaModelos(modelos: readonly string[]): string {
    return etiquetasModelosAsociados(modelos);
  }

  // --- Tabaquismo y paquetes-año ---
  seleccionTabaquismo(): string {
    const item = this.variablesAmpliadas()['tabaquismo_cat'];
    if (!item || item.estado === 'no_evaluado') {
      return 'no_evaluado';
    }
    if (item.estado === 'no_disponible') {
      return 'no_disponible';
    }
    if (item.estado === 'no_presente' || item.valor === 'NUNCA') {
      return 'NUNCA';
    }
    return item.valor ?? 'no_evaluado';
  }

  cambiarTabaquismo(opcion: string): void {
    const actual = this.clonarEstadoActual();
    if (opcion === 'no_evaluado') {
      actual['tabaquismo_cat'] = { estado: 'no_evaluado', valor: null };
    } else if (opcion === 'no_disponible') {
      actual['tabaquismo_cat'] = { estado: 'no_disponible', valor: null };
    } else if (opcion === 'NUNCA') {
      actual['tabaquismo_cat'] = { estado: 'valor_registrado', valor: 'NUNCA' };
    } else {
      actual['tabaquismo_cat'] = { estado: 'valor_registrado', valor: opcion };
    }

    // No asumimos 0 paquetes-año si tabaquismo no fue evaluado o no está disponible.
    if (opcion !== 'EXFUMADOR' && opcion !== 'ACTIVO') {
      const paqPrev = actual['paquetes_anio_cat'];
      if (opcion === 'no_evaluado' && paqPrev?.estado === 'valor_registrado') {
        actual['paquetes_anio_cat'] = { estado: 'no_evaluado', valor: null };
      }
    }

    this.emitirEstado(actual);
  }

  estadoPaquetesAnio(): string {
    return this.variablesAmpliadas()['paquetes_anio_cat']?.estado ?? 'no_evaluado';
  }

  paquetesAnioTexto(): string {
    const item = this.variablesAmpliadas()['paquetes_anio_cat'];
    const num = item?.detalle?.valorNumerico;
    return typeof num === 'number' && Number.isFinite(num) ? String(num) : '';
  }

  categoriaPaquetesAnio(): string {
    return this.variablesAmpliadas()['paquetes_anio_cat']?.valor ?? '';
  }

  cambiarEstadoPaquetesAnio(estado: string): void {
    const actual = this.clonarEstadoActual();
    if (estado === 'no_disponible') {
      actual['paquetes_anio_cat'] = { estado: 'no_disponible', valor: null };
    } else if (estado === 'no_evaluado') {
      actual['paquetes_anio_cat'] = { estado: 'no_evaluado', valor: null };
    } else if (estado === 'no_presente') {
      actual['paquetes_anio_cat'] = { estado: 'no_presente', valor: null };
    } else {
      const prevNum = actual['paquetes_anio_cat']?.detalle?.valorNumerico ?? null;
      actual['paquetes_anio_cat'] = {
        estado: prevNum !== null ? 'valor_registrado' : 'no_evaluado',
        valor: prevNum !== null && prevNum >= 0 ? categorizarPaquetesAnio(prevNum) : null,
        detalle: prevNum !== null ? { valorNumerico: prevNum, unidad: 'paquetes-año' } : null,
      };
    }
    this.emitirEstado(actual);
  }

  actualizarNumeroPaquetesAnio(textoCrudo: string): void {
    const limpio = textoCrudo.trim();
    const actual = this.clonarEstadoActual();
    if (limpio === '') {
      actual['paquetes_anio_cat'] = { estado: 'no_evaluado', valor: null };
      this.emitirEstado(actual);
      return;
    }
    const numero = Number(limpio);
    if (!Number.isFinite(numero) || numero < 0) {
      return;
    }
    actual['paquetes_anio_cat'] = {
      estado: 'valor_registrado',
      valor: categorizarPaquetesAnio(numero),
      detalle: {
        estadoEvaluacion: 'resultado_disponible',
        valorNumerico: numero,
        unidad: 'paquetes-año',
      },
    };
    this.emitirEstado(actual);
  }

  // --- Vacunación COVID-19 ---
  seleccionVacunacionCovid(): string {
    const item = this.variablesAmpliadas()['vacunacion_covid_cat'];
    if (!item || item.estado === 'no_evaluado') {
      return 'no_evaluado';
    }
    if (item.estado === 'no_disponible') {
      return 'no_disponible';
    }
    if (item.estado === 'no_presente' || item.valor === 'NO_VACUNADO') {
      return 'no_presente';
    }
    return item.valor ?? 'no_evaluado';
  }

  cambiarVacunacionCovid(opcion: string): void {
    const actual = this.clonarEstadoActual();
    let nuevo: EvidenciaAmpliadaValor;
    if (opcion === 'no_evaluado') {
      nuevo = { estado: 'no_evaluado', valor: null };
    } else if (opcion === 'no_disponible') {
      nuevo = { estado: 'no_disponible', valor: null };
    } else if (opcion === 'no_presente') {
      nuevo = { estado: 'no_presente', valor: null };
    } else {
      nuevo = { estado: 'valor_registrado', valor: opcion };
    }
    actual['vacunacion_covid_cat'] = nuevo;
    this.emitirEstado(actual);
  }

  // --- Binarios generales + periodo opcional ---
  seleccionBinario(clave: string): string {
    const item = this.variablesAmpliadas()[clave];
    if (!item || item.estado === 'no_evaluado') {
      return 'no_evaluado';
    }
    if (item.estado === 'no_disponible') {
      return 'no_disponible';
    }
    if (item.estado === 'no_presente' || item.valor === 'NO') {
      return 'no_presente';
    }
    return 'valor_registrado';
  }

  cambiarBinario(clave: string, seleccion: string): void {
    const actual = this.clonarEstadoActual();
    const previoPeriodo = actual[clave]?.detalle?.periodoFecha ?? null;

    if (seleccion === 'valor_registrado') {
      actual[clave] = {
        estado: 'valor_registrado',
        valor: 'SI',
        detalle: previoPeriodo ? { periodoFecha: previoPeriodo } : null,
      };
    } else if (seleccion === 'no_presente') {
      actual[clave] = { estado: 'no_presente', valor: null };
    } else if (seleccion === 'no_disponible') {
      actual[clave] = { estado: 'no_disponible', valor: null };
    } else {
      actual[clave] = { estado: 'no_evaluado', valor: null };
    }
    this.emitirEstado(actual);
  }

  periodoRegistrado(clave: string): string {
    return this.variablesAmpliadas()[clave]?.detalle?.periodoFecha ?? '';
  }

  cambiarPeriodo(clave: string, texto: string): void {
    const actual = this.clonarEstadoActual();
    const item = actual[clave];
    if (!item || item.estado !== 'valor_registrado') {
      return;
    }
    actual[clave] = {
      ...item,
      detalle: {
        ...item.detalle,
        periodoFecha: texto.trim() || null,
      },
    };
    this.emitirEstado(actual);
  }

  agregarAlergia() {
    this.alergias.push(
      this.fb.group({
        agente: ['', Validators.required],
        tipo: ['medicamento'],
        severidad: ['leve'],
      }),
    );
  }

  agregarCronica() {
    this.cronicas.push(
      this.fb.group({
        nombre: ['', Validators.required],
        anio: this.fb.control<number | null>(null, [
          Validators.min(1900),
          Validators.max(2100),
        ]),
      }),
    );
  }

  agregarMedicacion() {
    this.medicacion.push(
      this.fb.group({
        nombre: ['', Validators.required],
      }),
    );
  }

  quitar(lista: FormArray, indice: number) {
    lista.removeAt(indice);
  }

  invalido(fila: FormGroup, campo: string): boolean {
    const c = fila.get(campo);
    return !!c && c.invalid && c.touched;
  }
}
