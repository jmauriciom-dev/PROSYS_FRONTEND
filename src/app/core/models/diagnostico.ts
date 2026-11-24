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

export type EstadoVariableAmpliada =
  | 'valor_registrado'
  | 'no_presente'
  | 'no_evaluado'
  | 'no_disponible'
  | 'pendiente';

export type EstadoEvaluacionPrueba =
  | 'no_evaluado'
  | 'solicitado'
  | 'resultado_disponible'
  | 'no_disponible';

export interface DetalleEvidenciaAmpliada {
  estadoEvaluacion?: EstadoEvaluacionPrueba;
  resultadoClinico?: string | null;
  valorNumerico?: number | null;
  unidad?: string | null;
  modoCalculo?: 'automatico' | 'manual' | 'guiado';
  periodoFecha?: string | null;
  criteriosWells?: Record<string, 'SI' | 'NO' | 'SIN_DATO'>;
}

export interface EvidenciaAmpliadaValor {
  estado: EstadoVariableAmpliada;
  valor: string | null;
  detalle?: DetalleEvidenciaAmpliada | null;
}

export interface DatosBasicosConsulta {
  edad?: number | null;
  sexo?: string | null;
  temperatura?: number | null;
  saturacion_o2?: number | null;
  frecuencia_respiratoria?: number | null;
  frecuencia_cardiaca?: number | null;
}

export interface SolicitudEvaluacionAmpliada {
  evidencias: EvidenciasBayesianas;
  evidencias_ampliadas?: Record<string, EvidenciaAmpliadaValor>;
  datos_basicos?: DatosBasicosConsulta;
}

export type NivelCompletitudExperimental =
  | 'interpretable'
  | 'incompleto'
  | 'informacion_insuficiente';

export interface ResultadoExperimentalConsulta {
  modelo_id: string;
  nombre: string;
  probabilidad: number | null;
  probabilidad_porcentaje: number | null;
  estado: string;
  evidencias_utilizadas: Record<string, string>;
  evidencias_faltantes: string[];
  evidencias_descartadas: EvidenciaDescartada[];
  completitud_evidencias: number;
  completitud_porcentaje: number;
  nivel_completitud: NivelCompletitudExperimental;
  resultado_interpretable: boolean;
  advertencias: string[];
  explicacion_breve: string;
}

export interface CoberturaEvaluacionAmpliada {
  clinicos_ejecutados: number;
  experimentales_ejecutados: number;
  total_modelos_ejecutados: number;
}

export interface ErrorModeloEvaluacion {
  modelo_id: string;
  grupo: string;
  error: string;
}

export interface RespuestaEvaluacionAmpliada {
  clinicos: ResultadoEnfermedad[];
  evaluacion_clinica: RespuestaInferencia;
  experimentales_en_mejora: ResultadoExperimentalConsulta[];
  cobertura: CoberturaEvaluacionAmpliada;
  advertencia_especialista: string;
  errores_modelos?: ErrorModeloEvaluacion[];
}
