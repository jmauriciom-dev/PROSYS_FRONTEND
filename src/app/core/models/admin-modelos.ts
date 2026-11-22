export type CategoriaNodo =
  | 'objetivo'
  | 'demografica'
  | 'sintoma'
  | 'signo_vital'
  | 'antecedente'
  | 'otra';

export type TabExploradorModelos = 'estructura' | 'cpds' | 'simulador' | 'ficha';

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
