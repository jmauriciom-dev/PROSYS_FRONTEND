export type ValorEvidencia =
  | string
  | number
  | boolean
  | null;

export type EvidenciasBayesianas = Record<string, ValorEvidencia>;


export interface SolicitudInferencia {
  evidencias: EvidenciasBayesianas;
}


export interface ProbabilidadesEnfermedad {
  ausencia: number;
  presencia: number;
}


export interface EvidenciaDescartada {
  variable: string;
  valor: ValorEvidencia;
  motivo: string;
  estados_validos?: ValorEvidencia[];
}


export interface MetricasReferencia {
  roc_auc: number | null;
  brier_score: number | null;
  f1_score?: number | null;
  casos_prueba: number | null;
  positivos_reales: number | null;
}


export interface ResultadoEnfermedad {
  enfermedad: string;
  nombre_modelo: string;
  version: string;
  estado_modelo: string;
  objetivo: string;

  probabilidades: ProbabilidadesEnfermedad;
  probabilidad_porcentaje: number;
  umbral_experimental: number;
  senal_probabilistica_positiva: boolean;

  cantidad_evidencias_utilizadas: number;

  evidencias_utilizadas: EvidenciasBayesianas;

  evidencias_descartadas:
    EvidenciaDescartada[];

  metricas_referencia:
    MetricasReferencia;

  advertencia_calibracion?: string;
  advertencias_tecnicas?: string[];
}


export interface ElementoRanking {
  enfermedad: string;
  probabilidad_porcentaje: number;
  senal_probabilistica_positiva: boolean;
}


export interface RespuestaInferencia {
  sistema: string;
  version: string;
  tipo_resultado: string;

  resultados: Record<
    string,
    ResultadoEnfermedad
  >;

  ranking_probabilistico:
    ElementoRanking[];

  cantidad_modelos_evaluados: number;
  advertencia: string;
  advertencias_tecnicas?: string[];
}
