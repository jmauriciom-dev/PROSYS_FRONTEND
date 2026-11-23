import type {
  DatosBasicosConsulta,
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

export interface OpcionVariableAmpliada {
  valor: string;
  etiqueta: string;
}

export interface DefinicionVariableAmpliada {
  clave: string;
  nombreLegible: string;
  seccion: IdSeccionVariableAmpliada;
  compartida: boolean;
  permiteNoPresente: boolean;
  modelosAsociados: readonly string[];
  opciones: readonly OpcionVariableAmpliada[];
  ayuda?: string;
}

export interface SeccionVariablesAmpliadas {
  id: IdSeccionVariableAmpliada;
  titulo: string;
  descripcion: string;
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

export type RegistroVariablesAmpliadas = Record<string, EvidenciaAmpliadaValor>;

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
  // 1. Síntomas respiratorios (compartidas primero)
  {
    clave: 'tos_cat',
    nombreLegible: 'Tos',
    seccion: 'sintomas_respiratorios',
    compartida: true,
    permiteNoPresente: true,
    modelosAsociados: ['bronquitis_aguda', 'covid_19', 'influenza', 'derrame_pleural'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'disnea_cat',
    nombreLegible: 'Disnea',
    seccion: 'sintomas_respiratorios',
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
    compartida: true,
    permiteNoPresente: true,
    modelosAsociados: ['bronquitis_aguda', 'laringitis_aguda', 'covid_19', 'influenza', 'tuberculosis_pulmonar'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'dolor_toracico_cat',
    nombreLegible: 'Dolor torácico',
    seccion: 'sintomas_respiratorios',
    compartida: true,
    permiteNoPresente: true,
    modelosAsociados: ['bronquitis_aguda', 'cancer_pulmon'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'dolor_pleuritico_cat',
    nombreLegible: 'Dolor pleurítico',
    seccion: 'sintomas_respiratorios',
    compartida: true,
    permiteNoPresente: true,
    modelosAsociados: ['derrame_pleural', 'embolia_pulmonar'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'hemoptisis_cat',
    nombreLegible: 'Hemoptisis',
    seccion: 'sintomas_respiratorios',
    compartida: true,
    permiteNoPresente: true,
    modelosAsociados: ['cancer_pulmon', 'bronquiectasias', 'tuberculosis_pulmonar', 'embolia_pulmonar'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'fatiga_cat',
    nombreLegible: 'Fatiga o malestar general',
    seccion: 'sintomas_respiratorios',
    compartida: true,
    permiteNoPresente: true,
    modelosAsociados: ['covid_19', 'influenza'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'mialgias_cat',
    nombreLegible: 'Mialgias (dolor muscular)',
    seccion: 'sintomas_respiratorios',
    compartida: true,
    permiteNoPresente: true,
    modelosAsociados: ['covid_19', 'influenza'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'odinofagia_cat',
    nombreLegible: 'Odinofagia (dolor de garganta)',
    seccion: 'sintomas_respiratorios',
    compartida: true,
    permiteNoPresente: true,
    modelosAsociados: ['laringitis_aguda', 'influenza'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'tos_seca_cat',
    nombreLegible: 'Tos seca no productiva',
    seccion: 'sintomas_respiratorios',
    compartida: true,
    permiteNoPresente: true,
    modelosAsociados: ['laringitis_aguda', 'fibrosis_pulmonar'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'perdida_peso_cat',
    nombreLegible: 'Pérdida de peso no intencionada (>=5 %)',
    seccion: 'sintomas_respiratorios',
    compartida: true,
    permiteNoPresente: true,
    modelosAsociados: ['cancer_pulmon', 'tuberculosis_pulmonar'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'disfonia_cat',
    nombreLegible: 'Disfonía / ronquera',
    seccion: 'sintomas_respiratorios',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['laringitis_aguda'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'estridor_cat',
    nombreLegible: 'Estridor laríngeo',
    seccion: 'sintomas_respiratorios',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['laringitis_aguda'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'cefalea_cat',
    nombreLegible: 'Cefalea',
    seccion: 'sintomas_respiratorios',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['influenza'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'perdida_olfato_gusto_cat',
    nombreLegible: 'Anosmia o disgeusia (pérdida olfato/gusto)',
    seccion: 'sintomas_respiratorios',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['covid_19'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'sudoracion_nocturna_cat',
    nombreLegible: 'Sudoración nocturna',
    seccion: 'sintomas_respiratorios',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['tuberculosis_pulmonar'],
    opciones: OPCIONES_SI_NO,
  },

  // 2. Características y duración
  {
    clave: 'duracion_sintomas_cat',
    nombreLegible: 'Duración de síntomas agudos',
    seccion: 'caracteristicas_duracion',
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
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['influenza'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'disnea_subita_cat',
    nombreLegible: 'Disnea de inicio súbito',
    seccion: 'caracteristicas_duracion',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['embolia_pulmonar'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'disnea_cronica_cat',
    nombreLegible: 'Disnea progresiva crónica',
    seccion: 'caracteristicas_duracion',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['fibrosis_pulmonar'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'tos_mayor_2_semanas_cat',
    nombreLegible: 'Tos mayor de 2 semanas',
    seccion: 'caracteristicas_duracion',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['tuberculosis_pulmonar'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'tos_persistente_cat',
    nombreLegible: 'Tos persistente (>=3 semanas)',
    seccion: 'caracteristicas_duracion',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['cancer_pulmon'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'tos_cronica_cat',
    nombreLegible: 'Tos crónica (>=8 semanas)',
    seccion: 'caracteristicas_duracion',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['bronquiectasias'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'esputo_purulento_cat',
    nombreLegible: 'Esputo mucopurulento diario',
    seccion: 'caracteristicas_duracion',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['bronquiectasias'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'inicio_menor_7_dias_cat',
    nombreLegible: 'Empeoramiento agudo menor de 7 días',
    seccion: 'caracteristicas_duracion',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['sdra'],
    opciones: OPCIONES_SI_NO,
  },

  // 3. Antecedentes y factores de riesgo
  {
    clave: 'tabaquismo_cat',
    nombreLegible: 'Tabaquismo',
    seccion: 'antecedentes_riesgo',
    compartida: true,
    permiteNoPresente: true,
    modelosAsociados: ['bronquitis_aguda', 'cancer_pulmon'],
    opciones: [
      { valor: 'ACTIVO', etiqueta: 'Fumador activo' },
      { valor: 'EXFUMADOR', etiqueta: 'Exfumador' },
      { valor: 'NUNCA', etiqueta: 'Nunca fumó' },
    ],
  },
  {
    clave: 'exposicion_ocupacional_cat',
    nombreLegible: 'Exposición ocupacional inhalatoria (sílice, polvo, asbesto)',
    seccion: 'antecedentes_riesgo',
    compartida: true,
    permiteNoPresente: true,
    modelosAsociados: ['cancer_pulmon', 'fibrosis_pulmonar'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'paquetes_anio_cat',
    nombreLegible: 'Carga tabáquica (paquetes-año)',
    seccion: 'antecedentes_riesgo',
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
    clave: 'infeccion_respiratoria_previa_cat',
    nombreLegible: 'Infección respiratoria alta reciente',
    seccion: 'antecedentes_riesgo',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['laringitis_aguda'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'contacto_covid_cat',
    nombreLegible: 'Contacto estrecho COVID-19',
    seccion: 'antecedentes_riesgo',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['covid_19'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'vacunacion_covid_cat',
    nombreLegible: 'Vacunación COVID-19',
    seccion: 'antecedentes_riesgo',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['covid_19'],
    opciones: [
      { valor: 'COMPLETO', etiqueta: 'Esquema completo' },
      { valor: 'INCOMPLETO', etiqueta: 'Incompleto' },
      { valor: 'NO_VACUNADO', etiqueta: 'No vacunado' },
    ],
  },
  {
    clave: 'contacto_influenza_cat',
    nombreLegible: 'Contacto con síndrome gripal / influenza',
    seccion: 'antecedentes_riesgo',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['influenza'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'vacunacion_influenza_cat',
    nombreLegible: 'Vacunación estacional influenza',
    seccion: 'antecedentes_riesgo',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['influenza'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'antecedente_cancer_cat',
    nombreLegible: 'Antecedente personal o familiar de cáncer',
    seccion: 'antecedentes_riesgo',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['cancer_pulmon'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'antecedente_autoinmune_cat',
    nombreLegible: 'Enfermedad autoinmune / tejido conectivo',
    seccion: 'antecedentes_riesgo',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['fibrosis_pulmonar'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'infecciones_recurrentes_cat',
    nombreLegible: 'Infecciones broncopulmonares recurrentes',
    seccion: 'antecedentes_riesgo',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['bronquiectasias'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'antecedente_tuberculosis_cat',
    nombreLegible: 'Antecedente previo de tuberculosis',
    seccion: 'antecedentes_riesgo',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['bronquiectasias'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'contacto_tuberculosis_cat',
    nombreLegible: 'Contacto cercano con tuberculosis',
    seccion: 'antecedentes_riesgo',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['tuberculosis_pulmonar'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'inmunosupresion_cat',
    nombreLegible: 'Inmunosupresión',
    seccion: 'antecedentes_riesgo',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['tuberculosis_pulmonar'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'antecedente_cardiaco_cat',
    nombreLegible: 'Cardiopatía o insuficiencia cardíaca',
    seccion: 'antecedentes_riesgo',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['derrame_pleural'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'inmovilizacion_cat',
    nombreLegible: 'Inmovilización >=3 días o viaje prolongado',
    seccion: 'antecedentes_riesgo',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['embolia_pulmonar'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'cirugia_reciente_cat',
    nombreLegible: 'Cirugía mayor en últimas 4 semanas',
    seccion: 'antecedentes_riesgo',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['embolia_pulmonar'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'cancer_activo_cat',
    nombreLegible: 'Cáncer activo',
    seccion: 'antecedentes_riesgo',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['embolia_pulmonar'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'antecedente_tromboembolico_cat',
    nombreLegible: 'Antecedente de TVP o embolia pulmonar',
    seccion: 'antecedentes_riesgo',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['embolia_pulmonar'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'sepsis_neumonia_aspiracion_cat',
    nombreLegible: 'Desencadenante agudo (sepsis / neumonía / aspiración)',
    seccion: 'antecedentes_riesgo',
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
    nombreLegible: 'Causa precipitante aguda de deterioro ventilatorio',
    seccion: 'antecedentes_riesgo',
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

  // 4. Examen respiratorio
  {
    clave: 'crepitantes_cat',
    nombreLegible: 'Crepitantes pulmonares',
    seccion: 'examen_respiratorio',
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
    clave: 'sibilancias_cat',
    nombreLegible: 'Sibilancias',
    seccion: 'examen_respiratorio',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['bronquitis_aguda'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'hipocratismo_digital_cat',
    nombreLegible: 'Hipocratismo digital / acropaquias',
    seccion: 'examen_respiratorio',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['fibrosis_pulmonar'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'matidez_cat',
    nombreLegible: 'Matidez a la percusión torácica',
    seccion: 'examen_respiratorio',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['derrame_pleural'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'disminucion_murmullo_cat',
    nombreLegible: 'Disminución del murmullo vesicular',
    seccion: 'examen_respiratorio',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['derrame_pleural'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'signos_tvp_cat',
    nombreLegible: 'Signos clínicos de trombosis venosa profunda (TVP)',
    seccion: 'examen_respiratorio',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['embolia_pulmonar'],
    opciones: OPCIONES_SI_NO,
  },

  // 5. Pruebas auxiliares
  {
    clave: 'baciloscopia_cat',
    nombreLegible: 'Baciloscopía de esputo (BK)',
    seccion: 'pruebas_auxiliares',
    compartida: false,
    permiteNoPresente: false,
    modelosAsociados: ['tuberculosis_pulmonar'],
    opciones: [
      { valor: 'POSITIVA', etiqueta: 'Positiva' },
      { valor: 'NEGATIVA', etiqueta: 'Negativa' },
      { valor: 'NO_REALIZADA', etiqueta: 'No realizada' },
    ],
  },
  {
    clave: 'genexpert_cat',
    nombreLegible: 'GeneXpert MTB/RIF',
    seccion: 'pruebas_auxiliares',
    compartida: false,
    permiteNoPresente: false,
    modelosAsociados: ['tuberculosis_pulmonar'],
    opciones: [
      { valor: 'DETECTADO', etiqueta: 'Detectado' },
      { valor: 'NO_DETECTADO', etiqueta: 'No detectado' },
      { valor: 'NO_REALIZADA', etiqueta: 'No realizada' },
    ],
  },
  {
    clave: 'radiografia_tuberculosis_cat',
    nombreLegible: 'Radiografía de tórax (patrón tuberculosis)',
    seccion: 'pruebas_auxiliares',
    compartida: false,
    permiteNoPresente: false,
    modelosAsociados: ['tuberculosis_pulmonar'],
    opciones: [
      { valor: 'SUGESTIVA_TB', etiqueta: 'Sugestiva de TB' },
      { valor: 'NORMAL_NO_SUGESTIVA', etiqueta: 'Normal o no sugestiva' },
      { valor: 'NO_REALIZADA', etiqueta: 'No realizada' },
    ],
  },
  {
    clave: 'wells_cat',
    nombreLegible: 'Escala clínica de Wells (TEP)',
    seccion: 'pruebas_auxiliares',
    compartida: false,
    permiteNoPresente: false,
    modelosAsociados: ['embolia_pulmonar'],
    opciones: [
      { valor: 'BAJA', etiqueta: 'Probabilidad baja' },
      { valor: 'MODERADA', etiqueta: 'Probabilidad moderada' },
      { valor: 'ALTA', etiqueta: 'Probabilidad alta' },
    ],
  },
  {
    clave: 'dimero_d_cat',
    nombreLegible: 'Dímero D',
    seccion: 'pruebas_auxiliares',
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
    clave: 'angiotomografia_cat',
    nombreLegible: 'Angiotomografía pulmonar (AngioTC)',
    seccion: 'pruebas_auxiliares',
    compartida: false,
    permiteNoPresente: false,
    modelosAsociados: ['embolia_pulmonar'],
    opciones: [
      { valor: 'POSITIVA', etiqueta: 'Positiva para TEP' },
      { valor: 'NEGATIVA', etiqueta: 'Negativa' },
      { valor: 'NO_REALIZADA', etiqueta: 'No realizada' },
    ],
  },
  {
    clave: 'prueba_covid_cat',
    nombreLegible: 'Prueba COVID-19 (antígeno / PCR)',
    seccion: 'pruebas_auxiliares',
    compartida: false,
    permiteNoPresente: false,
    modelosAsociados: ['covid_19'],
    opciones: [
      { valor: 'POSITIVA', etiqueta: 'Positiva' },
      { valor: 'NEGATIVA', etiqueta: 'Negativa' },
      { valor: 'NO_REALIZADA', etiqueta: 'No realizada' },
    ],
  },
  {
    clave: 'prueba_influenza_cat',
    nombreLegible: 'Prueba de influenza',
    seccion: 'pruebas_auxiliares',
    compartida: false,
    permiteNoPresente: false,
    modelosAsociados: ['influenza'],
    opciones: [
      { valor: 'POSITIVA', etiqueta: 'Positiva' },
      { valor: 'NEGATIVA', etiqueta: 'Negativa' },
      { valor: 'NO_REALIZADA', etiqueta: 'No realizada' },
    ],
  },
  {
    clave: 'imagen_pulmon_cat',
    nombreLegible: 'Imagen pulmonar (Rx / TAC sospecha tumoral)',
    seccion: 'pruebas_auxiliares',
    compartida: false,
    permiteNoPresente: false,
    modelosAsociados: ['cancer_pulmon'],
    opciones: [
      { valor: 'NODULO_MASA', etiqueta: 'Nódulo o masa' },
      { valor: 'NORMAL', etiqueta: 'Normal' },
      { valor: 'NO_REALIZADA', etiqueta: 'No realizada' },
    ],
  },
  {
    clave: 'patron_espirometrico_cat',
    nombreLegible: 'Patrón espirométrico',
    seccion: 'pruebas_auxiliares',
    compartida: false,
    permiteNoPresente: false,
    modelosAsociados: ['fibrosis_pulmonar'],
    opciones: [
      { valor: 'RESTRICTIVO', etiqueta: 'Restrictivo' },
      { valor: 'OBSTRUCTIVO', etiqueta: 'Obstructivo' },
      { valor: 'NORMAL', etiqueta: 'Normal' },
      { valor: 'NO_REALIZADA', etiqueta: 'No realizada' },
    ],
  },
  {
    clave: 'capacidad_vital_cat',
    nombreLegible: 'Capacidad vital forzada (CVF %)',
    seccion: 'pruebas_auxiliares',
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
    clave: 'tcar_cat',
    nombreLegible: 'TCAR de tórax (alta resolución)',
    seccion: 'pruebas_auxiliares',
    compartida: false,
    permiteNoPresente: false,
    modelosAsociados: ['fibrosis_pulmonar'],
    opciones: [
      { valor: 'FIBROSIS_TIPICA', etiqueta: 'Fibrosis típica' },
      { valor: 'INDETERMINADO', etiqueta: 'Indeterminado' },
      { valor: 'SIN_FIBROSIS', etiqueta: 'Sin fibrosis' },
      { valor: 'NO_REALIZADA', etiqueta: 'No realizada' },
    ],
  },
  {
    clave: 'tac_bronquiectasias_cat',
    nombreLegible: 'TAC de tórax (bronquiectasias)',
    seccion: 'pruebas_auxiliares',
    compartida: false,
    permiteNoPresente: false,
    modelosAsociados: ['bronquiectasias'],
    opciones: [
      { valor: 'COMPATIBLE', etiqueta: 'Compatible' },
      { valor: 'NEGATIVO', etiqueta: 'Negativo' },
      { valor: 'NO_REALIZADA', etiqueta: 'No realizada' },
    ],
  },
  {
    clave: 'radiografia_derrame_cat',
    nombreLegible: 'Radiografía de tórax (derrame)',
    seccion: 'pruebas_auxiliares',
    compartida: false,
    permiteNoPresente: false,
    modelosAsociados: ['derrame_pleural'],
    opciones: [
      { valor: 'DERRAME_PROBABLE', etiqueta: 'Derrame probable' },
      { valor: 'SIN_DERRAME', etiqueta: 'Sin derrame' },
      { valor: 'NO_REALIZADA', etiqueta: 'No realizada' },
    ],
  },
  {
    clave: 'ecografia_pleural_cat',
    nombreLegible: 'Ecografía pleural',
    seccion: 'pruebas_auxiliares',
    compartida: false,
    permiteNoPresente: false,
    modelosAsociados: ['derrame_pleural'],
    opciones: [
      { valor: 'POSITIVA', etiqueta: 'Positiva' },
      { valor: 'NEGATIVA', etiqueta: 'Negativa' },
      { valor: 'NO_REALIZADA', etiqueta: 'No realizada' },
    ],
  },
  {
    clave: 'liquido_pleural_cat',
    nombreLegible: 'Estudio de líquido pleural',
    seccion: 'pruebas_auxiliares',
    compartida: false,
    permiteNoPresente: false,
    modelosAsociados: ['derrame_pleural'],
    opciones: [
      { valor: 'EXUDADO', etiqueta: 'Exudado' },
      { valor: 'TRASUDADO', etiqueta: 'Trasudado' },
      { valor: 'NO_REALIZADO', etiqueta: 'No realizado' },
    ],
  },

  // 6. Variables críticas
  {
    clave: 'pao2_cat',
    nombreLegible: 'PaO2 arterial (mmHg)',
    seccion: 'variables_criticas',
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
    nombreLegible: 'FiO2 administrada',
    seccion: 'variables_criticas',
    compartida: false,
    permiteNoPresente: false,
    modelosAsociados: ['sdra'],
    opciones: [
      { valor: '<=0.40', etiqueta: '0.40 o menor' },
      { valor: '0.41-0.60', etiqueta: '0.41 a 0.60' },
      { valor: '>0.60', etiqueta: 'Mayor de 0.60' },
    ],
  },
  {
    clave: 'relacion_pao2_fio2_cat',
    nombreLegible: 'Relación PaO2/FiO2',
    seccion: 'variables_criticas',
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
    nombreLegible: 'PEEP aplicada (cmH2O)',
    seccion: 'variables_criticas',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['sdra'],
    opciones: [
      { valor: '<5', etiqueta: 'Menor de 5 cmH2O' },
      { valor: '5-10', etiqueta: '5 a 10 cmH2O' },
      { valor: '>10', etiqueta: 'Mayor de 10 cmH2O' },
      { valor: 'SIN_PEEP', etiqueta: 'Sin PEEP' },
    ],
  },
  {
    clave: 'opacidades_bilaterales_cat',
    nombreLegible: 'Opacidades pulmonares bilaterales',
    seccion: 'variables_criticas',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['sdra'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'edema_no_cardiogenico_cat',
    nombreLegible: 'Edema pulmonar no cardiogénico',
    seccion: 'variables_criticas',
    compartida: false,
    permiteNoPresente: false,
    modelosAsociados: ['sdra'],
    opciones: [
      { valor: 'NO_CARDIOGENICO', etiqueta: 'No cardiogénico confirmado' },
      { valor: 'CARDIOGENICO_PROBABLE', etiqueta: 'Cardiogénico probable' },
      { valor: 'NO_EVALUADO', etiqueta: 'No evaluado en imagen/eco' },
    ],
  },
  {
    clave: 'ventilacion_cat',
    nombreLegible: 'Modalidad de ventilación (SDRA)',
    seccion: 'variables_criticas',
    compartida: false,
    permiteNoPresente: false,
    modelosAsociados: ['sdra'],
    opciones: [
      { valor: 'ESPONTANEA', etiqueta: 'Espontánea' },
      { valor: 'NO_INVASIVA', etiqueta: 'Ventilación no invasiva' },
      { valor: 'INVASIVA', etiqueta: 'Ventilación mecánica invasiva' },
    ],
  },
  {
    clave: 'apnea_cat',
    nombreLegible: 'Apnea o esfuerzo agónico',
    seccion: 'variables_criticas',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['paro_respiratorio'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'nivel_conciencia_cat',
    nombreLegible: 'Nivel de conciencia (AVPU)',
    seccion: 'variables_criticas',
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
    clave: 'cianosis_cat',
    nombreLegible: 'Cianosis central o periférica',
    seccion: 'variables_criticas',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['paro_respiratorio'],
    opciones: OPCIONES_SI_NO,
  },
  {
    clave: 'pulso_cat',
    nombreLegible: 'Pulso arterial central',
    seccion: 'variables_criticas',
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
    clave: 'ventilacion_asistida_cat',
    nombreLegible: 'Ventilación asistida inmediata',
    seccion: 'variables_criticas',
    compartida: false,
    permiteNoPresente: true,
    modelosAsociados: ['paro_respiratorio'],
    opciones: OPCIONES_SI_NO,
  },
];

export const VARIABLES_NO_EVALUADAS_ESTADOS: readonly EstadoVariableAmpliada[] = [
  'no_evaluado',
  'no_disponible',
];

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
      base[clave] = {
        estado: valor.estado,
        valor: valor.valor ?? null,
      };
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
    payload[clave] = {
      estado: valor.estado,
      valor: valor.estado === 'valor_registrado' ? valor.valor : null,
    };
  }

  /*
   * Solo promovemos síntomas explícitamente marcados como presentes (presente === true)
   * si el especialista dejó la variable ampliada en 'no_evaluado'.
   * NUNCA convertimos síntomas no marcados (presente === false) en 'NO'.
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
