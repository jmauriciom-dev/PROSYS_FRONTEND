import type {
  DatosBasicosConsulta,
  DetalleEvidenciaAmpliada,
  EstadoVariableAmpliada,
  EvidenciaAmpliadaValor,
  NivelCompletitudExperimental,
} from '../models/diagnostico';
import type { DatoSintomaItem } from '../models/consulta';

export type IdSeccionVariableAmpliada =
  | 'sintomas_respiratorios'
  | 'caracteristicas_duracion'
  | 'antecedentes_riesgo'
  | 'examen_respiratorio'
  | 'pruebas_auxiliares'
  | 'variables_criticas';

export type PestanaClinicaDestino =
  | 'signosVitales'
  | 'antecedentes'
  | 'sintomas'
  | 'examenPruebas';

export type GrupoExamenPruebas =
  | 'examen_respiratorio'
  | 'imagenes'
  | 'laboratorio_microbiologia'
  | 'funcion_criterios';

export type TipoEntradaExamen =
  | 'binario'
  | 'categorico_hallazgo'
  | 'prueba_estructurada'
  | 'dimero_d'
  | 'cvf'
  | 'wells';

export interface OpcionVariableAmpliada {
  valor: string;
  etiqueta: string;
}

export interface OpcionResultadoPruebaEstructurada {
  codigo: string;
  etiqueta: string;
  estadoModelo: EstadoVariableAmpliada;
  valorModelo: string | null;
}

export interface DefinicionVariableAmpliada {
  clave: string;
  nombreLegible: string;
  seccion: IdSeccionVariableAmpliada;
  pestanaDestino: PestanaClinicaDestino;
  grupoExamen?: GrupoExamenPruebas;
  tipoEntradaExamen?: TipoEntradaExamen;
  compartida: boolean;
  permiteNoPresente: boolean;
  modelosAsociados: readonly string[];
  opciones: readonly OpcionVariableAmpliada[];
  opcionesResultadoPrueba?: readonly OpcionResultadoPruebaEstructurada[];
  ayuda?: string;
}

export interface SeccionVariablesAmpliadas {
  id: IdSeccionVariableAmpliada;
  titulo: string;
  descripcion: string;
}

export interface GrupoExamenPruebasMeta {
  id: GrupoExamenPruebas;
  titulo: string;
  subtitulo: string;
  icono: string;
}

export interface ModeloExperimentalMeta {
  modeloId: string;
  nombre: string;
  predictores: readonly string[];
}

export interface ResumenCompletitudModelo {
  modeloId: string;
  nombre: string;
  validas: number;
  requeridas: number;
  porcentaje: number;
  nivel: NivelCompletitudExperimental;
}

export interface EstadisticasCompletitudConsulta {
  variablesRegistradas: number;
  variablesEvaluadas: number;
  pruebasPendientes: number;
  modelosInterpretables: number;
  modelosIncompletos: number;
  modelosInsuficientes: number;
  modelos: ResumenCompletitudModelo[];
}

export type UnidadDimeroD = 'ng_ml_feu' | 'mg_l_feu' | 'ng_ml_ddu';

export type RespuestaCriterioWells = 'SI' | 'NO' | 'SIN_DATO';

export interface CriterioWellsMeta {
  id: string;
  etiqueta: string;
  puntos: number;
}

export type RegistroVariablesAmpliadas = Record<string, EvidenciaAmpliadaValor>;

/**
 * Conjunto inmutable de las 82 claves técnicas previas a la reorganización
 * del formulario de consulta. Permite verificar en pruebas automatizadas
 * cero pérdida, cero duplicación y cero renombrado de claves.
 */
export const CLAVES_ORIGINALES_VARIABLES_AMPLIADAS: readonly string[] = Object.freeze([
  'tos_cat',
  'disnea_cat',
  'fiebre_cat',
  'dolor_toracico_cat',
  'dolor_pleuritico_cat',
  'hemoptisis_cat',
  'fatiga_cat',
  'mialgias_cat',
  'odinofagia_cat',
  'tos_seca_cat',
  'perdida_peso_cat',
  'disfonia_cat',
  'estridor_cat',
  'cefalea_cat',
  'perdida_olfato_gusto_cat',
  'sudoracion_nocturna_cat',
  'duracion_sintomas_cat',
  'tipo_tos_cat',
  'esputo_cat',
  'inicio_subito_cat',
  'disnea_subita_cat',
  'disnea_cronica_cat',
  'tos_mayor_2_semanas_cat',
  'tos_persistente_cat',
  'tos_cronica_cat',
  'esputo_purulento_cat',
  'inicio_menor_7_dias_cat',
  'tabaquismo_cat',
  'exposicion_ocupacional_cat',
  'paquetes_anio_cat',
  'infeccion_respiratoria_previa_cat',
  'contacto_covid_cat',
  'vacunacion_covid_cat',
  'contacto_influenza_cat',
  'vacunacion_influenza_cat',
  'antecedente_cancer_cat',
  'antecedente_autoinmune_cat',
  'infecciones_recurrentes_cat',
  'antecedente_tuberculosis_cat',
  'contacto_tuberculosis_cat',
  'inmunosupresion_cat',
  'antecedente_cardiaco_cat',
  'inmovilizacion_cat',
  'cirugia_reciente_cat',
  'cancer_activo_cat',
  'antecedente_tromboembolico_cat',
  'sepsis_neumonia_aspiracion_cat',
  'causa_precipitante_cat',
  'crepitantes_cat',
  'sibilancias_cat',
  'hipocratismo_digital_cat',
  'matidez_cat',
  'disminucion_murmullo_cat',
  'signos_tvp_cat',
  'baciloscopia_cat',
  'genexpert_cat',
  'radiografia_tuberculosis_cat',
  'wells_cat',
  'dimero_d_cat',
  'angiotomografia_cat',
  'prueba_covid_cat',
  'prueba_influenza_cat',
  'imagen_pulmon_cat',
  'patron_espirometrico_cat',
  'capacidad_vital_cat',
  'tcar_cat',
  'tac_bronquiectasias_cat',
  'radiografia_derrame_cat',
  'ecografia_pleural_cat',
  'liquido_pleural_cat',
  'pao2_cat',
  'fio2_cat',
  'relacion_pao2_fio2_cat',
  'peep_cat',
  'opacidades_bilaterales_cat',
  'edema_no_cardiogenico_cat',
  'ventilacion_cat',
  'apnea_cat',
  'nivel_conciencia_cat',
  'cianosis_cat',
  'pulso_cat',
  'ventilacion_asistida_cat',
]);

export const SECCIONES_VARIABLES_AMPLIADAS: readonly SeccionVariablesAmpliadas[] = [
  {
    id: 'sintomas_respiratorios',
    titulo: '1. Síntomas respiratorios',
    descripcion: 'Hallazgos sintomáticos respiratorios y constitucionales capturados en anamnesis.',
  },
  {
    id: 'caracteristicas_duracion',
    titulo: '2. Características y duración',
    descripcion: 'Curso temporal, patrón de tos, tipo de expectoración y forma de instauración.',
  },
  {
    id: 'antecedentes_riesgo',
    titulo: '3. Antecedentes y factores de riesgo',
    descripcion: 'Exposición tabáquica, contactos epidemiológicos, vacunación y comorbilidades.',
  },
  {
    id: 'examen_respiratorio',
    titulo: '4. Examen respiratorio',
    descripcion: 'Hallazgos de auscultación, percusión torácica y signos vasculares periféricos.',
  },
  {
    id: 'pruebas_auxiliares',
    titulo: '5. Pruebas auxiliares',
    descripcion: 'Resultados de laboratorio, microbiología, escalas clínicas e imagen torácica.',
  },
  {
    id: 'variables_criticas',
    titulo: '6. Variables críticas',
    descripcion: 'Oxigenación arterial, mecánica ventilatoria y parámetros de soporte vital.',
  },
];

export const GRUPOS_EXAMEN_PRUEBAS: readonly GrupoExamenPruebasMeta[] = [
  {
    id: 'examen_respiratorio',
    titulo: 'Examen respiratorio',
    subtitulo: 'Auscultación, percusión, perfusión periférica y estado neurológico.',
    icono: 'fa-solid fa-stethoscope',
  },
  {
    id: 'imagenes',
    titulo: 'Imágenes',
    subtitulo: 'Hallazgos estructurados en radiografía, tomografía, TCAR, AngioTC y ecografía pleural.',
    icono: 'fa-solid fa-x-ray',
  },
  {
    id: 'laboratorio_microbiologia',
    titulo: 'Laboratorio y microbiología',
    subtitulo: 'Pruebas virales, microbiología de tuberculosis, dímero D y líquido pleural.',
    icono: 'fa-solid fa-vial-virus',
  },
  {
    id: 'funcion_criterios',
    titulo: 'Función respiratoria y criterios',
    subtitulo: 'Espirometría, capacidad vital, escala de Wells y criterios clínicos agudos.',
    icono: 'fa-solid fa-lungs-virus',
  },
];

const OPCIONES_SI_NO: readonly OpcionVariableAmpliada[] = [
  { valor: 'SI', etiqueta: 'Sí / presente' },
  { valor: 'NO', etiqueta: 'No / ausente' },
];

export const MODELOS_EXPERIMENTALES_CATALOGO: readonly ModeloExperimentalMeta[] = [
  {
    modeloId: 'bronquitis_aguda',
    nombre: 'Bronquitis aguda',
    predictores: [
      'grupo_edad', 'tos_cat', 'tipo_tos_cat', 'duracion_sintomas_cat', 'esputo_cat',
      'fiebre_cat', 'temperatura_cat', 'rr_cat', 'spo2_cat', 'sibilancias_cat',
      'dolor_toracico_cat', 'tabaquismo_cat',
    ],
  },
  {
    modeloId: 'laringitis_aguda',
    nombre: 'Laringitis aguda',
    predictores: [
      'grupo_edad', 'disfonia_cat', 'odinofagia_cat', 'tos_seca_cat', 'estridor_cat',
      'fiebre_cat', 'temperatura_cat', 'duracion_sintomas_cat', 'infeccion_respiratoria_previa_cat',
    ],
  },
  {
    modeloId: 'covid_19',
    nombre: 'COVID-19',
    predictores: [
      'grupo_edad', 'fiebre_cat', 'tos_cat', 'disnea_cat', 'fatiga_cat', 'mialgias_cat',
      'perdida_olfato_gusto_cat', 'spo2_cat', 'rr_cat', 'contacto_covid_cat',
      'prueba_covid_cat', 'vacunacion_covid_cat',
    ],
  },
  {
    modeloId: 'cancer_pulmon',
    nombre: 'Cáncer de pulmón',
    predictores: [
      'grupo_edad', 'sexo_cat', 'tabaquismo_cat', 'paquetes_anio_cat', 'tos_persistente_cat',
      'hemoptisis_cat', 'perdida_peso_cat', 'dolor_toracico_cat', 'disnea_cat',
      'imagen_pulmon_cat', 'antecedente_cancer_cat', 'exposicion_ocupacional_cat',
    ],
  },
  {
    modeloId: 'fibrosis_pulmonar',
    nombre: 'Fibrosis pulmonar',
    predictores: [
      'grupo_edad', 'disnea_cronica_cat', 'tos_seca_cat', 'crepitantes_cat',
      'hipocratismo_digital_cat', 'spo2_cat', 'exposicion_ocupacional_cat',
      'patron_espirometrico_cat', 'capacidad_vital_cat', 'tcar_cat', 'antecedente_autoinmune_cat',
    ],
  },
  {
    modeloId: 'influenza',
    nombre: 'Influenza',
    predictores: [
      'grupo_edad', 'inicio_subito_cat', 'fiebre_cat', 'tos_cat', 'odinofagia_cat',
      'mialgias_cat', 'cefalea_cat', 'fatiga_cat', 'temperatura_cat',
      'contacto_influenza_cat', 'prueba_influenza_cat', 'vacunacion_influenza_cat',
    ],
  },
  {
    modeloId: 'bronquiectasias',
    nombre: 'Bronquiectasias',
    predictores: [
      'grupo_edad', 'tos_cronica_cat', 'esputo_purulento_cat', 'hemoptisis_cat',
      'infecciones_recurrentes_cat', 'disnea_cat', 'crepitantes_cat', 'spo2_cat',
      'tac_bronquiectasias_cat', 'antecedente_tuberculosis_cat',
    ],
  },
  {
    modeloId: 'tuberculosis_pulmonar',
    nombre: 'Tuberculosis pulmonar',
    predictores: [
      'grupo_edad', 'tos_mayor_2_semanas_cat', 'hemoptisis_cat', 'fiebre_cat',
      'sudoracion_nocturna_cat', 'perdida_peso_cat', 'contacto_tuberculosis_cat',
      'inmunosupresion_cat', 'baciloscopia_cat', 'genexpert_cat', 'radiografia_tuberculosis_cat',
    ],
  },
  {
    modeloId: 'derrame_pleural',
    nombre: 'Derrame pleural',
    predictores: [
      'grupo_edad', 'disnea_cat', 'dolor_pleuritico_cat', 'tos_cat', 'matidez_cat',
      'disminucion_murmullo_cat', 'spo2_cat', 'radiografia_derrame_cat',
      'ecografia_pleural_cat', 'liquido_pleural_cat', 'antecedente_cardiaco_cat',
    ],
  },
  {
    modeloId: 'embolia_pulmonar',
    nombre: 'Embolia pulmonar',
    predictores: [
      'grupo_edad', 'disnea_subita_cat', 'dolor_pleuritico_cat', 'fc_cat', 'spo2_cat',
      'hemoptisis_cat', 'signos_tvp_cat', 'inmovilizacion_cat', 'cirugia_reciente_cat',
      'cancer_activo_cat', 'antecedente_tromboembolico_cat', 'wells_cat',
      'dimero_d_cat', 'angiotomografia_cat',
    ],
  },
  {
    modeloId: 'sdra',
    nombre: 'SDRA',
    predictores: [
      'grupo_edad', 'inicio_menor_7_dias_cat', 'sepsis_neumonia_aspiracion_cat',
      'rr_cat', 'spo2_cat', 'pao2_cat', 'fio2_cat', 'relacion_pao2_fio2_cat',
      'peep_cat', 'opacidades_bilaterales_cat', 'edema_no_cardiogenico_cat', 'ventilacion_cat',
    ],
  },
  {
    modeloId: 'paro_respiratorio',
    nombre: 'Paro respiratorio',
    predictores: [
      'grupo_edad', 'apnea_cat', 'rr_cat', 'spo2_cat', 'fc_cat',
      'nivel_conciencia_cat', 'cianosis_cat', 'pulso_cat',
      'ventilacion_asistida_cat', 'causa_precipitante_cat',
    ],
  },
];

export const CATALOGO_VARIABLES_AMPLIADAS: readonly DefinicionVariableAmpliada[] = [
  // =========================================================================
  // SÍNTOMAS (26 variables)
  // =========================================================================
  {
    clave: 'tos_cat',
    nombreLegible: 'Tos',
    seccion: 'sintomas_respiratorios',
    pestanaDestino: 'sintomas',
    compartida: true,
    permiteNoPresente: true,
    modelosAsociados: ['bronquitis_aguda', 'covid_19', 'influenza', 'derrame_pleural'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'disnea_cat',
    nombreLegible: 'Disnea',
    seccion: 'sintomas_respiratorios',
    pestanaDestino: 'sintomas',
    compartida: true,
    permiteNoPresente: true,
    modelosAsociados: ['covid_19', 'cancer_pulmon', 'bronquiectasias', 'derrame_pleural'],
    opciones: [
      { valor: 'LEVE', etiqueta: 'Disnea leve' },
      { valor: 'MODERADA_SEVERA', etiqueta: 'Disnea moderada o severa' },
      { valor: 'NO', etiqueta: 'Ausente' },
    ],
  },
  {
    clave: 'fiebre_cat',
    nombreLegible: 'Fiebre',
    seccion: 'sintomas_respiratorios',
    pestanaDestino: 'sintomas',
    compartida: true,
    permiteNoPresente: true,
    modelosAsociados: ['bronquitis_aguda', 'laringitis_aguda', 'covid_19', 'influenza', 'tuberculosis_pulmonar'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'dolor_toracico_cat',
    nombreLegible: 'Dolor torácico',
    seccion: 'sintomas_respiratorios',
    pestanaDestino: 'sintomas',
    compartida: true,
    permiteNoPresente: true,
    modelosAsociados: ['bronquitis_aguda', 'cancer_pulmon'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'dolor_pleuritico_cat',
    nombreLegible: 'Dolor pleurítico',
    seccion: 'sintomas_respiratorios',
    pestanaDestino: 'sintomas',
    compartida: true,
    permiteNoPresente: true,
    modelosAsociados: ['derrame_pleural', 'embolia_pulmonar'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'hemoptisis_cat',
    nombreLegible: 'Hemoptisis',
    seccion: 'sintomas_respiratorios',
    pestanaDestino: 'sintomas',
    compartida: true,
    permiteNoPresente: true,
    modelosAsociados: ['cancer_pulmon', 'bronquiectasias', 'tuberculosis_pulmonar', 'embolia_pulmonar'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'fatiga_cat',
    nombreLegible: 'Fatiga o malestar general',
    seccion: 'sintomas_respiratorios',
    pestanaDestino: 'sintomas',
    compartida: true,
    permiteNoPresente: true,
    modelosAsociados: ['covid_19', 'influenza'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'mialgias_cat',
    nombreLegible: 'Mialgias (dolor muscular)',
    seccion: 'sintomas_respiratorios',
    pestanaDestino: 'sintomas',
    compartida: true,
    permiteNoPresente: true,
    modelosAsociados: ['covid_19', 'influenza'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'odinofagia_cat',
    nombreLegible: 'Odinofagia (dolor de garganta)',
    seccion: 'sintomas_respiratorios',
    pestanaDestino: 'sintomas',
    compartida: true,
    permiteNoPresente: true,
    modelosAsociados: ['laringitis_aguda', 'influenza'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'tos_seca_cat',
    nombreLegible: 'Tos seca no productiva',
    seccion: 'sintomas_respiratorios',
    pestanaDestino: 'sintomas',
    compartida: true,
    permiteNoPresente: true,
    modelosAsociados: ['laringitis_aguda', 'fibrosis_pulmonar'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'perdida_peso_cat',
    nombreLegible: 'Pérdida de peso no intencionada (>=5 %)',
    seccion: 'sintomas_respiratorios',
    pestanaDestino: 'sintomas',
    compartida: true,
    permiteNoPresente: true,
    modelosAsociados: ['cancer_pulmon', 'tuberculosis_pulmonar'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'disfonia_cat',
    nombreLegible: 'Disfonía / ronquera',
    seccion: 'sintomas_respiratorios',
    pestanaDestino: 'sintomas',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['laringitis_aguda'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'cefalea_cat',
    nombreLegible: 'Cefalea',
    seccion: 'sintomas_respiratorios',
    pestanaDestino: 'sintomas',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['influenza'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'perdida_olfato_gusto_cat',
    nombreLegible: 'Pérdida de olfato o gusto',
    seccion: 'sintomas_respiratorios',
    pestanaDestino: 'sintomas',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['covid_19'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'sudoracion_nocturna_cat',
    nombreLegible: 'Sudoración nocturna',
    seccion: 'sintomas_respiratorios',
    pestanaDestino: 'sintomas',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['tuberculosis_pulmonar'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'sibilancias_cat',
    nombreLegible: 'Sibilancias',
    seccion: 'examen_respiratorio',
    pestanaDestino: 'sintomas',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['bronquitis_aguda'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'duracion_sintomas_cat',
    nombreLegible: 'Duración de síntomas',
    seccion: 'caracteristicas_duracion',
    pestanaDestino: 'sintomas',
    compartida: true,
    permiteNoPresente: false,
    modelosAsociados: ['bronquitis_aguda', 'laringitis_aguda'],
    opciones: [
      { valor: '<3_DIAS', etiqueta: 'Menor de 3 días' },
      { valor: '3-7_DIAS', etiqueta: '3 a 7 días' },
      { valor: '8-21_DIAS', etiqueta: '8 a 21 días' },
      { valor: '>21_DIAS', etiqueta: 'Mayor de 21 días' },
    ],
  },
  {
    clave: 'tipo_tos_cat',
    nombreLegible: 'Tipo de tos',
    seccion: 'caracteristicas_duracion',
    pestanaDestino: 'sintomas',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['bronquitis_aguda'],
    opciones: [
      { valor: 'SECA', etiqueta: 'Seca' },
      { valor: 'PRODUCTIVA', etiqueta: 'Productiva' },
      { valor: 'AUSENTE', etiqueta: 'Ausente' },
    ],
  },
  {
    clave: 'esputo_cat',
    nombreLegible: 'Expectoración / esputo',
    seccion: 'caracteristicas_duracion',
    pestanaDestino: 'sintomas',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['bronquitis_aguda'],
    opciones: [
      { valor: 'MUCOSO', etiqueta: 'Mucoso' },
      { valor: 'PURULENTO', etiqueta: 'Purulento' },
      { valor: 'AUSENTE', etiqueta: 'Ausente' },
    ],
  },
  {
    clave: 'inicio_subito_cat',
    nombreLegible: 'Inicio súbito (<24 horas)',
    seccion: 'caracteristicas_duracion',
    pestanaDestino: 'sintomas',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['influenza'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'disnea_subita_cat',
    nombreLegible: 'Disnea súbita',
    seccion: 'caracteristicas_duracion',
    pestanaDestino: 'sintomas',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['embolia_pulmonar'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'disnea_cronica_cat',
    nombreLegible: 'Disnea crónica progresiva',
    seccion: 'caracteristicas_duracion',
    pestanaDestino: 'sintomas',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['fibrosis_pulmonar'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'tos_mayor_2_semanas_cat',
    nombreLegible: 'Tos mayor de 2 semanas',
    seccion: 'caracteristicas_duracion',
    pestanaDestino: 'sintomas',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['tuberculosis_pulmonar'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'tos_persistente_cat',
    nombreLegible: 'Tos persistente (>=3 semanas)',
    seccion: 'caracteristicas_duracion',
    pestanaDestino: 'sintomas',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['cancer_pulmon'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'tos_cronica_cat',
    nombreLegible: 'Tos crónica (>=8 semanas)',
    seccion: 'caracteristicas_duracion',
    pestanaDestino: 'sintomas',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['bronquiectasias'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'esputo_purulento_cat',
    nombreLegible: 'Esputo purulento habitual',
    seccion: 'caracteristicas_duracion',
    pestanaDestino: 'sintomas',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['bronquiectasias'],
    opciones: OPCIONES_SI_NO,
  },

  // =========================================================================
  // ANTECEDENTES (19 variables)
  // =========================================================================
  {
    clave: 'tabaquismo_cat',
    nombreLegible: 'Tabaquismo',
    seccion: 'antecedentes_riesgo',
    pestanaDestino: 'antecedentes',
    compartida: true,
    permiteNoPresente: true,
    modelosAsociados: ['bronquitis_aguda', 'cancer_pulmon'],
    opciones: [
      { valor: 'NUNCA', etiqueta: 'Nunca' },
      { valor: 'EXFUMADOR', etiqueta: 'Anterior (exfumador)' },
      { valor: 'ACTIVO', etiqueta: 'Actual (fumador activo)' },
    ],
  },
  {
    clave: 'paquetes_anio_cat',
    nombreLegible: 'Paquetes-año',
    seccion: 'antecedentes_riesgo',
    pestanaDestino: 'antecedentes',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['cancer_pulmon'],
    opciones: [
      { valor: '0', etiqueta: '0 paquetes-año' },
      { valor: '1-19', etiqueta: '1 a 19 paquetes-año' },
      { valor: '20-39', etiqueta: '20 a 39 paquetes-año' },
      { valor: '>=40', etiqueta: '40 o más paquetes-año' },
    ],
  },
  {
    clave: 'exposicion_ocupacional_cat',
    nombreLegible: 'Exposición ocupacional inhalatoria',
    seccion: 'antecedentes_riesgo',
    pestanaDestino: 'antecedentes',
    compartida: true,
    permiteNoPresente: true,
    modelosAsociados: ['cancer_pulmon', 'fibrosis_pulmonar'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'contacto_tuberculosis_cat',
    nombreLegible: 'Contacto con tuberculosis',
    seccion: 'antecedentes_riesgo',
    pestanaDestino: 'antecedentes',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['tuberculosis_pulmonar'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'contacto_covid_cat',
    nombreLegible: 'Contacto con COVID-19',
    seccion: 'antecedentes_riesgo',
    pestanaDestino: 'antecedentes',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['covid_19'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'contacto_influenza_cat',
    nombreLegible: 'Contacto con influenza',
    seccion: 'antecedentes_riesgo',
    pestanaDestino: 'antecedentes',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['influenza'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'vacunacion_covid_cat',
    nombreLegible: 'Vacunación COVID-19',
    seccion: 'antecedentes_riesgo',
    pestanaDestino: 'antecedentes',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['covid_19'],
    opciones: [
      { valor: 'COMPLETO', etiqueta: 'Esquema completo' },
      { valor: 'INCOMPLETO', etiqueta: 'Esquema incompleto' },
      { valor: 'NO_VACUNADO', etiqueta: 'No vacunado' },
    ],
  },
  {
    clave: 'vacunacion_influenza_cat',
    nombreLegible: 'Vacunación influenza',
    seccion: 'antecedentes_riesgo',
    pestanaDestino: 'antecedentes',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['influenza'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'inmovilizacion_cat',
    nombreLegible: 'Inmovilización reciente (>=3 días)',
    seccion: 'antecedentes_riesgo',
    pestanaDestino: 'antecedentes',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['embolia_pulmonar'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'cirugia_reciente_cat',
    nombreLegible: 'Cirugía reciente (últimas 4 semanas)',
    seccion: 'antecedentes_riesgo',
    pestanaDestino: 'antecedentes',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['embolia_pulmonar'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'cancer_activo_cat',
    nombreLegible: 'Cáncer activo',
    seccion: 'antecedentes_riesgo',
    pestanaDestino: 'antecedentes',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['embolia_pulmonar'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'antecedente_cancer_cat',
    nombreLegible: 'Antecedente personal o familiar de cáncer',
    seccion: 'antecedentes_riesgo',
    pestanaDestino: 'antecedentes',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['cancer_pulmon'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'antecedente_tromboembolico_cat',
    nombreLegible: 'Antecedente tromboembólico (TVP / TEP)',
    seccion: 'antecedentes_riesgo',
    pestanaDestino: 'antecedentes',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['embolia_pulmonar'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'antecedente_autoinmune_cat',
    nombreLegible: 'Enfermedad autoinmune / tejido conectivo',
    seccion: 'antecedentes_riesgo',
    pestanaDestino: 'antecedentes',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['fibrosis_pulmonar'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'infecciones_recurrentes_cat',
    nombreLegible: 'Infecciones respiratorias recurrentes',
    seccion: 'antecedentes_riesgo',
    pestanaDestino: 'antecedentes',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['bronquiectasias'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'antecedente_tuberculosis_cat',
    nombreLegible: 'Antecedente previo de tuberculosis',
    seccion: 'antecedentes_riesgo',
    pestanaDestino: 'antecedentes',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['bronquiectasias'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'infeccion_respiratoria_previa_cat',
    nombreLegible: 'Infección respiratoria alta reciente',
    seccion: 'antecedentes_riesgo',
    pestanaDestino: 'antecedentes',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['laringitis_aguda'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'inmunosupresion_cat',
    nombreLegible: 'Inmunosupresión',
    seccion: 'antecedentes_riesgo',
    pestanaDestino: 'antecedentes',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['tuberculosis_pulmonar'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'antecedente_cardiaco_cat',
    nombreLegible: 'Cardiopatía o insuficiencia cardíaca',
    seccion: 'antecedentes_riesgo',
    pestanaDestino: 'antecedentes',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['derrame_pleural'],
    opciones: OPCIONES_SI_NO,
  },

  // =========================================================================
  // EXAMEN Y PRUEBAS — A. Examen respiratorio (11 variables)
  // =========================================================================
  {
    clave: 'crepitantes_cat',
    nombreLegible: 'Crepitantes pulmonares',
    seccion: 'examen_respiratorio',
    pestanaDestino: 'examenPruebas',
    grupoExamen: 'examen_respiratorio',
    tipoEntradaExamen: 'categorico_hallazgo',
    compartida: true,
    permiteNoPresente: true,
    modelosAsociados: ['fibrosis_pulmonar', 'bronquiectasias'],
    opciones: [
      { valor: 'BASALES', etiqueta: 'Basales' },
      { valor: 'DIFUSOS', etiqueta: 'Difusos' },
      { valor: 'NO', etiqueta: 'Ausentes' },
    ],
  },
  {
    clave: 'estridor_cat',
    nombreLegible: 'Estridor',
    seccion: 'sintomas_respiratorios',
    pestanaDestino: 'examenPruebas',
    grupoExamen: 'examen_respiratorio',
    tipoEntradaExamen: 'binario',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['laringitis_aguda'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'cianosis_cat',
    nombreLegible: 'Cianosis central o periférica',
    seccion: 'variables_criticas',
    pestanaDestino: 'examenPruebas',
    grupoExamen: 'examen_respiratorio',
    tipoEntradaExamen: 'binario',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['paro_respiratorio'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'matidez_cat',
    nombreLegible: 'Matidez a la percusión',
    seccion: 'examen_respiratorio',
    pestanaDestino: 'examenPruebas',
    grupoExamen: 'examen_respiratorio',
    tipoEntradaExamen: 'binario',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['derrame_pleural'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'disminucion_murmullo_cat',
    nombreLegible: 'Disminución del murmullo vesicular',
    seccion: 'examen_respiratorio',
    pestanaDestino: 'examenPruebas',
    grupoExamen: 'examen_respiratorio',
    tipoEntradaExamen: 'binario',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['derrame_pleural'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'hipocratismo_digital_cat',
    nombreLegible: 'Hipocratismo digital',
    seccion: 'examen_respiratorio',
    pestanaDestino: 'examenPruebas',
    grupoExamen: 'examen_respiratorio',
    tipoEntradaExamen: 'binario',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['fibrosis_pulmonar'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'signos_tvp_cat',
    nombreLegible: 'Signos de trombosis venosa profunda (TVP)',
    seccion: 'examen_respiratorio',
    pestanaDestino: 'examenPruebas',
    grupoExamen: 'examen_respiratorio',
    tipoEntradaExamen: 'binario',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['embolia_pulmonar'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'nivel_conciencia_cat',
    nombreLegible: 'Nivel de conciencia (AVPU)',
    seccion: 'variables_criticas',
    pestanaDestino: 'examenPruebas',
    grupoExamen: 'examen_respiratorio',
    tipoEntradaExamen: 'categorico_hallazgo',
    compartida: false,
    permiteNoPresente: false,
    modelosAsociados: ['paro_respiratorio'],
    opciones: [
      { valor: 'ALERTA', etiqueta: 'Alerta' },
      { valor: 'SOMNOLIENTO', etiqueta: 'Somnoliento / responde a voz' },
      { valor: 'ESTUPOR_COMA', etiqueta: 'Estupor / coma' },
    ],
  },
  {
    clave: 'apnea_cat',
    nombreLegible: 'Apnea o esfuerzo agónico',
    seccion: 'variables_criticas',
    pestanaDestino: 'examenPruebas',
    grupoExamen: 'examen_respiratorio',
    tipoEntradaExamen: 'binario',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['paro_respiratorio'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'pulso_cat',
    nombreLegible: 'Pulso arterial central',
    seccion: 'variables_criticas',
    pestanaDestino: 'examenPruebas',
    grupoExamen: 'examen_respiratorio',
    tipoEntradaExamen: 'categorico_hallazgo',
    compartida: false,
    permiteNoPresente: false,
    modelosAsociados: ['paro_respiratorio'],
    opciones: [
      { valor: 'PRESENTE_REGULAR', etiqueta: 'Presente y regular' },
      { valor: 'DEBIL_FILIFORME', etiqueta: 'Débil / filiforme' },
      { valor: 'AUSENTE_MUY_DEBIL', etiqueta: 'Ausente o muy débil' },
    ],
  },
  {
    clave: 'edema_no_cardiogenico_cat',
    nombreLegible: 'Edema no cardiogénico',
    seccion: 'variables_criticas',
    pestanaDestino: 'examenPruebas',
    grupoExamen: 'examen_respiratorio',
    tipoEntradaExamen: 'prueba_estructurada',
    compartida: false,
    permiteNoPresente: false,
    modelosAsociados: ['sdra'],
    opciones: [
      { valor: 'NO_CARDIOGENICO', etiqueta: 'No cardiogénico confirmado' },
      { valor: 'CARDIOGENICO_PROBABLE', etiqueta: 'Cardiogénico probable' },
      { valor: 'NO_EVALUADO', etiqueta: 'No evaluado en imagen/eco' },
    ],
    opcionesResultadoPrueba: [
      {
        codigo: 'NO_CARDIOGENICO',
        etiqueta: 'Edema no cardiogénico confirmado',
        estadoModelo: 'valor_registrado',
        valorModelo: 'NO_CARDIOGENICO',
      },
      {
        codigo: 'CARDIOGENICO_PROBABLE',
        etiqueta: 'Sobrecarga / edema cardiogénico probable',
        estadoModelo: 'valor_registrado',
        valorModelo: 'CARDIOGENICO_PROBABLE',
      },
      {
        codigo: 'INDETERMINADO',
        etiqueta: 'Indeterminado en valoración clínica/eco',
        estadoModelo: 'no_disponible',
        valorModelo: null,
      },
    ],
  },

  // =========================================================================
  // EXAMEN Y PRUEBAS — B. Imágenes (8 variables)
  // =========================================================================
  {
    clave: 'radiografia_tuberculosis_cat',
    nombreLegible: 'Radiografía de tórax (hallazgos de tuberculosis)',
    seccion: 'pruebas_auxiliares',
    pestanaDestino: 'examenPruebas',
    grupoExamen: 'imagenes',
    tipoEntradaExamen: 'prueba_estructurada',
    compartida: false,
    permiteNoPresente: false,
    modelosAsociados: ['tuberculosis_pulmonar'],
    opciones: [
      { valor: 'SUGESTIVA_TB', etiqueta: 'Compatible / sugestiva de TB' },
      { valor: 'NORMAL_NO_SUGESTIVA', etiqueta: 'Normal o no sugestiva de TB' },
      { valor: 'NO_REALIZADA', etiqueta: 'No realizada' },
    ],
    opcionesResultadoPrueba: [
      {
        codigo: 'SUGESTIVA_TB',
        etiqueta: 'Infiltrados apicales / cavitación compatible con TB',
        estadoModelo: 'valor_registrado',
        valorModelo: 'SUGESTIVA_TB',
      },
      {
        codigo: 'NORMAL_NO_SUGESTIVA',
        etiqueta: 'Normal o sin hallazgos sugestivos de TB',
        estadoModelo: 'valor_registrado',
        valorModelo: 'NORMAL_NO_SUGESTIVA',
      },
      {
        codigo: 'INDETERMINADA',
        etiqueta: 'Hallazgos inespecíficos / indeterminada',
        estadoModelo: 'no_disponible',
        valorModelo: null,
      },
    ],
  },
  {
    clave: 'radiografia_derrame_cat',
    nombreLegible: 'Radiografía de tórax (evidencia de derrame pleural)',
    seccion: 'pruebas_auxiliares',
    pestanaDestino: 'examenPruebas',
    grupoExamen: 'imagenes',
    tipoEntradaExamen: 'prueba_estructurada',
    compartida: false,
    permiteNoPresente: false,
    modelosAsociados: ['derrame_pleural'],
    opciones: [
      { valor: 'DERRAME_PROBABLE', etiqueta: 'Evidencia de derrame pleural' },
      { valor: 'SIN_DERRAME', etiqueta: 'Sin derrame pleural' },
      { valor: 'NO_REALIZADA', etiqueta: 'No realizada' },
    ],
    opcionesResultadoPrueba: [
      {
        codigo: 'DERRAME_PROBABLE',
        etiqueta: 'Borramiento costofrénico / derrame pleural probable',
        estadoModelo: 'valor_registrado',
        valorModelo: 'DERRAME_PROBABLE',
      },
      {
        codigo: 'SIN_DERRAME',
        etiqueta: 'Sin evidencia de derrame pleural',
        estadoModelo: 'valor_registrado',
        valorModelo: 'SIN_DERRAME',
      },
      {
        codigo: 'INDETERMINADA',
        etiqueta: 'Indeterminada',
        estadoModelo: 'no_disponible',
        valorModelo: null,
      },
    ],
  },
  {
    clave: 'opacidades_bilaterales_cat',
    nombreLegible: 'Opacidades bilaterales (radiografía / TAC de tórax)',
    seccion: 'variables_criticas',
    pestanaDestino: 'examenPruebas',
    grupoExamen: 'imagenes',
    tipoEntradaExamen: 'prueba_estructurada',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['sdra'],
    opciones: OPCIONES_SI_NO,
    opcionesResultadoPrueba: [
      {
        codigo: 'SI',
        etiqueta: 'Opacidades bilaterales difusas presentes',
        estadoModelo: 'valor_registrado',
        valorModelo: 'SI',
      },
      {
        codigo: 'NO',
        etiqueta: 'Sin opacidades bilaterales',
        estadoModelo: 'no_presente',
        valorModelo: null,
      },
      {
        codigo: 'INDETERMINADA',
        etiqueta: 'Estudio limitado / indeterminado',
        estadoModelo: 'no_disponible',
        valorModelo: null,
      },
    ],
  },
  {
    clave: 'imagen_pulmon_cat',
    nombreLegible: 'Radiografía / Tomografía de tórax (imagen compatible con cáncer pulmonar)',
    seccion: 'pruebas_auxiliares',
    pestanaDestino: 'examenPruebas',
    grupoExamen: 'imagenes',
    tipoEntradaExamen: 'prueba_estructurada',
    compartida: false,
    permiteNoPresente: false,
    modelosAsociados: ['cancer_pulmon'],
    opciones: [
      { valor: 'NODULO_MASA', etiqueta: 'Nódulo o masa pulmonar sospechosa' },
      { valor: 'NORMAL', etiqueta: 'Normal / sin lesiones sospechosas' },
      { valor: 'NO_REALIZADA', etiqueta: 'No realizada' },
    ],
    opcionesResultadoPrueba: [
      {
        codigo: 'NODULO_MASA',
        etiqueta: 'Nódulo o masa compatible con cáncer pulmonar',
        estadoModelo: 'valor_registrado',
        valorModelo: 'NODULO_MASA',
      },
      {
        codigo: 'NORMAL',
        etiqueta: 'Normal / sin lesiones sospechosas',
        estadoModelo: 'valor_registrado',
        valorModelo: 'NORMAL',
      },
      {
        codigo: 'INDETERMINADA',
        etiqueta: 'Hallazgo indeterminado en seguimiento',
        estadoModelo: 'no_disponible',
        valorModelo: null,
      },
    ],
  },
  {
    clave: 'tac_bronquiectasias_cat',
    nombreLegible: 'Tomografía de tórax / TAC (compatible con bronquiectasias)',
    seccion: 'pruebas_auxiliares',
    pestanaDestino: 'examenPruebas',
    grupoExamen: 'imagenes',
    tipoEntradaExamen: 'prueba_estructurada',
    compartida: false,
    permiteNoPresente: false,
    modelosAsociados: ['bronquiectasias'],
    opciones: [
      { valor: 'COMPATIBLE', etiqueta: 'Compatible con bronquiectasias' },
      { valor: 'NEGATIVO', etiqueta: 'Sin bronquiectasias' },
      { valor: 'NO_REALIZADA', etiqueta: 'No realizada' },
    ],
    opcionesResultadoPrueba: [
      {
        codigo: 'COMPATIBLE',
        etiqueta: 'Dilatación bronquial compatible con bronquiectasias',
        estadoModelo: 'valor_registrado',
        valorModelo: 'COMPATIBLE',
      },
      {
        codigo: 'NEGATIVO',
        etiqueta: 'Sin dilataciones bronquiales',
        estadoModelo: 'valor_registrado',
        valorModelo: 'NEGATIVO',
      },
      {
        codigo: 'INDETERMINADA',
        etiqueta: 'Indeterminada',
        estadoModelo: 'no_disponible',
        valorModelo: null,
      },
    ],
  },
  {
    clave: 'tcar_cat',
    nombreLegible: 'TCAR de tórax (alta resolución)',
    seccion: 'pruebas_auxiliares',
    pestanaDestino: 'examenPruebas',
    grupoExamen: 'imagenes',
    tipoEntradaExamen: 'prueba_estructurada',
    compartida: false,
    permiteNoPresente: false,
    modelosAsociados: ['fibrosis_pulmonar'],
    opciones: [
      { valor: 'FIBROSIS_TIPICA', etiqueta: 'Patrón compatible con fibrosis' },
      { valor: 'INDETERMINADO', etiqueta: 'Indeterminada' },
      { valor: 'SIN_FIBROSIS', etiqueta: 'Sin patrón compatible' },
      { valor: 'NO_REALIZADA', etiqueta: 'No realizada' },
    ],
    opcionesResultadoPrueba: [
      {
        codigo: 'SIN_FIBROSIS',
        etiqueta: 'Sin patrón compatible',
        estadoModelo: 'valor_registrado',
        valorModelo: 'SIN_FIBROSIS',
      },
      {
        codigo: 'FIBROSIS_TIPICA',
        etiqueta: 'Patrón compatible con fibrosis',
        estadoModelo: 'valor_registrado',
        valorModelo: 'FIBROSIS_TIPICA',
      },
      {
        codigo: 'INDETERMINADO',
        etiqueta: 'Indeterminada',
        estadoModelo: 'valor_registrado',
        valorModelo: 'INDETERMINADO',
      },
    ],
  },
  {
    clave: 'angiotomografia_cat',
    nombreLegible: 'Angiotomografía pulmonar',
    seccion: 'pruebas_auxiliares',
    pestanaDestino: 'examenPruebas',
    grupoExamen: 'imagenes',
    tipoEntradaExamen: 'prueba_estructurada',
    compartida: false,
    permiteNoPresente: false,
    modelosAsociados: ['embolia_pulmonar'],
    opciones: [
      { valor: 'POSITIVA', etiqueta: 'Compatible con embolia pulmonar' },
      { valor: 'NEGATIVA', etiqueta: 'Sin hallazgos compatibles' },
      { valor: 'NO_REALIZADA', etiqueta: 'No realizada' },
    ],
    opcionesResultadoPrueba: [
      {
        codigo: 'NEGATIVA',
        etiqueta: 'Sin hallazgos compatibles',
        estadoModelo: 'valor_registrado',
        valorModelo: 'NEGATIVA',
      },
      {
        codigo: 'POSITIVA',
        etiqueta: 'Compatible con embolia pulmonar',
        estadoModelo: 'valor_registrado',
        valorModelo: 'POSITIVA',
      },
      {
        codigo: 'INDETERMINADA',
        etiqueta: 'Indeterminada',
        estadoModelo: 'no_disponible',
        valorModelo: null,
      },
    ],
  },
  {
    clave: 'ecografia_pleural_cat',
    nombreLegible: 'Ecografía pleural',
    seccion: 'pruebas_auxiliares',
    pestanaDestino: 'examenPruebas',
    grupoExamen: 'imagenes',
    tipoEntradaExamen: 'prueba_estructurada',
    compartida: false,
    permiteNoPresente: false,
    modelosAsociados: ['derrame_pleural'],
    opciones: [
      { valor: 'POSITIVA', etiqueta: 'Positiva (líquido pleural confirmado)' },
      { valor: 'NEGATIVA', etiqueta: 'Negativa (sin derrame)' },
      { valor: 'NO_REALIZADA', etiqueta: 'No realizada' },
    ],
    opcionesResultadoPrueba: [
      {
        codigo: 'NEGATIVA',
        etiqueta: 'Sin líquido libre pleural (negativa)',
        estadoModelo: 'valor_registrado',
        valorModelo: 'NEGATIVA',
      },
      {
        codigo: 'POSITIVA',
        etiqueta: 'Líquido pleural confirmado (positiva)',
        estadoModelo: 'valor_registrado',
        valorModelo: 'POSITIVA',
      },
      {
        codigo: 'INDETERMINADA',
        etiqueta: 'Indeterminada',
        estadoModelo: 'no_disponible',
        valorModelo: null,
      },
    ],
  },

  // =========================================================================
  // EXAMEN Y PRUEBAS — C. Laboratorio y microbiología (6 variables)
  // =========================================================================
  {
    clave: 'prueba_covid_cat',
    nombreLegible: 'Prueba COVID-19',
    seccion: 'pruebas_auxiliares',
    pestanaDestino: 'examenPruebas',
    grupoExamen: 'laboratorio_microbiologia',
    tipoEntradaExamen: 'prueba_estructurada',
    compartida: false,
    permiteNoPresente: false,
    modelosAsociados: ['covid_19'],
    opciones: [
      { valor: 'POSITIVA', etiqueta: 'Positiva' },
      { valor: 'NEGATIVA', etiqueta: 'Negativa' },
      { valor: 'NO_REALIZADA', etiqueta: 'No realizada' },
    ],
    opcionesResultadoPrueba: [
      {
        codigo: 'NEGATIVA',
        etiqueta: 'Negativa',
        estadoModelo: 'valor_registrado',
        valorModelo: 'NEGATIVA',
      },
      {
        codigo: 'POSITIVA',
        etiqueta: 'Positiva',
        estadoModelo: 'valor_registrado',
        valorModelo: 'POSITIVA',
      },
      {
        codigo: 'INDETERMINADA',
        etiqueta: 'Indeterminada',
        estadoModelo: 'no_disponible',
        valorModelo: null,
      },
    ],
  },
  {
    clave: 'prueba_influenza_cat',
    nombreLegible: 'Prueba influenza',
    seccion: 'pruebas_auxiliares',
    pestanaDestino: 'examenPruebas',
    grupoExamen: 'laboratorio_microbiologia',
    tipoEntradaExamen: 'prueba_estructurada',
    compartida: false,
    permiteNoPresente: false,
    modelosAsociados: ['influenza'],
    opciones: [
      { valor: 'POSITIVA', etiqueta: 'Positiva' },
      { valor: 'NEGATIVA', etiqueta: 'Negativa' },
      { valor: 'NO_REALIZADA', etiqueta: 'No realizada' },
    ],
    opcionesResultadoPrueba: [
      {
        codigo: 'NEGATIVA',
        etiqueta: 'Negativa',
        estadoModelo: 'valor_registrado',
        valorModelo: 'NEGATIVA',
      },
      {
        codigo: 'POSITIVA',
        etiqueta: 'Positiva',
        estadoModelo: 'valor_registrado',
        valorModelo: 'POSITIVA',
      },
      {
        codigo: 'INDETERMINADA',
        etiqueta: 'Indeterminada',
        estadoModelo: 'no_disponible',
        valorModelo: null,
      },
    ],
  },
  {
    clave: 'baciloscopia_cat',
    nombreLegible: 'Baciloscopía',
    seccion: 'pruebas_auxiliares',
    pestanaDestino: 'examenPruebas',
    grupoExamen: 'laboratorio_microbiologia',
    tipoEntradaExamen: 'prueba_estructurada',
    compartida: false,
    permiteNoPresente: false,
    modelosAsociados: ['tuberculosis_pulmonar'],
    opciones: [
      { valor: 'POSITIVA', etiqueta: 'Positiva' },
      { valor: 'NEGATIVA', etiqueta: 'Negativa' },
      { valor: 'NO_REALIZADA', etiqueta: 'No realizada' },
    ],
    opcionesResultadoPrueba: [
      {
        codigo: 'NEGATIVA',
        etiqueta: 'Negativa',
        estadoModelo: 'valor_registrado',
        valorModelo: 'NEGATIVA',
      },
      {
        codigo: 'POSITIVA',
        etiqueta: 'Positiva',
        estadoModelo: 'valor_registrado',
        valorModelo: 'POSITIVA',
      },
    ],
  },
  {
    clave: 'genexpert_cat',
    nombreLegible: 'GeneXpert',
    seccion: 'pruebas_auxiliares',
    pestanaDestino: 'examenPruebas',
    grupoExamen: 'laboratorio_microbiologia',
    tipoEntradaExamen: 'prueba_estructurada',
    compartida: false,
    permiteNoPresente: false,
    modelosAsociados: ['tuberculosis_pulmonar'],
    opciones: [
      { valor: 'DETECTADO', etiqueta: 'MTB detectado' },
      { valor: 'NO_DETECTADO', etiqueta: 'MTB no detectado' },
      { valor: 'NO_REALIZADA', etiqueta: 'No realizada' },
    ],
    opcionesResultadoPrueba: [
      {
        codigo: 'NO_DETECTADO',
        etiqueta: 'MTB no detectado',
        estadoModelo: 'valor_registrado',
        valorModelo: 'NO_DETECTADO',
      },
      {
        codigo: 'DETECTADO',
        etiqueta: 'MTB detectado',
        estadoModelo: 'valor_registrado',
        valorModelo: 'DETECTADO',
      },
      {
        codigo: 'INDETERMINADO',
        etiqueta: 'Resultado indeterminado',
        estadoModelo: 'no_disponible',
        valorModelo: null,
      },
    ],
  },
  {
    clave: 'dimero_d_cat',
    nombreLegible: 'Dímero D',
    seccion: 'pruebas_auxiliares',
    pestanaDestino: 'examenPruebas',
    grupoExamen: 'laboratorio_microbiologia',
    tipoEntradaExamen: 'dimero_d',
    compartida: false,
    permiteNoPresente: false,
    modelosAsociados: ['embolia_pulmonar'],
    opciones: [
      { valor: 'ELEVADO', etiqueta: 'Elevado' },
      { valor: 'NORMAL', etiqueta: 'Normal' },
      { valor: 'NO_REALIZADO', etiqueta: 'No realizado' },
    ],
  },
  {
    clave: 'liquido_pleural_cat',
    nombreLegible: 'Análisis de líquido pleural',
    seccion: 'pruebas_auxiliares',
    pestanaDestino: 'examenPruebas',
    grupoExamen: 'laboratorio_microbiologia',
    tipoEntradaExamen: 'prueba_estructurada',
    compartida: false,
    permiteNoPresente: false,
    modelosAsociados: ['derrame_pleural'],
    opciones: [
      { valor: 'EXUDADO', etiqueta: 'Exudado' },
      { valor: 'TRASUDADO', etiqueta: 'Trasudado' },
      { valor: 'NO_REALIZADO', etiqueta: 'No realizado' },
    ],
    opcionesResultadoPrueba: [
      {
        codigo: 'TRASUDADO',
        etiqueta: 'Trasudado',
        estadoModelo: 'valor_registrado',
        valorModelo: 'TRASUDADO',
      },
      {
        codigo: 'EXUDADO',
        etiqueta: 'Exudado',
        estadoModelo: 'valor_registrado',
        valorModelo: 'EXUDADO',
      },
      {
        codigo: 'HEMATICO',
        etiqueta: 'Hemático (rango exudativo)',
        estadoModelo: 'valor_registrado',
        valorModelo: 'EXUDADO',
      },
      {
        codigo: 'PURULENTO',
        etiqueta: 'Purulento / empiema (exudativo)',
        estadoModelo: 'valor_registrado',
        valorModelo: 'EXUDADO',
      },
      {
        codigo: 'INDETERMINADO',
        etiqueta: 'Indeterminado',
        estadoModelo: 'no_disponible',
        valorModelo: null,
      },
    ],
  },

  // =========================================================================
  // EXAMEN Y PRUEBAS — D. Función respiratoria y criterios (6 variables)
  // =========================================================================
  {
    clave: 'patron_espirometrico_cat',
    nombreLegible: 'Espirometría (patrón espirométrico)',
    seccion: 'pruebas_auxiliares',
    pestanaDestino: 'examenPruebas',
    grupoExamen: 'funcion_criterios',
    tipoEntradaExamen: 'prueba_estructurada',
    compartida: false,
    permiteNoPresente: false,
    modelosAsociados: ['fibrosis_pulmonar'],
    opciones: [
      { valor: 'RESTRICTIVO', etiqueta: 'Restrictiva' },
      { valor: 'OBSTRUCTIVO', etiqueta: 'Obstructiva' },
      { valor: 'NORMAL', etiqueta: 'Normal' },
      { valor: 'NO_REALIZADA', etiqueta: 'No realizada' },
    ],
    opcionesResultadoPrueba: [
      {
        codigo: 'NORMAL',
        etiqueta: 'Normal',
        estadoModelo: 'valor_registrado',
        valorModelo: 'NORMAL',
      },
      {
        codigo: 'OBSTRUCTIVO',
        etiqueta: 'Obstructiva',
        estadoModelo: 'valor_registrado',
        valorModelo: 'OBSTRUCTIVO',
      },
      {
        codigo: 'RESTRICTIVO',
        etiqueta: 'Restrictiva',
        estadoModelo: 'valor_registrado',
        valorModelo: 'RESTRICTIVO',
      },
      {
        codigo: 'MIXTA',
        etiqueta: 'Mixta',
        estadoModelo: 'no_disponible',
        valorModelo: null,
      },
      {
        codigo: 'NO_INTERPRETABLE',
        etiqueta: 'No interpretable',
        estadoModelo: 'no_disponible',
        valorModelo: null,
      },
    ],
  },
  {
    clave: 'capacidad_vital_cat',
    nombreLegible: 'Capacidad vital forzada (CVF %)',
    seccion: 'pruebas_auxiliares',
    pestanaDestino: 'examenPruebas',
    grupoExamen: 'funcion_criterios',
    tipoEntradaExamen: 'cvf',
    compartida: false,
    permiteNoPresente: false,
    modelosAsociados: ['fibrosis_pulmonar'],
    opciones: [
      { valor: '>=80', etiqueta: '80 % o más' },
      { valor: '50-79', etiqueta: '50 a 79 %' },
      { valor: '<50', etiqueta: 'Menor de 50 %' },
      { valor: 'NO_REALIZADA', etiqueta: 'No realizada' },
    ],
  },
  {
    clave: 'wells_cat',
    nombreLegible: 'Puntuación de Wells (embolia pulmonar)',
    seccion: 'pruebas_auxiliares',
    pestanaDestino: 'examenPruebas',
    grupoExamen: 'funcion_criterios',
    tipoEntradaExamen: 'wells',
    compartida: false,
    permiteNoPresente: false,
    modelosAsociados: ['embolia_pulmonar'],
    opciones: [
      { valor: 'BAJA', etiqueta: 'Probabilidad baja (<2 pts)' },
      { valor: 'MODERADA', etiqueta: 'Probabilidad moderada (2 a 6 pts)' },
      { valor: 'ALTA', etiqueta: 'Probabilidad alta (>6 pts)' },
    ],
  },
  {
    clave: 'inicio_menor_7_dias_cat',
    nombreLegible: 'Inicio o empeoramiento menor de 7 días',
    seccion: 'caracteristicas_duracion',
    pestanaDestino: 'examenPruebas',
    grupoExamen: 'funcion_criterios',
    tipoEntradaExamen: 'binario',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['sdra'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'sepsis_neumonia_aspiracion_cat',
    nombreLegible: 'Sepsis, neumonía o aspiración desencadenante',
    seccion: 'antecedentes_riesgo',
    pestanaDestino: 'examenPruebas',
    grupoExamen: 'funcion_criterios',
    tipoEntradaExamen: 'categorico_hallazgo',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['sdra'],
    opciones: [
      { valor: 'NEUMONIA', etiqueta: 'Neumonía' },
      { valor: 'SEPSIS', etiqueta: 'Sepsis' },
      { valor: 'ASPIRACION_TRAUMA', etiqueta: 'Aspiración o trauma' },
      { valor: 'NINGUNO', etiqueta: 'Ninguno identificado' },
    ],
  },
  {
    clave: 'causa_precipitante_cat',
    nombreLegible: 'Causa precipitante aguda',
    seccion: 'antecedentes_riesgo',
    pestanaDestino: 'examenPruebas',
    grupoExamen: 'funcion_criterios',
    tipoEntradaExamen: 'categorico_hallazgo',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['paro_respiratorio'],
    opciones: [
      { valor: 'OBSTRUCCION_VIA_AEREA', etiqueta: 'Obstrucción de vía aérea' },
      { valor: 'DEPRESION_SNC_FARMACOS', etiqueta: 'Depresión del SNC / fármacos' },
      { valor: 'FALLA_RESPIRATORIA_AGUDA', etiqueta: 'Falla respiratoria aguda' },
      { valor: 'TRAUMA_NEUROLOGICO', etiqueta: 'Trauma neurológico' },
      { valor: 'NINGUNA_IDENTIFICADA', etiqueta: 'Ninguna identificada' },
    ],
  },

  // =========================================================================
  // SIGNOS VITALES — Parámetros respiratorios avanzados (6 variables)
  // =========================================================================
  {
    clave: 'pao2_cat',
    nombreLegible: 'PaO₂ arterial (mmHg)',
    seccion: 'variables_criticas',
    pestanaDestino: 'signosVitales',
    compartida: false,
    permiteNoPresente: false,
    modelosAsociados: ['sdra'],
    opciones: [
      { valor: '<=60', etiqueta: '60 mmHg o menos' },
      { valor: '61-80', etiqueta: '61 a 80 mmHg' },
      { valor: '>80', etiqueta: 'Mayor de 80 mmHg' },
    ],
  },
  {
    clave: 'fio2_cat',
    nombreLegible: 'FiO₂ administrada (%)',
    seccion: 'variables_criticas',
    pestanaDestino: 'signosVitales',
    compartida: false,
    permiteNoPresente: false,
    modelosAsociados: ['sdra'],
    opciones: [
      { valor: '<=0.40', etiqueta: '21 % a 40 % (<= 0.40)' },
      { valor: '0.41-0.60', etiqueta: '41 % a 60 % (0.41 a 0.60)' },
      { valor: '>0.60', etiqueta: 'Mayor de 60 % (> 0.60)' },
    ],
  },
  {
    clave: 'relacion_pao2_fio2_cat',
    nombreLegible: 'Relación PaO₂/FiO₂',
    seccion: 'variables_criticas',
    pestanaDestino: 'signosVitales',
    compartida: false,
    permiteNoPresente: false,
    modelosAsociados: ['sdra'],
    opciones: [
      { valor: '<=100', etiqueta: '<= 100 (severa)' },
      { valor: '101-200', etiqueta: '101 a 200 (moderada)' },
      { valor: '201-300', etiqueta: '201 a 300 (leve)' },
      { valor: '>300', etiqueta: '> 300' },
    ],
  },
  {
    clave: 'peep_cat',
    nombreLegible: 'PEEP (cmH₂O)',
    seccion: 'variables_criticas',
    pestanaDestino: 'signosVitales',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['sdra'],
    opciones: [
      { valor: '<5', etiqueta: 'Menor de 5 cmH₂O' },
      { valor: '5-10', etiqueta: '5 a 10 cmH₂O' },
      { valor: '>10', etiqueta: 'Mayor de 10 cmH₂O' },
      { valor: 'SIN_PEEP', etiqueta: 'Sin PEEP' },
    ],
  },
  {
    clave: 'ventilacion_asistida_cat',
    nombreLegible: 'Ventilación asistida inmediata',
    seccion: 'variables_criticas',
    pestanaDestino: 'signosVitales',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['paro_respiratorio'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'ventilacion_cat',
    nombreLegible: 'Modalidad de soporte ventilatorio',
    seccion: 'variables_criticas',
    pestanaDestino: 'signosVitales',
    compartida: false,
    permiteNoPresente: false,
    modelosAsociados: ['sdra'],
    opciones: [
      { valor: 'ESPONTANEA', etiqueta: 'Espontánea' },
      { valor: 'NO_INVASIVA', etiqueta: 'Ventilación no invasiva' },
      { valor: 'INVASIVA', etiqueta: 'Ventilación mecánica invasiva' },
    ],
  },
];

export const VARIABLES_NO_EVALUADAS_ESTADOS: readonly EstadoVariableAmpliada[] = [
  'no_evaluado',
  'no_disponible',
  'pendiente',
];

export const CRITERIOS_WELLS_DEFINICION: readonly CriterioWellsMeta[] = [
  { id: 'signos_tvp', etiqueta: 'Signos o síntomas clínicos de TVP', puntos: 3.0 },
  { id: 'alternativo_menos_probable', etiqueta: 'Otro diagnóstico es menos probable que TEP', puntos: 3.0 },
  { id: 'fc_mayor_100', etiqueta: 'Frecuencia cardíaca > 100 lpm', puntos: 1.5 },
  { id: 'inmovilizacion_cirugia', etiqueta: 'Inmovilización >= 3 días o cirugía en últimas 4 semanas', puntos: 1.5 },
  { id: 'antecedente_tev', etiqueta: 'Antecedente previo de TVP o embolia pulmonar', puntos: 1.5 },
  { id: 'hemoptisis', etiqueta: 'Hemoptisis', puntos: 1.0 },
  { id: 'cancer_activo', etiqueta: 'Cáncer activo o en tratamiento (< 6 meses)', puntos: 1.0 },
];

export function obtenerVariablesPorPestana(
  pestana: PestanaClinicaDestino,
): readonly DefinicionVariableAmpliada[] {
  return CATALOGO_VARIABLES_AMPLIADAS.filter((v) => v.pestanaDestino === pestana);
}

export function obtenerVariablesExamenPorGrupo(
  grupo: GrupoExamenPruebas,
): readonly DefinicionVariableAmpliada[] {
  return CATALOGO_VARIABLES_AMPLIADAS.filter(
    (v) => v.pestanaDestino === 'examenPruebas' && v.grupoExamen === grupo,
  );
}

export function crearEstadoInicialVariablesAmpliadas(): RegistroVariablesAmpliadas {
  const estado: RegistroVariablesAmpliadas = {};
  for (const item of CATALOGO_VARIABLES_AMPLIADAS) {
    estado[item.clave] = { estado: 'no_evaluado', valor: null };
  }
  return estado;
}

export function combinarEstadoVariablesAmpliadas(
  previo?: RegistroVariablesAmpliadas | null,
): RegistroVariablesAmpliadas {
  const base = crearEstadoInicialVariablesAmpliadas();
  if (!previo) {
    return base;
  }
  for (const [clave, valor] of Object.entries(previo)) {
    if (clave in base && valor && typeof valor.estado === 'string') {
      const entrada: EvidenciaAmpliadaValor = {
        estado: valor.estado,
        valor: valor.valor ?? null,
      };
      if (valor.detalle !== undefined) {
        entrada.detalle = valor.detalle;
      }
      base[clave] = entrada;
    }
  }
  return base;
}

export function variableTieneDatoValido(entrada?: EvidenciaAmpliadaValor | null): boolean {
  if (!entrada) {
    return false;
  }
  if (entrada.estado === 'no_presente') {
    return true;
  }
  if (entrada.estado === 'valor_registrado') {
    return typeof entrada.valor === 'string' && entrada.valor.trim().length > 0;
  }
  return false;
}

export function variableFueTocadaClinicamente(entrada?: EvidenciaAmpliadaValor | null): boolean {
  if (!entrada) {
    return false;
  }
  if (entrada.estado === 'pendiente') {
    return true;
  }
  if (entrada.estado === 'no_disponible' && entrada.detalle?.resultadoClinico) {
    return true;
  }
  return variableTieneDatoValido(entrada);
}

export function categorizarPaO2(mmHg: number): string {
  if (mmHg <= 60) {
    return '<=60';
  }
  if (mmHg <= 80) {
    return '61-80';
  }
  return '>80';
}

export function normalizarFiO2Porcentaje(valor: number): number {
  if (valor >= 0.21 && valor <= 1.0) {
    return Math.round(valor * 1000) / 10;
  }
  return valor;
}

export function categorizarFiO2(valorPorcentajeODecimal: number): string {
  const pct = normalizarFiO2Porcentaje(valorPorcentajeODecimal);
  if (pct <= 40) {
    return '<=0.40';
  }
  if (pct <= 60) {
    return '0.41-0.60';
  }
  return '>0.60';
}

export function calcularRelacionPaO2FiO2(
  pao2MmHg: number | null,
  fio2PorcentajeODecimal: number | null,
): number | null {
  if (
    pao2MmHg === null
    || fio2PorcentajeODecimal === null
    || !Number.isFinite(pao2MmHg)
    || !Number.isFinite(fio2PorcentajeODecimal)
  ) {
    return null;
  }
  const pct = normalizarFiO2Porcentaje(fio2PorcentajeODecimal);
  if (pao2MmHg < 20 || pao2MmHg > 700 || pct < 21 || pct > 100) {
    return null;
  }
  const fraccion = pct / 100;
  return Math.round(pao2MmHg / fraccion);
}

export function categorizarRelacionPaO2FiO2(pafi: number): string {
  if (pafi <= 100) {
    return '<=100';
  }
  if (pafi <= 200) {
    return '101-200';
  }
  if (pafi <= 300) {
    return '201-300';
  }
  return '>300';
}

export function categorizarPeep(cmH2O: number): string {
  if (cmH2O <= 0) {
    return 'SIN_PEEP';
  }
  if (cmH2O < 5) {
    return '<5';
  }
  if (cmH2O <= 10) {
    return '5-10';
  }
  return '>10';
}

export function categorizarPaquetesAnio(paquetesAnio: number): string {
  if (paquetesAnio <= 0) {
    return '0';
  }
  if (paquetesAnio < 20) {
    return '1-19';
  }
  if (paquetesAnio < 40) {
    return '20-39';
  }
  return '>=40';
}

export function categorizarDimeroD(
  valor: number,
  unidad: UnidadDimeroD,
): 'NORMAL' | 'ELEVADO' {
  if (unidad === 'mg_l_feu') {
    return valor >= 0.5 ? 'ELEVADO' : 'NORMAL';
  }
  if (unidad === 'ng_ml_ddu') {
    return valor >= 250 ? 'ELEVADO' : 'NORMAL';
  }
  return valor >= 500 ? 'ELEVADO' : 'NORMAL';
}

export function categorizarCapacidadVital(cvfPorcentaje: number): string {
  if (cvfPorcentaje >= 80) {
    return '>=80';
  }
  if (cvfPorcentaje >= 50) {
    return '50-79';
  }
  return '<50';
}

export function calcularWellsGuiado(
  respuestas: Record<string, RespuestaCriterioWells | undefined>,
): {
  completo: boolean;
  faltantes: number;
  puntaje: number | null;
  categoria: 'BAJA' | 'MODERADA' | 'ALTA' | null;
} {
  let faltantes = 0;
  let puntaje = 0;
  for (const crit of CRITERIOS_WELLS_DEFINICION) {
    const resp = respuestas[crit.id] ?? 'SIN_DATO';
    if (resp === 'SIN_DATO') {
      faltantes += 1;
    } else if (resp === 'SI') {
      puntaje += crit.puntos;
    }
  }
  if (faltantes > 0) {
    return {
      completo: false,
      faltantes,
      puntaje: null,
      categoria: null,
    };
  }
  const categoria: 'BAJA' | 'MODERADA' | 'ALTA' =
    puntaje < 2 ? 'BAJA' : puntaje <= 6 ? 'MODERADA' : 'ALTA';
  return {
    completo: true,
    faltantes: 0,
    puntaje,
    categoria,
  };
}

export function derivarVariablesBasicasDesdeConsulta(
  datosBasicos: DatosBasicosConsulta | null | undefined,
): Set<string> {
  const presentes = new Set<string>();
  if (!datosBasicos) {
    return presentes;
  }
  if (typeof datosBasicos.edad === 'number' && Number.isFinite(datosBasicos.edad) && datosBasicos.edad >= 0) {
    presentes.add('grupo_edad');
  }
  if (datosBasicos.sexo === 'M' || datosBasicos.sexo === 'F') {
    presentes.add('sexo_cat');
  }
  if (typeof datosBasicos.temperatura === 'number' && Number.isFinite(datosBasicos.temperatura)) {
    presentes.add('temperatura_cat');
  }
  if (typeof datosBasicos.saturacion_o2 === 'number' && Number.isFinite(datosBasicos.saturacion_o2)) {
    presentes.add('spo2_cat');
  }
  if (
    typeof datosBasicos.frecuencia_respiratoria === 'number'
    && Number.isFinite(datosBasicos.frecuencia_respiratoria)
    && datosBasicos.frecuencia_respiratoria >= 0
  ) {
    presentes.add('rr_cat');
  }
  if (
    typeof datosBasicos.frecuencia_cardiaca === 'number'
    && Number.isFinite(datosBasicos.frecuencia_cardiaca)
    && datosBasicos.frecuencia_cardiaca >= 0
  ) {
    presentes.add('fc_cat');
  }
  return presentes;
}

export function prepararPayloadEvidenciasAmpliadas(
  variables: RegistroVariablesAmpliadas,
  sintomasBase: readonly DatoSintomaItem[] = [],
): RegistroVariablesAmpliadas {
  const payload: RegistroVariablesAmpliadas = {};
  for (const [clave, valor] of Object.entries(variables)) {
    const entrada: EvidenciaAmpliadaValor = {
      estado: valor.estado,
      valor: valor.estado === 'valor_registrado' ? valor.valor : null,
    };
    if (valor.detalle !== undefined && valor.detalle !== null) {
      entrada.detalle = valor.detalle as DetalleEvidenciaAmpliada;
    }
    payload[clave] = entrada;
  }

  /*
   * Solo promovemos síntomas explícitamente marcados como presentes (presente === true)
   * si el especialista dejó la variable ampliada en 'no_evaluado'.
   * NUNCA convertimos síntomas no marcados (presente === false), 'no_disponible' ni
   * 'pendiente' en 'NO'.
   */
  const promotoresPositivos: { id: number; clave: string; valor: string }[] = [
    { id: 1, clave: 'tos_seca_cat', valor: 'SI' },
    { id: 2, clave: 'esputo_cat', valor: 'MUCOSO' },
    { id: 3, clave: 'disnea_cat', valor: 'LEVE' },
    { id: 4, clave: 'sibilancias_cat', valor: 'SI' },
    { id: 5, clave: 'dolor_toracico_cat', valor: 'SI' },
    { id: 7, clave: 'odinofagia_cat', valor: 'SI' },
    { id: 8, clave: 'disfonia_cat', valor: 'SI' },
    { id: 11, clave: 'fiebre_cat', valor: 'SI' },
    { id: 13, clave: 'fatiga_cat', valor: 'SI' },
    { id: 14, clave: 'mialgias_cat', valor: 'SI' },
    { id: 15, clave: 'cefalea_cat', valor: 'SI' },
  ];

  const presentesIds = new Set(sintomasBase.filter((s) => s.presente).map((s) => s.id));
  if (presentesIds.has(1) || presentesIds.has(2)) {
    if (payload['tos_cat']?.estado === 'no_evaluado') {
      payload['tos_cat'] = { estado: 'valor_registrado', valor: 'SI' };
    }
    if (payload['tipo_tos_cat']?.estado === 'no_evaluado') {
      payload['tipo_tos_cat'] = {
        estado: 'valor_registrado',
        valor: presentesIds.has(2) ? 'PRODUCTIVA' : 'SECA',
      };
    }
  }

  for (const p of promotoresPositivos) {
    if (presentesIds.has(p.id) && payload[p.clave]?.estado === 'no_evaluado') {
      payload[p.clave] = { estado: 'valor_registrado', valor: p.valor };
    }
  }

  return payload;
}

export function clasificarCompletitud(completitudFraccion: number): NivelCompletitudExperimental {
  if (completitudFraccion >= 0.8) {
    return 'interpretable';
  }
  if (completitudFraccion >= 0.5) {
    return 'incompleto';
  }
  return 'informacion_insuficiente';
}

export function calcularResumenCompletitudModelos(
  variables: RegistroVariablesAmpliadas,
  datosBasicos?: DatosBasicosConsulta | null,
): ResumenCompletitudModelo[] {
  const basicas = derivarVariablesBasicasDesdeConsulta(datosBasicos);
  return MODELOS_EXPERIMENTALES_CATALOGO.map((modelo) => {
    let validas = 0;
    for (const pred of modelo.predictores) {
      if (basicas.has(pred) || variableTieneDatoValido(variables[pred])) {
        validas += 1;
      }
    }
    const requeridas = modelo.predictores.length;
    const fraccion = requeridas > 0 ? validas / requeridas : 0;
    const porcentaje = Math.round(fraccion * 100);
    return {
      modeloId: modelo.modeloId,
      nombre: modelo.nombre,
      validas,
      requeridas,
      porcentaje,
      nivel: clasificarCompletitud(fraccion),
    };
  });
}

export function calcularEstadisticasCompletitudConsulta(
  variables: RegistroVariablesAmpliadas,
  datosBasicos?: DatosBasicosConsulta | null,
): EstadisticasCompletitudConsulta {
  const basicas = derivarVariablesBasicasDesdeConsulta(datosBasicos);
  let registradas = basicas.size;
  let evaluadas = basicas.size;
  let pendientes = 0;

  for (const def of CATALOGO_VARIABLES_AMPLIADAS) {
    const entrada = variables[def.clave];
    if (!entrada) {
      continue;
    }
    if (entrada.estado === 'pendiente') {
      pendientes += 1;
      continue;
    }
    if (entrada.estado === 'valor_registrado' && entrada.valor && entrada.valor.trim().length > 0) {
      registradas += 1;
      evaluadas += 1;
    } else if (entrada.estado === 'no_presente') {
      evaluadas += 1;
    }
  }

  const modelos = calcularResumenCompletitudModelos(variables, datosBasicos);
  let modelosInterpretables = 0;
  let modelosIncompletos = 0;
  let modelosInsuficientes = 0;

  for (const m of modelos) {
    if (m.nivel === 'interpretable') {
      modelosInterpretables += 1;
    } else if (m.nivel === 'incompleto') {
      modelosIncompletos += 1;
    } else {
      modelosInsuficientes += 1;
    }
  }

  return {
    variablesRegistradas: registradas,
    variablesEvaluadas: evaluadas,
    pruebasPendientes: pendientes,
    modelosInterpretables,
    modelosIncompletos,
    modelosInsuficientes,
    modelos,
  };
}

export function nombreModeloExperimental(modeloId: string): string {
  return MODELOS_EXPERIMENTALES_CATALOGO.find((m) => m.modeloId === modeloId)?.nombre ?? modeloId;
}

export function etiquetasModelosAsociados(modelos: readonly string[]): string {
  return modelos.map((id) => nombreModeloExperimental(id)).join(' · ');
}

export function nombreLegibleVariableAmpliada(clave: string): string {
  const especiales: Record<string, string> = {
    grupo_edad: 'Grupo de edad',
    sexo_cat: 'Sexo',
    temperatura_cat: 'Temperatura corporal',
    spo2_cat: 'Saturación O2 (SpO2)',
    rr_cat: 'Frecuencia respiratoria',
    fc_cat: 'Frecuencia cardíaca',
  };
  if (especiales[clave]) {
    return especiales[clave];
  }
  return CATALOGO_VARIABLES_AMPLIADAS.find((v) => v.clave === clave)?.nombreLegible ?? clave;
}
