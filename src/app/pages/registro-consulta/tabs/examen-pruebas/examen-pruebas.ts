import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  input,
  output,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';

import type {
  DatosBasicosConsulta,
  EstadoEvaluacionPrueba,
  EstadoVariableAmpliada,
  EvidenciaAmpliadaValor,
} from '../../../../core/models/diagnostico';
import {
  CRITERIOS_WELLS_DEFINICION,
  DefinicionVariableAmpliada,
  GRUPOS_EXAMEN_PRUEBAS,
  GrupoExamenPruebas,
  MODELOS_EXPERIMENTALES_CATALOGO,
  RegistroVariablesAmpliadas,
  RespuestaCriterioWells,
  UnidadDimeroD,
  calcularWellsGuiado,
  categorizarCapacidadVital,
  categorizarDimeroD,
  crearEstadoInicialVariablesAmpliadas,
  etiquetasModelosAsociados,
  obtenerVariablesPorPestana,
  variableFueTocadaClinicamente,
} from '../../../../core/utils/variables-ampliadas';

export const CLAVES_EXAMEN_PRUEBAS = obtenerVariablesPorPestana('examenPruebas').map(
  (v) => v.clave,
);

@Component({
  selector: 'app-examen-pruebas',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './examen-pruebas.html',
  styleUrls: ['../tab-comun.css', './examen-pruebas.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExamenPruebas {
  readonly variablesAmpliadas = input<RegistroVariablesAmpliadas>(
    crearEstadoInicialVariablesAmpliadas(),
  );
  readonly datosBasicos = input<DatosBasicosConsulta | null>(null);

  readonly variablesChange = output<RegistroVariablesAmpliadas>();
  readonly guardarSeccionClick = output<void>();

  readonly busqueda = signal('');
  readonly grupoFiltro = signal<'todos' | GrupoExamenPruebas>('todos');
  readonly condicionFiltro = signal<string>('todas');

  readonly gruposMeta = GRUPOS_EXAMEN_PRUEBAS;
  readonly modelosCatalogo = MODELOS_EXPERIMENTALES_CATALOGO;
  readonly criteriosWells = CRITERIOS_WELLS_DEFINICION;

  readonly gruposAbiertos = signal<Record<GrupoExamenPruebas, boolean>>({
    examen_respiratorio: true,
    imagenes: false,
    laboratorio_microbiologia: false,
    funcion_criterios: false,
  });

  readonly wellsGuiadoAbierto = signal(false);

  private readonly todasVariablesExamen = obtenerVariablesPorPestana('examenPruebas');
  private estadoLocalPendiente: RegistroVariablesAmpliadas | null = null;

  constructor() {
    effect(() => {
      this.variablesAmpliadas();
      this.estadoLocalPendiente = null;
    });
  }

  private obtenerMapaVigente(): RegistroVariablesAmpliadas {
    return this.estadoLocalPendiente ?? this.variablesAmpliadas();
  }

  private clonarEstadoActual(): RegistroVariablesAmpliadas {
    return { ...this.obtenerMapaVigente() };
  }

  private emitirEstado(nuevo: RegistroVariablesAmpliadas): void {
    this.estadoLocalPendiente = nuevo;
    this.variablesChange.emit(nuevo);
  }

  readonly contadoresExamen = computed(() => {
    const reg = this.variablesAmpliadas();
    let evaluados = 0;
    let pendientes = 0;
    for (const def of this.todasVariablesExamen) {
      const item = reg[def.clave];
      if (!item) {
        continue;
      }
      if (item.estado === 'pendiente') {
        pendientes += 1;
      } else if (variableFueTocadaClinicamente(item)) {
        evaluados += 1;
      }
    }
    return {
      evaluados,
      pendientes,
      total: this.todasVariablesExamen.length,
    };
  });

  readonly gruposVisibles = computed(() => {
    const texto = this.busqueda().trim().toLowerCase();
    const gFiltro = this.grupoFiltro();
    const cond = this.condicionFiltro();
    const reg = this.variablesAmpliadas();

    return this.gruposMeta
      .filter((gm) => gFiltro === 'todos' || gm.id === gFiltro)
      .map((gm) => {
        const delGrupo = this.todasVariablesExamen.filter(
          (v) => v.grupoExamen === gm.id,
        );

        const filtradas = delGrupo.filter((v) => {
          if (texto) {
            const modelosTxt = this.etiquetaModelos(v.modelosAsociados).toLowerCase();
            const coincideTexto =
              v.nombreLegible.toLowerCase().includes(texto)
              || v.clave.toLowerCase().includes(texto)
              || modelosTxt.includes(texto);
            if (!coincideTexto) {
              return false;
            }
          }

          if (cond !== 'todas') {
            // Prioriza las variables de la condición sin ocultar las compartidas
            return v.modelosAsociados.includes(cond) || v.compartida;
          }
          return true;
        });

        const ordenadas = [...filtradas].sort((a, b) => {
          if (cond !== 'todas') {
            const aPrio = a.modelosAsociados.includes(cond) ? 1 : 0;
            const bPrio = b.modelosAsociados.includes(cond) ? 1 : 0;
            if (bPrio !== aPrio) {
              return bPrio - aPrio;
            }
          } else {
            const aComp = a.compartida ? 1 : 0;
            const bComp = b.compartida ? 1 : 0;
            if (bComp !== aComp) {
              return bComp - aComp;
            }
          }
          return 0;
        });

        const evaluadasGrupo = delGrupo.filter((v) =>
          variableFueTocadaClinicamente(reg[v.clave]),
        ).length;

        return {
          ...gm,
          variables: ordenadas,
          totalGrupo: delGrupo.length,
          evaluadasGrupo,
        };
      })
      .filter((g) => g.variables.length > 0);
  });

  grupoEstaAbierto(id: GrupoExamenPruebas): boolean {
    if (
      this.busqueda().trim().length > 0
      || this.grupoFiltro() !== 'todos'
      || this.condicionFiltro() !== 'todas'
    ) {
      return true;
    }
    return this.gruposAbiertos()[id];
  }

  alternarGrupo(id: GrupoExamenPruebas): void {
    this.gruposAbiertos.update((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  }

  esPrioritariaCondicion(variable: DefinicionVariableAmpliada): boolean {
    const cond = this.condicionFiltro();
    return cond !== 'todas' && variable.modelosAsociados.includes(cond);
  }

  etiquetaModelos(modelos: readonly string[]): string {
    return etiquetasModelosAsociados(modelos);
  }

  entradaActual(clave: string): EvidenciaAmpliadaValor {
    return this.obtenerMapaVigente()[clave] ?? { estado: 'no_evaluado', valor: null };
  }

  // =========================================================================
  // 1. Hallazgos binarios (chips explícitos)
  // =========================================================================
  estadoBinario(clave: string): EstadoVariableAmpliada {
    return this.entradaActual(clave).estado;
  }

  cambiarBinario(clave: string, nuevoEstado: EstadoVariableAmpliada): void {
    const actual = this.clonarEstadoActual();
    actual[clave] = {
      estado: nuevoEstado,
      valor: nuevoEstado === 'valor_registrado' ? 'SI' : null,
    };
    this.emitirEstado(actual);
  }

  // =========================================================================
  // 2. Hallazgos / criterios categóricos directos
  // =========================================================================
  seleccionCategorica(variable: DefinicionVariableAmpliada): string {
    const item = this.entradaActual(variable.clave);
    if (item.estado === 'no_evaluado') {
      return 'no_evaluado';
    }
    if (item.estado === 'no_disponible') {
      return 'no_disponible';
    }
    if (item.estado === 'no_presente') {
      return 'no_presente';
    }
    return item.valor ?? 'no_evaluado';
  }

  cambiarCategorica(variable: DefinicionVariableAmpliada, opcion: string): void {
    const actual = this.clonarEstadoActual();
    if (opcion === 'no_evaluado') {
      actual[variable.clave] = { estado: 'no_evaluado', valor: null };
    } else if (opcion === 'no_disponible') {
      actual[variable.clave] = { estado: 'no_disponible', valor: null };
    } else if (
      opcion === 'no_presente'
      || opcion === 'NO'
      || opcion === 'NINGUNO'
      || opcion === 'NINGUNA_IDENTIFICADA'
    ) {
      if (variable.permiteNoPresente && opcion === 'no_presente') {
        actual[variable.clave] = { estado: 'no_presente', valor: null };
      } else {
        actual[variable.clave] = { estado: 'valor_registrado', valor: opcion };
      }
    } else {
      actual[variable.clave] = { estado: 'valor_registrado', valor: opcion };
    }
    this.emitirEstado(actual);
  }

  // =========================================================================
  // 3. Pruebas estructuradas (Estado de evaluación + Resultado estructurado)
  // =========================================================================
  estadoEvaluacionPrueba(clave: string): EstadoEvaluacionPrueba {
    const item = this.entradaActual(clave);
    if (item.detalle?.estadoEvaluacion) {
      return item.detalle.estadoEvaluacion;
    }
    if (item.estado === 'pendiente') {
      return 'solicitado';
    }
    if (item.estado === 'valor_registrado' || item.estado === 'no_presente') {
      return 'resultado_disponible';
    }
    if (item.estado === 'no_disponible') {
      return item.detalle?.resultadoClinico ? 'resultado_disponible' : 'no_disponible';
    }
    return 'no_evaluado';
  }

  cambiarEstadoEvaluacionPrueba(
    variable: DefinicionVariableAmpliada,
    nuevoEstadoEval: EstadoEvaluacionPrueba,
  ): void {
    const actual = this.clonarEstadoActual();

    if (nuevoEstadoEval === 'no_evaluado') {
      actual[variable.clave] = {
        estado: 'no_evaluado',
        valor: null,
        detalle: { estadoEvaluacion: 'no_evaluado' },
      };
    } else if (nuevoEstadoEval === 'solicitado') {
      // Estado explícito pendiente: NUNCA se convierte en negativo
      actual[variable.clave] = {
        estado: 'pendiente',
        valor: null,
        detalle: {
          estadoEvaluacion: 'solicitado',
          resultadoClinico: 'PENDIENTE',
        },
      };
    } else if (nuevoEstadoEval === 'no_disponible') {
      actual[variable.clave] = {
        estado: 'no_disponible',
        valor: null,
        detalle: { estadoEvaluacion: 'no_disponible' },
      };
    } else {
      const primeraOpcion = variable.opcionesResultadoPrueba?.[0];
      if (primeraOpcion) {
        actual[variable.clave] = {
          estado: primeraOpcion.estadoModelo,
          valor: primeraOpcion.valorModelo,
          detalle: {
            estadoEvaluacion: 'resultado_disponible',
            resultadoClinico: primeraOpcion.codigo,
          },
        };
      } else {
        const opDef = variable.opciones[0]?.valor ?? null;
        actual[variable.clave] = {
          estado: opDef ? 'valor_registrado' : 'no_evaluado',
          valor: opDef,
          detalle: { estadoEvaluacion: 'resultado_disponible' },
        };
      }
    }

    this.emitirEstado(actual);
  }

  codigoResultadoPrueba(variable: DefinicionVariableAmpliada): string {
    const item = this.entradaActual(variable.clave);
    if (item.detalle?.resultadoClinico && item.detalle.resultadoClinico !== 'PENDIENTE') {
      return item.detalle.resultadoClinico;
    }
    if (item.estado === 'no_presente') {
      return 'NO';
    }
    if (item.valor) {
      return item.valor;
    }
    return variable.opcionesResultadoPrueba?.[0]?.codigo ?? '';
  }

  cambiarResultadoPruebaEstructurada(
    variable: DefinicionVariableAmpliada,
    codigoSeleccionado: string,
  ): void {
    const opcion = variable.opcionesResultadoPrueba?.find(
      (o) => o.codigo === codigoSeleccionado,
    );
    if (!opcion) {
      return;
    }
    const actual = this.clonarEstadoActual();
    actual[variable.clave] = {
      estado: opcion.estadoModelo,
      valor: opcion.valorModelo,
      detalle: {
        estadoEvaluacion: 'resultado_disponible',
        resultadoClinico: opcion.codigo,
      },
    };
    this.emitirEstado(actual);
  }

  // =========================================================================
  // 4. Dímero D (estado + valor numérico + unidad + categoría del modelo)
  // =========================================================================
  unidadDimeroD(): UnidadDimeroD {
    const u = this.entradaActual('dimero_d_cat').detalle?.unidad;
    if (u === 'mg_l_feu' || u === 'ng_ml_ddu' || u === 'ng_ml_feu') {
      return u;
    }
    return 'ng_ml_feu';
  }

  valorNumericoDimeroTexto(): string {
    const num = this.entradaActual('dimero_d_cat').detalle?.valorNumerico;
    return typeof num === 'number' && Number.isFinite(num) ? String(num) : '';
  }

  categoriaDimeroD(): string {
    return this.entradaActual('dimero_d_cat').valor || 'NORMAL';
  }

  cambiarEstadoDimeroD(estadoEval: EstadoEvaluacionPrueba): void {
    const actual = this.clonarEstadoActual();
    if (estadoEval === 'no_evaluado') {
      actual['dimero_d_cat'] = {
        estado: 'no_evaluado',
        valor: null,
        detalle: { estadoEvaluacion: 'no_evaluado' },
      };
    } else if (estadoEval === 'solicitado') {
      actual['dimero_d_cat'] = {
        estado: 'pendiente',
        valor: null,
        detalle: { estadoEvaluacion: 'solicitado', resultadoClinico: 'PENDIENTE' },
      };
    } else if (estadoEval === 'no_disponible') {
      actual['dimero_d_cat'] = {
        estado: 'no_disponible',
        valor: null,
        detalle: { estadoEvaluacion: 'no_disponible' },
      };
    } else {
      const unidad = this.unidadDimeroD();
      const prevNum = actual['dimero_d_cat']?.detalle?.valorNumerico ?? null;
      const cat =
        prevNum !== null
          ? categorizarDimeroD(prevNum, unidad)
          : (actual['dimero_d_cat']?.valor as 'NORMAL' | 'ELEVADO') || 'NORMAL';
      actual['dimero_d_cat'] = {
        estado: 'valor_registrado',
        valor: cat,
        detalle: {
          estadoEvaluacion: 'resultado_disponible',
          valorNumerico: prevNum,
          unidad,
          resultadoClinico: cat,
        },
      };
    }
    this.emitirEstado(actual);
  }

  actualizarDimeroD(
    textoNumero: string,
    unidad: UnidadDimeroD,
    categoriaManual?: string,
  ): void {
    const actual = this.clonarEstadoActual();
    const limpio = textoNumero.trim();
    const num = limpio !== '' ? Number(limpio) : null;
    const numeroValido = num !== null && Number.isFinite(num) && num >= 0 ? num : null;

    let categoria: 'NORMAL' | 'ELEVADO' = 'NORMAL';
    if (categoriaManual === 'ELEVADO' || categoriaManual === 'NORMAL') {
      categoria = categoriaManual;
    } else if (numeroValido !== null) {
      categoria = categorizarDimeroD(numeroValido, unidad);
    } else if (actual['dimero_d_cat']?.valor === 'ELEVADO') {
      categoria = 'ELEVADO';
    }

    actual['dimero_d_cat'] = {
      estado: 'valor_registrado',
      valor: categoria,
      detalle: {
        estadoEvaluacion: 'resultado_disponible',
        valorNumerico: numeroValido,
        unidad,
        resultadoClinico: categoria,
      },
    };
    this.emitirEstado(actual);
  }

  // =========================================================================
  // 5. Capacidad vital forzada (CVF %)
  // =========================================================================
  valorNumericoCvfTexto(): string {
    const num = this.entradaActual('capacidad_vital_cat').detalle?.valorNumerico;
    return typeof num === 'number' && Number.isFinite(num) ? String(num) : '';
  }

  categoriaCvf(): string {
    return this.entradaActual('capacidad_vital_cat').valor || '>=80';
  }

  cambiarEstadoCvf(estadoEval: EstadoEvaluacionPrueba): void {
    const actual = this.clonarEstadoActual();
    if (estadoEval === 'no_evaluado') {
      actual['capacidad_vital_cat'] = {
        estado: 'no_evaluado',
        valor: null,
        detalle: { estadoEvaluacion: 'no_evaluado' },
      };
    } else if (estadoEval === 'solicitado') {
      actual['capacidad_vital_cat'] = {
        estado: 'pendiente',
        valor: null,
        detalle: { estadoEvaluacion: 'solicitado', resultadoClinico: 'PENDIENTE' },
      };
    } else if (estadoEval === 'no_disponible') {
      actual['capacidad_vital_cat'] = {
        estado: 'no_disponible',
        valor: null,
        detalle: { estadoEvaluacion: 'no_disponible' },
      };
    } else {
      const prevNum = actual['capacidad_vital_cat']?.detalle?.valorNumerico ?? null;
      const cat =
        prevNum !== null
          ? categorizarCapacidadVital(prevNum)
          : actual['capacidad_vital_cat']?.valor || '>=80';
      actual['capacidad_vital_cat'] = {
        estado: 'valor_registrado',
        valor: cat,
        detalle: {
          estadoEvaluacion: 'resultado_disponible',
          valorNumerico: prevNum,
          unidad: '%',
        },
      };
    }
    this.emitirEstado(actual);
  }

  actualizarCvfNumero(texto: string): void {
    const limpio = texto.trim();
    const actual = this.clonarEstadoActual();
    if (limpio === '') {
      actual['capacidad_vital_cat'] = {
        estado: 'valor_registrado',
        valor: actual['capacidad_vital_cat']?.valor || '>=80',
        detalle: {
          estadoEvaluacion: 'resultado_disponible',
          valorNumerico: null,
          unidad: '%',
        },
      };
      this.emitirEstado(actual);
      return;
    }
    const num = Number(limpio);
    if (!Number.isFinite(num) || num < 5 || num > 160) {
      return;
    }
    actual['capacidad_vital_cat'] = {
      estado: 'valor_registrado',
      valor: categorizarCapacidadVital(num),
      detalle: {
        estadoEvaluacion: 'resultado_disponible',
        valorNumerico: num,
        unidad: '%',
      },
    };
    this.emitirEstado(actual);
  }

  actualizarCvfCategoriaManual(cat: string): void {
    const actual = this.clonarEstadoActual();
    actual['capacidad_vital_cat'] = {
      estado: 'valor_registrado',
      valor: cat,
      detalle: {
        ...actual['capacidad_vital_cat']?.detalle,
        estadoEvaluacion: 'resultado_disponible',
      },
    };
    this.emitirEstado(actual);
  }

  // =========================================================================
  // 6. Puntuación clínica de Wells (cálculo guiado sin asumir faltantes = NO)
  // =========================================================================
  respuestasWellsActuales(): Record<string, RespuestaCriterioWells> {
    const guardados = this.entradaActual('wells_cat').detalle?.criteriosWells;
    const base: Record<string, RespuestaCriterioWells> = {};
    for (const c of this.criteriosWells) {
      base[c.id] = guardados?.[c.id] ?? 'SIN_DATO';
    }
    return base;
  }

  resumenWellsGuiado = computed(() =>
    calcularWellsGuiado(this.respuestasWellsActuales()),
  );

  puntajeWellsGuardado(): number | null {
    const n = this.entradaActual('wells_cat').detalle?.valorNumerico;
    return typeof n === 'number' && Number.isFinite(n) ? n : null;
  }

  cambiarEstadoWells(estadoEval: EstadoEvaluacionPrueba): void {
    const actual = this.clonarEstadoActual();
    if (estadoEval === 'no_evaluado') {
      actual['wells_cat'] = {
        estado: 'no_evaluado',
        valor: null,
        detalle: { estadoEvaluacion: 'no_evaluado' },
      };
    } else if (estadoEval === 'no_disponible') {
      actual['wells_cat'] = {
        estado: 'no_disponible',
        valor: null,
        detalle: { estadoEvaluacion: 'no_disponible' },
      };
    } else {
      const prevCat = actual['wells_cat']?.valor || 'BAJA';
      actual['wells_cat'] = {
        estado: 'valor_registrado',
        valor: prevCat,
        detalle: {
          ...actual['wells_cat']?.detalle,
          estadoEvaluacion: 'resultado_disponible',
        },
      };
    }
    this.emitirEstado(actual);
  }

  cambiarCategoriaWellsDirecta(categoria: string): void {
    const actual = this.clonarEstadoActual();
    actual['wells_cat'] = {
      estado: 'valor_registrado',
      valor: categoria,
      detalle: {
        ...actual['wells_cat']?.detalle,
        estadoEvaluacion: 'resultado_disponible',
        modoCalculo: 'manual',
      },
    };
    this.emitirEstado(actual);
  }

  prellenarWellsDesdeConsulta(): void {
    const reg = this.obtenerMapaVigente();
    const db = this.datosBasicos();
    const previos = this.respuestasWellsActuales();

    const leerBin = (clave: string): RespuestaCriterioWells => {
      const it = reg[clave];
      if (!it || it.estado === 'no_evaluado' || it.estado === 'no_disponible' || it.estado === 'pendiente') {
        return 'SIN_DATO';
      }
      if (it.estado === 'no_presente' || it.valor === 'NO') {
        return 'NO';
      }
      return 'SI';
    };

    const inmov = leerBin('inmovilizacion_cat');
    const cirug = leerBin('cirugia_reciente_cat');
    let inmovCirug: RespuestaCriterioWells = 'SIN_DATO';
    if (inmov === 'SI' || cirug === 'SI') {
      inmovCirug = 'SI';
    } else if (inmov === 'NO' && cirug === 'NO') {
      inmovCirug = 'NO';
    }

    let fcResp: RespuestaCriterioWells = 'SIN_DATO';
    if (typeof db?.frecuencia_cardiaca === 'number' && Number.isFinite(db.frecuencia_cardiaca)) {
      fcResp = db.frecuencia_cardiaca > 100 ? 'SI' : 'NO';
    }

    const siguientes: Record<string, RespuestaCriterioWells> = {
      signos_tvp: leerBin('signos_tvp_cat'),
      alternativo_menos_probable: previos['alternativo_menos_probable'] ?? 'SIN_DATO',
      fc_mayor_100: fcResp,
      inmovilizacion_cirugia: inmovCirug,
      antecedente_tev: leerBin('antecedente_tromboembolico_cat'),
      hemoptisis: leerBin('hemoptisis_cat'),
      cancer_activo: leerBin('cancer_activo_cat'),
    };

    this.aplicarRespuestasWells(siguientes);
    this.wellsGuiadoAbierto.set(true);
  }

  responderCriterioWells(id: string, respuesta: RespuestaCriterioWells): void {
    const siguientes = {
      ...this.respuestasWellsActuales(),
      [id]: respuesta,
    };
    this.aplicarRespuestasWells(siguientes);
  }

  private aplicarRespuestasWells(criterios: Record<string, RespuestaCriterioWells>): void {
    const calc = calcularWellsGuiado(criterios);
    const actual = this.clonarEstadoActual();

    // Regla obligatoria: si faltan criterios ('SIN_DATO'), NO se asumen como negativos
    if (!calc.completo || !calc.categoria) {
      actual['wells_cat'] = {
        estado: 'no_evaluado',
        valor: null,
        detalle: {
          estadoEvaluacion: 'no_evaluado',
          modoCalculo: 'guiado',
          valorNumerico: null,
          criteriosWells: criterios,
        },
      };
    } else {
      actual['wells_cat'] = {
        estado: 'valor_registrado',
        valor: calc.categoria,
        detalle: {
          estadoEvaluacion: 'resultado_disponible',
          modoCalculo: 'guiado',
          valorNumerico: calc.puntaje,
          unidad: 'puntos',
          criteriosWells: criterios,
        },
      };
    }

    this.emitirEstado(actual);
  }
}
