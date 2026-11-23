export type CategoriaNodo =
  | 'objetivo'
  | 'demografica'
  | 'sintoma'
  | 'signo_vital'
  | 'antecedente'
  | 'otra';

export type TabExploradorModelos = 'resumen' | 'estructura' | 'cpds' | 'simulador' | 'ficha';

export type TipoLayoutGrafo = 'breadthfirst' | 'cose' | 'circle';

export interface ResumenModeloAdmin {
  clave: string;
  nombre: string;
  nombre_modelo: string;
  version: string;
  estado: string;
  objetivo: string;
  nodos: number;
  aristas: number;
  casos_prueba: number | null;
  umbral: number;
  roc_auc: number | null;
  validado: boolean;
  advertencias: string[];
}

export interface NodoModeloAdmin {
  id: string;
  nombre_tecnico: string;
  nombre_legible: string;
  categoria: CategoriaNodo;
  etiqueta_categoria: string;
  es_objetivo: boolean;
  estados: string[];
  cardinalidad: number;
  padres: string[];
  hijos: string[];
  dimensiones_cpd: number;
}

export interface AristaModeloAdmin {
  id: string;
  origen: string;
  destino: string;
  origen_legible: string;
  destino_legible: string;
}

export interface ArchivoPklInfo {
  nombre_archivo: string;
  ruta_relativa: string;
  sha256: string;
  tamano_bytes: number;
  fecha_modificacion_iso: string;
}

export interface MetricasModeloAdmin {
  roc_auc: number | null;
  brier_score: number | null;
  log_loss: number | null;
  accuracy: number | null;
  sensibilidad_recall: number | null;
  especificidad: number | null;
  precision: number | null;
  f1_score: number | null;
  indice_youden: number | null;
  umbral_evaluacion: number | null;
  umbral_experimental: number;
  criterio_seleccion_umbral: string;
  casos_entrenamiento: number | null;
  casos_prueba: number | null;
  pacientes_entrenamiento: number | null;
  pacientes_prueba: number | null;
  positivos_entrenamiento: number | null;
  positivos_prueba: number | null;
  matriz_confusion: Record<string, number> | null;
}

export interface DetalleEstructuraModeloAdmin {
  clave: string;
  nombre_legible: string;
  nombre_modelo: string;
  enfermedad: string;
  version: string;
  estado: string;
  tipo_modelo: string;
  estructura: string;
  estimador: string | null;
  prior: string | null;
  equivalent_sample_size: number | null;
  semilla_utilizada: number | null;
  proporcion_prueba: number | null;
  fecha_entrenamiento: string | null;
  objetivo: string;
  objetivo_legible: string;
  numero_nodos: number;
  numero_aristas: number;
  numero_cpds: number;
  validado: boolean;
  archivo_pkl: ArchivoPklInfo;
  metricas: MetricasModeloAdmin;
  nodos: NodoModeloAdmin[];
  aristas: AristaModeloAdmin[];
  variables_evidencia: string[];
  advertencias: string[];
  limitaciones: string[];
  nota_probabilistica: string;
}

export interface ColumnaCpdAdmin {
  etiqueta: string;
  condicion: Record<string, string>;
  probabilidades: number[];
}

export interface TablaCpdAdmin {
  enfermedad: string;
  variable: string;
  nombre_legible: string;
  categoria: CategoriaNodo;
  etiqueta_categoria: string;
  es_objetivo: boolOrFalse;
  variables_evidencia: string[];
  variables_evidencia_legibles: string[];
  orden_ejes: string[];
  dimensiones: number[];
  cardinalidades: Record<string, number>;
  estados: Record<string, string[]>;
  valores: unknown[];
  filas_estados: string[];
  columnas_tabla: ColumnaCpdAdmin[];
}

type boolOrFalse = boolean;

export interface EvidenciaDescartadaAdmin {
  variable?: string;
  valor?: unknown;
  motivo?: string;
  [clave: string]: unknown;
}

export interface SolicitudSimulacionAdmin {
  evidencias: Record<string, string>;
}

export interface RespuestaSimulacionAdmin {
  enfermedad: string;
  nombre_legible: string;
  nombre_modelo: string;
  objetivo: string;
  probabilidad_presencia: number;
  probabilidad_ausencia: number;
  probabilidad_porcentaje: number;
  umbral_experimental: number;
  senal_probabilistica_positiva: boolean;
  evidencias_utilizadas: Record<string, unknown>;
  evidencias_descartadas: EvidenciaDescartadaAdmin[];
  advertencias: string[];
  version: string;
  duracion_ms: number;
  avisos_simulacion: string[];
}

export interface ItemValidacionModeloAdmin {
  clave: string;
  nombre: string;
  archivos_presentes: boolean;
  json_legibles: boolean;
  pkl_cargado: boolean;
  check_model: boolean;
  cpds_coinciden_con_nodos: boolean;
  cantidad_nodos: number;
  cantidad_cpds: number;
  sha256: string | null;
  ruta_relativa: string;
  detalle_error: string | null;
}

export interface RespuestaValidacionModelosAdmin {
  todos_validos: boolean;
  modelos: ItemValidacionModeloAdmin[];
}

export type TipoModeloCatalogoAdmin =
  | 'clinico'
  | 'epidemiologico'
  | 'experimental'
  | 'bloqueado'
  | 'conceptual'
  | 'sintetico_experimental';

export interface ResumenCatalogoModeloAdmin {
  tipo_categoria: TipoModeloCatalogoAdmin;
  etiqueta_categoria: string;
  clave: string;
  nombre: string;
  nombre_modelo: string;
  version: string;
  estado: string;
  origen_datos?: string | null;
  uso_clinico?: boolean;
  uso_clinico_validado?: boolean | null;
  ranking_clinico?: boolean;
  validacion_clinica?: boolean;
  metricas_sinteticas?: boolean;
  version_generador?: string | null;
  cantidad_registros_sinteticos?: number | null;
  banner_sintetico?: string | null;
  etiquetas_administrativas?: string[];
  objetivo: string;
  nodos: number;
  aristas: number;
  roc_auc: number | null;
  pr_auc: number | null;
  umbral: number | null;
  validado: boolean;
  tiene_pkl: boolean;
  permite_cpd: boolean;
  permite_simulacion: boolean;
  solo_administrador: boolean;
  sha256_pkl: string | null;
  advertencias: string[];
}

export interface DisenoConceptualAdmin {
  motivo_bloqueo: string;
  pacientes_reales: number;
  regla_cie10: string;
  sin_pkl: boolean;
  sin_cpd: boolean;
  sin_simulador: boolean;
  datos_sinteticos_generados: boolean;
  variables_propuestas: Record<string, unknown>[];
  variables_clinicas_requeridas: string[];
  estructura_conceptual: Record<string, unknown>;
  contrato_simulacion_propuesto: Record<string, unknown>;
  manifest: Record<string, unknown>;
}

export interface DetalleCatalogoModeloAdmin {
  tipo_categoria: TipoModeloCatalogoAdmin;
  clave: string;
  nombre_legible: string;
  nombre_modelo: string;
  version: string;
  estado: string;
  origen_datos?: string | null;
  uso_clinico?: boolean;
  uso_clinico_validado?: boolean | null;
  ranking_clinico?: boolean;
  validacion_clinica?: boolean;
  metricas_sinteticas?: boolean;
  version_generador?: string | null;
  cantidad_registros_sinteticos?: number | null;
  banner_sintetico?: string | null;
  etiquetas_administrativas?: string[];
  tipo_modelo: string;
  estructura: string;
  estimador?: string | null;
  estrategia_desbalance?: string | null;
  semilla_utilizada?: number | null;
  fecha_entrenamiento?: string | null;
  objetivo: string;
  objetivo_legible: string;
  tiene_pkl: boolean;
  permite_cpd: boolean;
  permite_simulacion: boolean;
  validado: boolean;
  numero_nodos: number;
  numero_aristas: number;
  numero_cpds: number;
  archivo_pkl: ArchivoPklInfo | null;
  nodos: NodoModeloAdmin[];
  aristas: AristaModeloAdmin[];
  variables_evidencia: string[];
  advertencias: string[];
  limitaciones: string[];
  detalle_clinico?: DetalleEstructuraModeloAdmin | null;
  metricas_epidemiologicas?: Record<string, unknown> | null;
  metricas_sinteticas_detalle?: Record<string, unknown> | null;
  diseno_conceptual?: DisenoConceptualAdmin | null;
  nota_probabilistica: string;
}

export interface RespuestaSimulacionCatalogoAdmin {
  tipo_categoria: TipoModeloCatalogoAdmin;
  modelo_id: string;
  nombre_legible: string;
  nombre_modelo: string;
  objetivo: string;
  probabilidad_presencia: number;
  probabilidad_ausencia: number;
  probabilidad_porcentaje: number;
  prevalencia_referencia?: number | null;
  ratio_sobre_prevalencia?: number | null;
  evidencias_utilizadas: Record<string, string>;
  evidencias_descartadas: Record<string, unknown>;
  avisos_simulacion: string[];
  duracion_ms: number;
}

export interface AvisoContextualModelo {
  tono: 'info' | 'precaucion' | 'bloqueo' | 'conceptual';
  texto: string;
}

export function traducirTipoCategoria(tipo: TipoModeloCatalogoAdmin): string {
  switch (tipo) {
    case 'clinico':
      return 'Clínico experimental';
    case 'epidemiologico':
      return 'Epidemiológico';
    case 'experimental':
      return 'Experimental limitado';
    case 'bloqueado':
      return 'Datos insuficientes';
    case 'conceptual':
      return 'Diseño conceptual';
    case 'sintetico_experimental':
      return 'Sintético experimental en mejora';
  }
}

export function traducirEstadoModelo(
  estado: string,
  tipo?: TipoModeloCatalogoAdmin,
): string {
  const normalizado = String(estado || '').trim().toUpperCase();
  if (normalizado === 'EXPERIMENTAL_EN_MEJORA') {
    return 'Experimental en mejora (datos sintéticos)';
  }
  if (normalizado === 'CANDIDATO' || normalizado === 'OPERATIVO') {
    return 'Modelo clínico experimental';
  }
  if (
    normalizado === 'OPERATIVO_EPIDEMIOLOGICO' ||
    normalizado === 'VALIDO_EPIDEMIOLOGICO_MODERADO' ||
    normalizado === 'VALIDO_EPIDEMIOLOGICO_PENDIENTE_UMBRAL'
  ) {
    return 'Disponible para análisis epidemiológico';
  }
  if (
    normalizado === 'EXPERIMENTAL_LIMITADO' ||
    normalizado === 'VALIDO_EPIDEMIOLOGICO_BAJA_SEPARABILIDAD'
  ) {
    return 'Uso experimental limitado';
  }
  if (
    normalizado === 'DATOS_POSITIVOS_INSUFICIENTES' ||
    normalizado === 'EXPERIMENTAL_NO_APROBADO_BLOQUEADO'
  ) {
    return 'Datos insuficientes';
  }
  if (
    normalizado === 'DEMOSTRACION_SINTETICA' ||
    normalizado === 'BLOQUEADO_SIN_DATOS_CLINICOS'
  ) {
    return 'Diseño conceptual';
  }
  if (tipo) {
    return traducirTipoCategoria(tipo);
  }
  return estado;
}

export function traducirEstadoEstructura(tienePkl: boolean, validado: boolean): string {
  if (!tienePkl) {
    return 'Sin archivo PKL';
  }
  return validado ? 'Estructura válida' : 'Requiere revisión estructural';
}

export function obtenerAvisoContextualModelo(
  tipo: TipoModeloCatalogoAdmin,
): AvisoContextualModelo {
  switch (tipo) {
    case 'clinico':
      return {
        tono: 'info',
        texto:
          'Modelo clínico experimental configurado para evaluación técnica administrativa. Sus resultados no sustituyen el criterio médico.',
      };
    case 'epidemiologico':
      return {
        tono: 'info',
        texto:
          'Utiliza edad, sexo y mes. Describe asociaciones poblacionales de SUSALUD, no diagnóstico individual.',
      };
    case 'experimental':
      return {
        tono: 'precaucion',
        texto: 'Disponible únicamente para inspección administrativa.',
      };
    case 'bloqueado':
      return {
        tono: 'bloqueo',
        texto: 'No disponible para simulación por cantidad insuficiente de casos positivos.',
      };
    case 'conceptual':
      return {
        tono: 'conceptual',
        texto: 'No existe un modelo entrenado ni un archivo PKL.',
      };
    case 'sintetico_experimental':
      return {
        tono: 'precaucion',
        texto:
          'Entrenado con datos sintéticos. Las métricas no representan rendimiento clínico real.',
      };
  }
}
