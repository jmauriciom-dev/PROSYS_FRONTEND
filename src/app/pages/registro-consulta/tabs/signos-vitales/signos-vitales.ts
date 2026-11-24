import { Component, computed, effect, input, output, signal } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';

import type {
  EstadoVariableAmpliada,
  EvidenciaAmpliadaValor,
} from '../../../../core/models/diagnostico';
import {
  RegistroVariablesAmpliadas,
  calcularRelacionPaO2FiO2,
  categorizarFiO2,
  categorizarPaO2,
  categorizarPeep,
  categorizarRelacionPaO2FiO2,
  crearEstadoInicialVariablesAmpliadas,
  normalizarFiO2Porcentaje,
  variableFueTocadaClinicamente,
} from '../../../../core/utils/variables-ampliadas';

export const CLAVES_SIGNOS_VITALES_AVANZADOS = [
  'pao2_cat',
  'fio2_cat',
  'relacion_pao2_fio2_cat',
  'peep_cat',
  'ventilacion_asistida_cat',
  'ventilacion_cat',
] as const;

// Lista de signos vitales base utilizados por el formulario.
export const CAMPOS_SIGNOS = [
  {
    nombre: 'sistolica',
    etiqueta: 'Presión sistólica',
    unidad: 'mmHg',
    min: 50,
    max: 250,
    requerido: true,
  },
  {
    nombre: 'diastolica',
    etiqueta: 'Presión diastólica',
    unidad: 'mmHg',
    min: 30,
    max: 150,
    requerido: true,
  },
  {
    nombre: 'glucosa',
    etiqueta: 'Glucosa',
    unidad: 'mg/dL',
    min: 20,
    max: 600,
    requerido: true,
  },
  {
    nombre: 'temperatura',
    etiqueta: 'Temperatura',
    unidad: '°C',
    min: 30,
    max: 45,
    requerido: true,
  },
  {
    nombre: 'saturacion',
    etiqueta: 'Saturación de oxígeno',
    unidad: '%',
    min: 50,
    max: 100,
    requerido: false,
  },
  {
    nombre: 'frecuencia',
    etiqueta: 'Frecuencia cardíaca',
    unidad: 'lpm',
    min: 30,
    max: 220,
    requerido: false,
  },
  {
    nombre: 'frecuenciaRespiratoria',
    etiqueta: 'Frecuencia respiratoria',
    unidad: 'rpm',
    min: 5,
    max: 60,
    requerido: false,
  },
];

export function crearFormSignosVitales(fb: FormBuilder) {
  const controles: Record<string, unknown> = {};

  for (const campo of CAMPOS_SIGNOS) {
    const validadores = [Validators.min(campo.min), Validators.max(campo.max)];

    if (campo.requerido) {
      validadores.push(Validators.required);
    }

    controles[campo.nombre] = [null, validadores];
  }

  return fb.group(controles);
}

export function validarParametrosRespiratoriosAvanzados(
  estado: RegistroVariablesAmpliadas,
): Record<string, string> {
  const errores: Record<string, string> = {};

  const revisarRango = (
    clave: string,
    min: number,
    max: number,
    unidad: string,
    aceptaDecimalFraccion = false,
  ) => {
    const item = estado[clave];
    if (!item || item.estado !== 'valor_registrado') {
      return;
    }
    const num = item.detalle?.valorNumerico;
    if (num === undefined || num === null) {
      if (!item.valor) {
        errores[clave] = `Ingresa un valor entre ${min} y ${max}${unidad ? ' ' + unidad : ''}`;
      }
      return;
    }
    const evaluado = aceptaDecimalFraccion ? normalizarFiO2Porcentaje(num) : num;
    if (!Number.isFinite(evaluado) || evaluado < min || evaluado > max) {
      errores[clave] = `Valor orientativo entre ${min} y ${max}${unidad ? ' ' + unidad : ''}`;
    }
  };

  revisarRango('pao2_cat', 20, 700, 'mmHg');
  revisarRango('fio2_cat', 21, 100, '%', true);
  revisarRango('relacion_pao2_fio2_cat', 20, 700, '');
  revisarRango('peep_cat', 0, 30, 'cmH₂O');

  return errores;
}

@Component({
  selector: 'app-signos-vitales',
  imports: [ReactiveFormsModule],
  templateUrl: './signos-vitales.html',
  styleUrl: './signos-vitales.css',
})
export class SignosVitales {
  form = input.required<FormGroup>();
  variablesAmpliadas = input<RegistroVariablesAmpliadas>(
    crearEstadoInicialVariablesAmpliadas(),
  );
  mostrarErroresForzados = input<boolean>(false);

  variablesChange = output<RegistroVariablesAmpliadas>();

  protected readonly desplegadoManual = signal<boolean | null>(null);
  protected readonly camposTocados = signal<Record<string, boolean>>({});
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

  protected readonly grupos = [
    {
      titulo: 'Mediciones obligatorias',
      campos: CAMPOS_SIGNOS.filter((campo) => campo.requerido),
    },
    {
      titulo: 'Mediciones opcionales',
      campos: CAMPOS_SIGNOS.filter((campo) => !campo.requerido),
    },
  ];

  protected readonly erroresAvanzados = computed(() =>
    validarParametrosRespiratoriosAvanzados(this.variablesAmpliadas()),
  );

  protected readonly cantidadAvanzadosEvaluados = computed(() => {
    const reg = this.variablesAmpliadas();
    return CLAVES_SIGNOS_VITALES_AVANZADOS.filter((k) =>
      variableFueTocadaClinicamente(reg[k]),
    ).length;
  });

  protected readonly avanzadosAbierto = computed(() => {
    const manual = this.desplegadoManual();
    if (manual !== null) {
      return manual;
    }
    if (Object.keys(this.erroresAvanzados()).length > 0) {
      return true;
    }
    return this.cantidadAvanzadosEvaluados() > 0;
  });

  alternarAvanzados(): void {
    this.desplegadoManual.set(!this.avanzadosAbierto());
  }

  invalido(nombre: string): boolean {
    const control = this.form().get(nombre);
    return Boolean(control && control.invalid && control.touched);
  }

  mensajeError(nombre: string, min: number, max: number): string {
    const control = this.form().get(nombre);
    if (control?.hasError('required')) {
      return 'Campo obligatorio';
    }
    return `Valor entre ${min} y ${max}`;
  }

  estadoParametro(clave: string): EstadoVariableAmpliada {
    return this.variablesAmpliadas()[clave]?.estado ?? 'no_evaluado';
  }

  valorNumericoTexto(clave: string): string {
    const num = this.variablesAmpliadas()[clave]?.detalle?.valorNumerico;
    return typeof num === 'number' && Number.isFinite(num) ? String(num) : '';
  }

  valorCategoria(clave: string): string {
    return this.variablesAmpliadas()[clave]?.valor ?? '';
  }

  esPaFiManual(): boolean {
    return (
      this.variablesAmpliadas()['relacion_pao2_fio2_cat']?.detalle?.modoCalculo
      === 'manual'
    );
  }

  errorAvanzadoVisible(clave: string): string {
    const err = this.erroresAvanzados()[clave];
    if (!err) {
      return '';
    }
    if (this.mostrarErroresForzados() || this.camposTocados()[clave]) {
      return err;
    }
    return '';
  }

  private marcarTocado(clave: string): void {
    this.camposTocados.update((prev) => ({ ...prev, [clave]: true }));
  }

  cambiarEstadoNumerico(
    clave: 'pao2_cat' | 'fio2_cat' | 'peep_cat' | 'relacion_pao2_fio2_cat',
    nuevoEstado: EstadoVariableAmpliada,
  ): void {
    this.marcarTocado(clave);
    const actual = this.clonarEstadoActual();

    if (nuevoEstado !== 'valor_registrado') {
      actual[clave] = {
        estado: nuevoEstado,
        valor: null,
        detalle:
          clave === 'relacion_pao2_fio2_cat'
            ? { modoCalculo: 'manual', valorNumerico: null }
            : null,
      };
    } else {
      const previoNum = actual[clave]?.detalle?.valorNumerico ?? null;
      actual[clave] = {
        estado: 'valor_registrado',
        valor: actual[clave]?.valor ?? null,
        detalle: {
          ...actual[clave]?.detalle,
          valorNumerico: previoNum,
          modoCalculo:
            clave === 'relacion_pao2_fio2_cat' ? 'manual' : 'automatico',
        },
      };
    }

    const sincronizado = this.recalcularPaFiSiCorresponde(actual);
    this.emitirEstado(sincronizado);
  }

  actualizarNumeroAvanzado(
    clave: 'pao2_cat' | 'fio2_cat' | 'peep_cat' | 'relacion_pao2_fio2_cat',
    textoCrudo: string,
  ): void {
    this.marcarTocado(clave);
    const limpio = textoCrudo.trim();
    const actual = this.clonarEstadoActual();

    // Regla estricta: no convertir campo vacío en cero.
    if (limpio === '') {
      actual[clave] = {
        estado: 'no_evaluado',
        valor: null,
        detalle:
          clave === 'relacion_pao2_fio2_cat' && this.esPaFiManual()
            ? { modoCalculo: 'manual', valorNumerico: null }
            : null,
      };
      this.emitirEstado(this.recalcularPaFiSiCorresponde(actual));
      return;
    }

    const numero = Number(limpio);
    if (!Number.isFinite(numero)) {
      return;
    }

    let valorModelo: string | null = null;
    let unidad = '';
    let modoCalculo: 'automatico' | 'manual' = 'automatico';

    if (clave === 'pao2_cat') {
      unidad = 'mmHg';
      if (numero >= 20 && numero <= 700) {
        valorModelo = categorizarPaO2(numero);
      }
    } else if (clave === 'fio2_cat') {
      unidad = '%';
      const pct = normalizarFiO2Porcentaje(numero);
      if (pct >= 21 && pct <= 100) {
        valorModelo = categorizarFiO2(pct);
      }
    } else if (clave === 'peep_cat') {
      unidad = 'cmH2O';
      if (numero >= 0 && numero <= 30) {
        valorModelo = categorizarPeep(numero);
      }
    } else if (clave === 'relacion_pao2_fio2_cat') {
      unidad = 'mmHg';
      modoCalculo = 'manual';
      if (numero >= 20 && numero <= 700) {
        valorModelo = categorizarRelacionPaO2FiO2(numero);
      }
    }

    actual[clave] = {
      estado: 'valor_registrado',
      valor: valorModelo,
      detalle: {
        estadoEvaluacion: 'resultado_disponible',
        valorNumerico: numero,
        unidad,
        modoCalculo,
      },
    };

    this.emitirEstado(this.recalcularPaFiSiCorresponde(actual));
  }

  alternarModoPaFiManual(manual: boolean): void {
    const actual = this.clonarEstadoActual();
    if (manual) {
      const numPrevio =
        actual['relacion_pao2_fio2_cat']?.detalle?.valorNumerico ?? null;
      actual['relacion_pao2_fio2_cat'] = {
        estado: numPrevio !== null ? 'valor_registrado' : 'no_evaluado',
        valor:
          numPrevio !== null && numPrevio >= 20 && numPrevio <= 700
            ? categorizarRelacionPaO2FiO2(numPrevio)
            : null,
        detalle: {
          valorNumerico: numPrevio,
          unidad: 'mmHg',
          modoCalculo: 'manual',
        },
      };
      this.emitirEstado(actual);
    } else {
      actual['relacion_pao2_fio2_cat'] = {
        estado: 'no_evaluado',
        valor: null,
        detalle: null,
      };
      this.emitirEstado(this.recalcularPaFiSiCorresponde(actual));
    }
  }

  private recalcularPaFiSiCorresponde(
    base: RegistroVariablesAmpliadas,
  ): RegistroVariablesAmpliadas {
    const pafiActual = base['relacion_pao2_fio2_cat'];
    if (pafiActual?.detalle?.modoCalculo === 'manual') {
      return base;
    }
    if (pafiActual?.estado === 'no_disponible') {
      return base;
    }

    const pao2Item = base['pao2_cat'];
    const fio2Item = base['fio2_cat'];
    const pao2Num =
      pao2Item?.estado === 'valor_registrado' && pao2Item.valor
        ? (pao2Item.detalle?.valorNumerico ?? null)
        : null;
    const fio2Num =
      fio2Item?.estado === 'valor_registrado' && fio2Item.valor
        ? (fio2Item.detalle?.valorNumerico ?? null)
        : null;

    const pafiCalc = calcularRelacionPaO2FiO2(pao2Num, fio2Num);
    const copia: RegistroVariablesAmpliadas = { ...base };

    if (pafiCalc !== null && pafiCalc >= 20 && pafiCalc <= 700) {
      copia['relacion_pao2_fio2_cat'] = {
        estado: 'valor_registrado',
        valor: categorizarRelacionPaO2FiO2(pafiCalc),
        detalle: {
          estadoEvaluacion: 'resultado_disponible',
          valorNumerico: pafiCalc,
          unidad: 'mmHg',
          modoCalculo: 'automatico',
        },
      };
    } else if (pafiActual?.detalle?.modoCalculo === 'automatico') {
      copia['relacion_pao2_fio2_cat'] = {
        estado: 'no_evaluado',
        valor: null,
        detalle: null,
      };
    }

    return copia;
  }

  seleccionVentilacionAsistida(): string {
    const item = this.variablesAmpliadas()['ventilacion_asistida_cat'];
    if (!item || item.estado === 'no_evaluado') {
      return 'no_evaluado';
    }
    if (item.estado === 'no_disponible') {
      return 'no_disponible';
    }
    if (item.estado === 'no_presente' || item.valor === 'NO') {
      return 'no_presente';
    }
    return 'SI';
  }

  cambiarVentilacionAsistida(opcion: string): void {
    const actual = this.clonarEstadoActual();
    let nuevo: EvidenciaAmpliadaValor;
    if (opcion === 'SI') {
      nuevo = { estado: 'valor_registrado', valor: 'SI' };
    } else if (opcion === 'no_presente') {
      nuevo = { estado: 'no_presente', valor: null };
    } else if (opcion === 'no_disponible') {
      nuevo = { estado: 'no_disponible', valor: null };
    } else {
      nuevo = { estado: 'no_evaluado', valor: null };
    }
    actual['ventilacion_asistida_cat'] = nuevo;
    this.emitirEstado(actual);
  }

  seleccionModalidadVentilatoria(): string {
    const item = this.variablesAmpliadas()['ventilacion_cat'];
    if (!item || item.estado === 'no_evaluado') {
      return 'no_evaluado';
    }
    if (item.estado === 'no_disponible') {
      return 'no_disponible';
    }
    return item.valor ?? 'no_evaluado';
  }

  cambiarModalidadVentilatoria(opcion: string): void {
    const actual = this.clonarEstadoActual();
    let nuevo: EvidenciaAmpliadaValor;
    if (opcion === 'no_evaluado') {
      nuevo = { estado: 'no_evaluado', valor: null };
    } else if (opcion === 'no_disponible') {
      nuevo = { estado: 'no_disponible', valor: null };
    } else {
      nuevo = { estado: 'valor_registrado', valor: opcion };
    }
    actual['ventilacion_cat'] = nuevo;
    this.emitirEstado(actual);
  }
}
