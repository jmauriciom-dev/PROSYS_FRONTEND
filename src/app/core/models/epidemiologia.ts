export interface MetricasEpidemiologicas {
  roc_auc: number | null;
  pr_auc: number | null;
  brier_score: number | null;
  log_loss: number | null;
  ece: number | null;
  prevalencia_base: number | null;
  ratio_pr_sobre_prevalencia: number | null;
  n_pacientes_test: number | null;
  positivos_test: number | null;
}

export interface EvidenciaDescartadaEpi {
  variable: string;
  valor: string;
  motivo: string;
}

export interface ModeloEpidemiologicoResumen {
  modelo_id: string;
  nombre: string;
  nombre_modelo: string;
  tipo_modelo: string;
  estado: string;
  objetivo: string;
  regla_cie10: string;
  fuente: string;
  uso_clinico: boolean;
  variables_entrada: string[];
  estados_aceptados: Record<string, string[]>;
  prevalencia_referencia: number;
  umbral_operativo: number | null;
  estado_umbral: string;
  metricas: MetricasEpidemiologicas;
  sha256_pkl: string;
  limitaciones: string[];
  advertencia: string;
}

export interface ResultadoModeloEpidemiologico {
  modelo_id: string;
  nombre: string;
  tipo_modelo: string;
  probabilidad: number;
  probabilidad_porcentaje: number;
  prevalencia_referencia: number;
  ratio_sobre_prevalencia: number;
  estado: string;
  umbral_operativo: number | null;
  estado_umbral: string;
  supera_umbral_experimental: boolean | null;
  etiqueta_umbral: string | null;
  evidencias_utilizadas: Record<string, string>;
  evidencias_descartadas: EvidenciaDescartadaEpi[];
  metricas: MetricasEpidemiologicas;
  limitaciones: string[];
  advertencias: string[];
}

export interface SolicitudInferenciaEpidemiologica {
  grupo_edad?: string | null;
  sexo?: string | null;
  mes?: string | null;
}

export interface RespuestaInferenciaEpidemiologica {
  tipo_resultado: string;
  fuente: string;
  modelos: ResultadoModeloEpidemiologico[];
  advertencia_general: string;
}
