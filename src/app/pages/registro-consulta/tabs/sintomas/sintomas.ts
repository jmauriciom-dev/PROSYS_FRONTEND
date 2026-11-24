import { CommonModule } from '@angular/common';
import { Component, computed, effect, input, output } from '@angular/core';
import {
  FormArray,
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';

import type {
  EstadoVariableAmpliada,
  EvidenciaAmpliadaValor,
} from '../../../../core/models/diagnostico';
import {
  RegistroVariablesAmpliadas,
  crearEstadoInicialVariablesAmpliadas,
  etiquetasModelosAsociados,
} from '../../../../core/utils/variables-ampliadas';

export const CLAVES_SINTOMAS_AMPLIADOS = [
  'tos_cat',
  'tipo_tos_cat',
  'tos_seca_cat',
  'tos_persistente_cat',
  'tos_mayor_2_semanas_cat',
  'tos_cronica_cat',
  'esputo_cat',
  'esputo_purulento_cat',
  'disnea_cat',
  'disnea_subita_cat',
  'disnea_cronica_cat',
  'dolor_toracico_cat',
  'dolor_pleuritico_cat',
  'fiebre_cat',
  'sibilancias_cat',
  'odinofagia_cat',
  'disfonia_cat',
  'hemoptisis_cat',
  'fatiga_cat',
  'mialgias_cat',
  'cefalea_cat',
  'perdida_olfato_gusto_cat',
  'perdida_peso_cat',
  'sudoracion_nocturna_cat',
  'inicio_subito_cat',
  'duracion_sintomas_cat',
] as const;

// Catálogo persistible de síntomas (conserva IDs originales 1..16 + 4 síntomas ampliados)
export const CATALOGO_SINTOMAS = [
  { id: 1, nombre: 'Tos seca', categoria: 'Respiratorio' },
  { id: 2, nombre: 'Tos con flema (productiva)', categoria: 'Respiratorio' },
  { id: 3, nombre: 'Disnea (dificultad para respirar)', categoria: 'Respiratorio' },
  { id: 4, nombre: 'Sibilancias (silbido al respirar)', categoria: 'Respiratorio' },
  { id: 5, nombre: 'Dolor torácico al respirar/toser', categoria: 'Respiratorio' },
  { id: 6, nombre: 'Congestión / goteo nasal', categoria: 'Respiratorio' },
  { id: 7, nombre: 'Odinofagia (dolor de garganta)', categoria: 'Respiratorio' },
  { id: 8, nombre: 'Disfonía / ronquera', categoria: 'Respiratorio' },
  { id: 9, nombre: 'Estornudos frecuentes', categoria: 'Respiratorio' },
  { id: 10, nombre: 'Respiración rápida (taquipnea)', categoria: 'Respiratorio' },
  { id: 11, nombre: 'Fiebre', categoria: 'Sistemico' },
  { id: 12, nombre: 'Escalofríos', categoria: 'Sistemico' },
  { id: 13, nombre: 'Fatiga o malestar general', categoria: 'Sistemico' },
  { id: 14, nombre: 'Mialgias (dolor muscular)', categoria: 'Sistemico' },
  { id: 15, nombre: 'Cefalea (dolor de cabeza)', categoria: 'Sistemico' },
  { id: 16, nombre: 'Pérdida de apetito', categoria: 'Sistemico' },
  { id: 17, nombre: 'Hemoptisis', categoria: 'Respiratorio' },
  { id: 18, nombre: 'Pérdida de olfato o gusto', categoria: 'Respiratorio' },
  { id: 19, nombre: 'Pérdida de peso no intencionada', categoria: 'Sistemico' },
  { id: 20, nombre: 'Sudoración nocturna', categoria: 'Sistemico' },
];

export interface TarjetaSintomaVista {
  uid: string;
  titulo: string;
  categoria: 'Respiratorio' | 'Sistemico';
  tipo: 'tos_unificada' | 'disnea_unificada' | 'dolor_toracico_unificado' | 'modelo_binario' | 'clasico';
  idFormPrimario: number;
  clavePrincipal?: (typeof CLAVES_SINTOMAS_AMPLIADOS)[number];
  modelos?: readonly string[];
  terminosBusqueda: string;
}

export const TARJETAS_SINTOMAS_VISTA: readonly TarjetaSintomaVista[] = [
  {
    uid: 'tos',
    titulo: 'Tos',
    categoria: 'Respiratorio',
    tipo: 'tos_unificada',
    idFormPrimario: 1,
    clavePrincipal: 'tos_cat',
    modelos: [
      'bronquitis_aguda',
      'laringitis_aguda',
      'covid_19',
      'influenza',
      'cancer_pulmon',
      'fibrosis_pulmonar',
      'bronquiectasias',
      'tuberculosis_pulmonar',
      'derrame_pleural',
    ],
    terminosBusqueda:
      'tos seca productiva persistente mayor de dos semanas 2 semanas cronica esputo flema purulento expectoracion',
  },
  {
    uid: 'disnea',
    titulo: 'Disnea (dificultad para respirar)',
    categoria: 'Respiratorio',
    tipo: 'disnea_unificada',
    idFormPrimario: 3,
    clavePrincipal: 'disnea_cat',
    modelos: [
      'covid_19',
      'cancer_pulmon',
      'fibrosis_pulmonar',
      'bronquiectasias',
      'derrame_pleural',
      'embolia_pulmonar',
    ],
    terminosBusqueda: 'disnea dificultad respirar falta aire subita cronica progresiva',
  },
  {
    uid: 'dolor_toracico',
    titulo: 'Dolor torácico',
    categoria: 'Respiratorio',
    tipo: 'dolor_toracico_unificado',
    idFormPrimario: 5,
    clavePrincipal: 'dolor_toracico_cat',
    modelos: ['bronquitis_aguda', 'cancer_pulmon', 'derrame_pleural', 'embolia_pulmonar'],
    terminosBusqueda: 'dolor toracico pecho pleuritico puntada costado inspirar',
  },
  {
    uid: 'hemoptisis',
    titulo: 'Hemoptisis',
    categoria: 'Respiratorio',
    tipo: 'modelo_binario',
    idFormPrimario: 17,
    clavePrincipal: 'hemoptisis_cat',
    modelos: ['cancer_pulmon', 'bronquiectasias', 'tuberculosis_pulmonar', 'embolia_pulmonar'],
    terminosBusqueda: 'hemoptisis sangre esputo hemoptoico',
  },
  {
    uid: 'sibilancias',
    titulo: 'Sibilancias (silbido al respirar)',
    categoria: 'Respiratorio',
    tipo: 'modelo_binario',
    idFormPrimario: 4,
    clavePrincipal: 'sibilancias_cat',
    modelos: ['bronquitis_aguda'],
    terminosBusqueda: 'sibilancias silbido pecho broncoespasmo',
  },
  {
    uid: 'odinofagia',
    titulo: 'Odinofagia (dolor de garganta)',
    categoria: 'Respiratorio',
    tipo: 'modelo_binario',
    idFormPrimario: 7,
    clavePrincipal: 'odinofagia_cat',
    modelos: ['laringitis_aguda', 'influenza'],
    terminosBusqueda: 'odinofagia dolor garganta tragar faringitis',
  },
  {
    uid: 'disfonia',
    titulo: 'Disfonía / ronquera',
    categoria: 'Respiratorio',
    tipo: 'modelo_binario',
    idFormPrimario: 8,
    clavePrincipal: 'disfonia_cat',
    modelos: ['laringitis_aguda'],
    terminosBusqueda: 'disfonia ronquera afonia voz laringitis',
  },
  {
    uid: 'perdida_olfato_gusto',
    titulo: 'Pérdida de olfato o gusto',
    categoria: 'Respiratorio',
    tipo: 'modelo_binario',
    idFormPrimario: 18,
    clavePrincipal: 'perdida_olfato_gusto_cat',
    modelos: ['covid_19'],
    terminosBusqueda: 'perdida olfato gusto anosmia disgeusia covid',
  },
  {
    uid: 'fiebre',
    titulo: 'Fiebre',
    categoria: 'Sistemico',
    tipo: 'modelo_binario',
    idFormPrimario: 11,
    clavePrincipal: 'fiebre_cat',
    modelos: [
      'bronquitis_aguda',
      'laringitis_aguda',
      'covid_19',
      'influenza',
      'tuberculosis_pulmonar',
    ],
    terminosBusqueda: 'fiebre alza termica febril',
  },
  {
    uid: 'fatiga',
    titulo: 'Fatiga o malestar general',
    categoria: 'Sistemico',
    tipo: 'modelo_binario',
    idFormPrimario: 13,
    clavePrincipal: 'fatiga_cat',
    modelos: ['covid_19', 'influenza'],
    terminosBusqueda: 'fatiga malestar general astenia cansancio decaimiento',
  },
  {
    uid: 'mialgias',
    titulo: 'Mialgias (dolor muscular)',
    categoria: 'Sistemico',
    tipo: 'modelo_binario',
    idFormPrimario: 14,
    clavePrincipal: 'mialgias_cat',
    modelos: ['covid_19', 'influenza'],
    terminosBusqueda: 'mialgias dolor muscular cuerpo cortado',
  },
  {
    uid: 'cefalea',
    titulo: 'Cefalea (dolor de cabeza)',
    categoria: 'Sistemico',
    tipo: 'modelo_binario',
    idFormPrimario: 15,
    clavePrincipal: 'cefalea_cat',
    modelos: ['influenza'],
    terminosBusqueda: 'cefalea dolor cabeza',
  },
  {
    uid: 'perdida_peso',
    titulo: 'Pérdida de peso no intencionada',
    categoria: 'Sistemico',
    tipo: 'modelo_binario',
    idFormPrimario: 19,
    clavePrincipal: 'perdida_peso_cat',
    modelos: ['cancer_pulmon', 'tuberculosis_pulmonar'],
    terminosBusqueda: 'perdida peso adelgazamiento baja ponderal',
  },
  {
    uid: 'sudoracion_nocturna',
    titulo: 'Sudoración nocturna',
    categoria: 'Sistemico',
    tipo: 'modelo_binario',
    idFormPrimario: 20,
    clavePrincipal: 'sudoracion_nocturna_cat',
    modelos: ['tuberculosis_pulmonar'],
    terminosBusqueda: 'sudoracion nocturna diaforesis tuberculosis',
  },
  {
    uid: 'congestion',
    titulo: 'Congestión / goteo nasal',
    categoria: 'Respiratorio',
    tipo: 'clasico',
    idFormPrimario: 6,
    terminosBusqueda: 'congestion goteo nasal rinorrea',
  },
  {
    uid: 'estornudos',
    titulo: 'Estornudos frecuentes',
    categoria: 'Respiratorio',
    tipo: 'clasico',
    idFormPrimario: 9,
    terminosBusqueda: 'estornudos frecuentes',
  },
  {
    uid: 'taquipnea',
    titulo: 'Respiración rápida (taquipnea)',
    categoria: 'Respiratorio',
    tipo: 'clasico',
    idFormPrimario: 10,
    terminosBusqueda: 'respiracion rapida taquipnea',
  },
  {
    uid: 'escalofrios',
    titulo: 'Escalofríos',
    categoria: 'Sistemico',
    tipo: 'clasico',
    idFormPrimario: 12,
    terminosBusqueda: 'escalofrios temblor',
  },
  {
    uid: 'apetito',
    titulo: 'Pérdida de apetito',
    categoria: 'Sistemico',
    tipo: 'clasico',
    idFormPrimario: 16,
    terminosBusqueda: 'perdida apetito hiporexia anorexia',
  },
];

export function crearFormSintomas(fb: FormBuilder) {
  return fb.group({
    sintomas: fb.array(
      CATALOGO_SINTOMAS.map((s) =>
        fb.group({
          id: [s.id],
          nombre: [s.nombre],
          categoria: [s.categoria],
          presente: fb.control<boolean | null>(null),
          intensidad: ['Leve'],
          duracionDias: fb.control<number | null>(null),
        }),
      ),
    ),
  });
}

@Component({
  selector: 'app-sintomas',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './sintomas.html',
  styleUrls: ['../tab-comun.css', './sintomas.css'],
})
export class Sintomas {
  form = input.required<FormGroup>();
  variablesAmpliadas = input<RegistroVariablesAmpliadas>(
    crearEstadoInicialVariablesAmpliadas(),
  );

  variablesChange = output<RegistroVariablesAmpliadas>();

  busqueda = '';
  categoriaActiva = 'Todos';

  protected readonly tarjetas = TARJETAS_SINTOMAS_VISTA;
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

  get sintomasArray(): FormArray {
    return this.form().get('sintomas') as FormArray;
  }

  protected readonly mapaIndicePorId = computed(() => {
    const mapa = new Map<number, number>();
    this.sintomasArray.controls.forEach((ctrl, idx) => {
      const id = ctrl.get('id')?.value as number;
      mapa.set(id, idx);
    });
    return mapa;
  });

  get tarjetasFiltradas(): TarjetaSintomaVista[] {
    const texto = this.busqueda.trim().toLowerCase();
    return this.tarjetas.filter((t) => {
      const coincideCat =
        this.categoriaActiva === 'Todos' || t.categoria === this.categoriaActiva;
      if (!coincideCat) {
        return false;
      }
      if (!texto) {
        return true;
      }
      return (
        t.titulo.toLowerCase().includes(texto) || t.terminosBusqueda.includes(texto)
      );
    });
  }

  marcarSintoma(index: number, valor: boolean | null): void {
    const grupo = this.sintomasArray.at(index) as FormGroup | undefined;
    grupo?.get('presente')?.setValue(valor);
  }

  cambiarCategoria(categoria: string): void {
    this.categoriaActiva = categoria;
  }

  etiquetaModelos(modelos?: readonly string[]): string {
    return modelos ? etiquetasModelosAsociados(modelos) : '';
  }

  grupoPorId(idSintoma: number): FormGroup | null {
    const idx = this.mapaIndicePorId().get(idSintoma);
    if (idx === undefined) {
      return null;
    }
    return this.sintomasArray.at(idx) as FormGroup;
  }

  estadoVariable(clave: string): EstadoVariableAmpliada {
    return this.variablesAmpliadas()[clave]?.estado ?? 'no_evaluado';
  }

  valorVariable(clave: string): string {
    return this.variablesAmpliadas()[clave]?.valor ?? '';
  }

  tarjetaActiva(tarjeta: TarjetaSintomaVista): boolean {
    if (tarjeta.tipo === 'clasico') {
      return this.grupoPorId(tarjeta.idFormPrimario)?.get('presente')?.value === true;
    }
    if (tarjeta.tipo === 'tos_unificada') {
      const est = this.estadoVariable('tos_cat');
      if (est === 'valor_registrado') {
        return true;
      }
      if (est === 'no_evaluado') {
        return (
          this.grupoPorId(1)?.get('presente')?.value === true
          || this.grupoPorId(2)?.get('presente')?.value === true
        );
      }
      return false;
    }
    if (tarjeta.clavePrincipal) {
      const est = this.estadoVariable(tarjeta.clavePrincipal);
      if (est === 'valor_registrado') {
        return true;
      }
      if (est === 'no_evaluado') {
        return this.grupoPorId(tarjeta.idFormPrimario)?.get('presente')?.value === true;
      }
    }
    return false;
  }

  estadoTarjeta(tarjeta: TarjetaSintomaVista): EstadoVariableAmpliada {
    if (!tarjeta.clavePrincipal) {
      const valorPresente = this.grupoPorId(tarjeta.idFormPrimario)?.get('presente')?.value;
      if (valorPresente === true) {
        return 'valor_registrado';
      }
      if (valorPresente === false) {
        return 'no_presente';
      }
      return 'no_evaluado';
    }

    const est = this.estadoVariable(tarjeta.clavePrincipal);
    if (est !== 'no_evaluado') {
      return est;
    }

    if (tarjeta.tipo === 'tos_unificada') {
      const p1 = this.grupoPorId(1)?.get('presente')?.value;
      const p2 = this.grupoPorId(2)?.get('presente')?.value;
      if (p1 === true || p2 === true) {
        return 'valor_registrado';
      }
      if (p1 === false && p2 === false) {
        return 'no_presente';
      }
      return 'no_evaluado';
    }

    const valorPresente = this.grupoPorId(tarjeta.idFormPrimario)?.get('presente')?.value;
    if (valorPresente === true) {
      return 'valor_registrado';
    }
    if (valorPresente === false) {
      return 'no_presente';
    }
    return 'no_evaluado';
  }

  alClicTarjeta(tarjeta: TarjetaSintomaVista): void {
    if (tarjeta.tipo === 'clasico') {
      const grupo = this.grupoPorId(tarjeta.idFormPrimario);
      const actual = grupo?.get('presente')?.value;
      grupo?.get('presente')?.setValue(actual === true ? null : true);
      return;
    }
    const actualEst = this.estadoTarjeta(tarjeta);
    const siguiente: EstadoVariableAmpliada =
      actualEst === 'valor_registrado' ? 'no_evaluado' : 'valor_registrado';
    this.fijarEstadoTarjeta(tarjeta, siguiente);
  }

  fijarEstadoTarjeta(
    tarjeta: TarjetaSintomaVista,
    nuevoEstado: EstadoVariableAmpliada,
  ): void {
    if (!tarjeta.clavePrincipal) {
      const valorPresente: boolean | null =
        nuevoEstado === 'valor_registrado'
          ? true
          : nuevoEstado === 'no_presente'
            ? false
            : null;
      this.grupoPorId(tarjeta.idFormPrimario)?.get('presente')?.setValue(valorPresente);
      return;
    }

    const actual = this.clonarEstadoActual();
    const presenteBaseNoActivo: boolean | null =
      nuevoEstado === 'no_presente' ? false : null;

    if (tarjeta.tipo === 'tos_unificada') {
      if (nuevoEstado === 'valor_registrado') {
        actual['tos_cat'] = { estado: 'valor_registrado', valor: 'SI' };
        const prod = actual['tipo_tos_cat']?.valor === 'PRODUCTIVA';
        this.grupoPorId(1)?.get('presente')?.setValue(!prod);
        this.grupoPorId(2)?.get('presente')?.setValue(prod);
      } else {
        actual['tos_cat'] = { estado: nuevoEstado, valor: null };
        this.grupoPorId(1)?.get('presente')?.setValue(presenteBaseNoActivo);
        this.grupoPorId(2)?.get('presente')?.setValue(presenteBaseNoActivo);
        if (nuevoEstado === 'no_presente') {
          actual['tipo_tos_cat'] = { estado: 'no_presente', valor: null };
          actual['tos_seca_cat'] = { estado: 'no_presente', valor: null };
        }
      }
      this.emitirEstado(actual);
      return;
    }

    if (tarjeta.tipo === 'disnea_unificada') {
      if (nuevoEstado === 'valor_registrado') {
        const prevVal = actual['disnea_cat']?.valor;
        const val =
          prevVal === 'MODERADA_SEVERA' ? 'MODERADA_SEVERA' : 'LEVE';
        actual['disnea_cat'] = { estado: 'valor_registrado', valor: val };
        this.grupoPorId(3)?.get('presente')?.setValue(true);
      } else {
        actual['disnea_cat'] = { estado: nuevoEstado, valor: null };
        this.grupoPorId(3)?.get('presente')?.setValue(presenteBaseNoActivo);
      }
      this.emitirEstado(actual);
      return;
    }

    if (tarjeta.tipo === 'dolor_toracico_unificado') {
      if (nuevoEstado === 'valor_registrado') {
        actual['dolor_toracico_cat'] = { estado: 'valor_registrado', valor: 'SI' };
        this.grupoPorId(5)?.get('presente')?.setValue(true);
      } else {
        actual['dolor_toracico_cat'] = { estado: nuevoEstado, valor: null };
        const pleuActivo = actual['dolor_pleuritico_cat']?.estado === 'valor_registrado';
        this.grupoPorId(5)?.get('presente')?.setValue(
          pleuActivo ? true : presenteBaseNoActivo,
        );
      }
      this.emitirEstado(actual);
      return;
    }

    // Síntoma binario vinculado a modelo
    if (nuevoEstado === 'valor_registrado') {
      actual[tarjeta.clavePrincipal] = { estado: 'valor_registrado', valor: 'SI' };
      this.grupoPorId(tarjeta.idFormPrimario)?.get('presente')?.setValue(true);
    } else {
      actual[tarjeta.clavePrincipal] = { estado: nuevoEstado, valor: null };
      this.grupoPorId(tarjeta.idFormPrimario)?.get('presente')?.setValue(
        presenteBaseNoActivo,
      );
    }
    this.emitirEstado(actual);
  }

  // --- Curso general del episodio ---
  seleccionDuracionGlobal(): string {
    const item = this.variablesAmpliadas()['duracion_sintomas_cat'];
    if (!item || item.estado === 'no_evaluado') {
      return 'no_evaluado';
    }
    if (item.estado === 'no_disponible') {
      return 'no_disponible';
    }
    return item.valor ?? 'no_evaluado';
  }

  cambiarDuracionGlobal(opcion: string): void {
    const actual = this.clonarEstadoActual();
    if (opcion === 'no_evaluado') {
      actual['duracion_sintomas_cat'] = { estado: 'no_evaluado', valor: null };
    } else if (opcion === 'no_disponible') {
      actual['duracion_sintomas_cat'] = { estado: 'no_disponible', valor: null };
    } else {
      actual['duracion_sintomas_cat'] = { estado: 'valor_registrado', valor: opcion };
    }
    this.emitirEstado(actual);
  }

  seleccionSubBinaria(clave: string): string {
    const item = this.variablesAmpliadas()[clave];
    if (!item || item.estado === 'no_evaluado') {
      return 'no_evaluado';
    }
    if (item.estado === 'no_disponible') {
      return 'no_disponible';
    }
    if (item.estado === 'no_presente' || item.valor === 'NO' || item.valor === 'AUSENTE') {
      return 'no_presente';
    }
    return 'valor_registrado';
  }

  cambiarSubBinaria(clave: string, seleccion: string): void {
    const actual = this.clonarEstadoActual();
    let nuevo: EvidenciaAmpliadaValor;
    if (seleccion === 'valor_registrado') {
      nuevo = { estado: 'valor_registrado', valor: 'SI' };
    } else if (seleccion === 'no_presente') {
      nuevo = { estado: 'no_presente', valor: null };
    } else if (seleccion === 'no_disponible') {
      nuevo = { estado: 'no_disponible', valor: null };
    } else {
      nuevo = { estado: 'no_evaluado', valor: null };
    }
    actual[clave] = nuevo;

    if (clave === 'dolor_pleuritico_cat' && seleccion === 'valor_registrado') {
      this.grupoPorId(5)?.get('presente')?.setValue(true);
    }

    this.emitirEstado(actual);
  }

  // --- Detalle estructurado de Tos ---
  seleccionTipoTos(): string {
    const item = this.variablesAmpliadas()['tipo_tos_cat'];
    if (!item || item.estado === 'no_evaluado') {
      return 'no_evaluado';
    }
    if (item.estado === 'no_disponible') {
      return 'no_disponible';
    }
    if (item.estado === 'no_presente' || item.valor === 'AUSENTE') {
      return 'AUSENTE';
    }
    return item.valor ?? 'no_evaluado';
  }

  cambiarTipoTos(opcion: string): void {
    const actual = this.clonarEstadoActual();
    if (opcion === 'SECA') {
      actual['tipo_tos_cat'] = { estado: 'valor_registrado', valor: 'SECA' };
      actual['tos_seca_cat'] = { estado: 'valor_registrado', valor: 'SI' };
      this.grupoPorId(1)?.get('presente')?.setValue(true);
      this.grupoPorId(2)?.get('presente')?.setValue(false);
    } else if (opcion === 'PRODUCTIVA') {
      actual['tipo_tos_cat'] = { estado: 'valor_registrado', valor: 'PRODUCTIVA' };
      actual['tos_seca_cat'] = { estado: 'no_presente', valor: null };
      this.grupoPorId(1)?.get('presente')?.setValue(false);
      this.grupoPorId(2)?.get('presente')?.setValue(true);
    } else if (opcion === 'AUSENTE') {
      actual['tipo_tos_cat'] = { estado: 'no_presente', valor: null };
    } else if (opcion === 'no_disponible') {
      actual['tipo_tos_cat'] = { estado: 'no_disponible', valor: null };
    } else {
      actual['tipo_tos_cat'] = { estado: 'no_evaluado', valor: null };
    }
    this.emitirEstado(actual);
  }

  seleccionEsputo(): string {
    const item = this.variablesAmpliadas()['esputo_cat'];
    if (!item || item.estado === 'no_evaluado') {
      return 'no_evaluado';
    }
    if (item.estado === 'no_disponible') {
      return 'no_disponible';
    }
    if (item.estado === 'no_presente' || item.valor === 'AUSENTE') {
      return 'no_presente';
    }
    return item.valor ?? 'no_evaluado';
  }

  cambiarEsputo(opcion: string): void {
    const actual = this.clonarEstadoActual();
    if (opcion === 'MUCOSO' || opcion === 'PURULENTO') {
      actual['esputo_cat'] = { estado: 'valor_registrado', valor: opcion };
      if (opcion === 'PURULENTO' && actual['esputo_purulento_cat']?.estado === 'no_evaluado') {
        actual['esputo_purulento_cat'] = { estado: 'valor_registrado', valor: 'SI' };
      }
    } else if (opcion === 'no_presente') {
      actual['esputo_cat'] = { estado: 'no_presente', valor: null };
    } else if (opcion === 'no_disponible') {
      actual['esputo_cat'] = { estado: 'no_disponible', valor: null };
    } else {
      actual['esputo_cat'] = { estado: 'no_evaluado', valor: null };
    }
    this.emitirEstado(actual);
  }

  // --- Detalle estructurado de Disnea ---
  cambiarSeveridadDisnea(valor: string): void {
    const actual = this.clonarEstadoActual();
    const severidad = valor === 'MODERADA_SEVERA' ? 'MODERADA_SEVERA' : 'LEVE';
    actual['disnea_cat'] = { estado: 'valor_registrado', valor: severidad };
    this.grupoPorId(3)?.get('intensidad')?.setValue(
      severidad === 'MODERADA_SEVERA' ? 'Severo' : 'Leve',
    );
    this.emitirEstado(actual);
  }
}
