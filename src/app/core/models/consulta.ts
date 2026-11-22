import type { Paciente } from '../../pages/pacientes/pacientes.service';
import type { ValorBinario } from '../utils/evidencias-bayesianas';
import type { EvidenciasBayesianas, RespuestaInferencia } from './diagnostico';

export type NivelPrioridad = 'baja' | 'moderada' | 'alta' | 'inmediata';

export type NivelConcordancia = 'coincide' | 'parcial' | 'no_coincide' | 'insuficiente';

export interface DatosSignosVitales {
  sistolica: number | null;
  diastolica: number | null;
  glucosa: number | null;
  temperatura: number | null;
  saturacion: number | null;
  frecuencia: number | null;
  frecuenciaRespiratoria: number | null;
}

export interface DatosAntecedentesRespiratorios {
  neumonia: ValorBinario;
  insuficienciaRespiratoria: ValorBinario;
  epoc: ValorBinario;
  asma: ValorBinario;
}

export interface DatoAlergia {
  agente: string;
  tipo: string;
  severidad: string;
}

export interface DatoEnfermedadCronica {
  nombre: string;
  anio: number | null;
}

export interface DatoMedicacion {
  nombre: string;
}

export interface DatosAntecedentes {
  respiratorios: DatosAntecedentesRespiratorios;
  alergias: DatoAlergia[];
  cronicas: DatoEnfermedadCronica[];
  medicacion: DatoMedicacion[];
}

export interface DatoSintomaItem {
  id: number;
  nombre: string;
  categoria: string;
  presente: boolean;
  intensidad: string;
  duracionDias: number | null;
}

export interface DatosSintomas {
  sintomas: DatoSintomaItem[];
}

export interface DatoEnfermedadItem {
  id: number;
  codigo: string;
  nombre: string;
  categoria: string;
  seleccionada: boolean;
}

export interface DatosEnfermedades {
  enfermedades: DatoEnfermedadItem[];
}

export interface EstadoSeccionesConsulta {
  signosVitales: boolean;
  antecedentes: boolean;
  sintomas: boolean;
  enfermedades: boolean;
}

export interface DatosFormularioConsulta {
  signosVitales: DatosSignosVitales;
  antecedentes: DatosAntecedentes;
  sintomas: DatosSintomas;
  enfermedades: DatosEnfermedades;
  seccionesGuardadas?: EstadoSeccionesConsulta;
}

export interface ResultadoDiagnosticoGuardado {
  paciente: Paciente;
  datosConsulta: DatosFormularioConsulta;
  evidenciasEnviadas: EvidenciasBayesianas;
  respuesta: RespuestaInferencia;
  fechaEvaluacion: string;
}

export interface ConclusionProfesional {
  diagnostico_principal: string;
  diagnosticos_secundarios: string[];
  concordancia: NivelConcordancia;
  prioridad: NivelPrioridad;
  observaciones: string;
  recomendaciones: string;
}

export interface SignosVitalesApiPayload {
  presion_sistolica: number;
  presion_diastolica: number;
  glucosa: number;
  temperatura: number;
  saturacion_o2: number | null;
  frecuencia_cardiaca: number | null;
  frecuencia_respiratoria: number | null;
}

export interface AntecedentesApiPayload {
  respiratorios: {
    neumonia: ValorBinario;
    insuficiencia_respiratoria: ValorBinario;
    epoc: ValorBinario;
    asma: ValorBinario;
  };
  alergias: DatoAlergia[];
  cronicas: DatoEnfermedadCronica[];
  medicacion: DatoMedicacion[];
}

export interface SintomaApiPayload {
  id: number | null;
  nombre: string;
  categoria: string | null;
  presente: boolean;
  intensidad: string | null;
  duracion_dias: number | null;
}

export interface EnfermedadApiPayload {
  id: number | null;
  codigo: string | null;
  nombre: string;
  categoria: string | null;
  seleccionada: boolean;
}

export interface ConsultaCompletaRequest {
  id_paciente: number;
  fecha_evaluacion: string;
  datos_consulta: {
    signos_vitales: SignosVitalesApiPayload;
    antecedentes: AntecedentesApiPayload;
    sintomas: SintomaApiPayload[];
    enfermedades: EnfermedadApiPayload[];
  };
  evidencias_modelo: EvidenciasBayesianas;
  resultado_probabilistico: RespuestaInferencia;
  conclusion_profesional: ConclusionProfesional;
}

export interface ConsultaCompletaResponse {
  id_consulta: number;
  mensaje: string;
  fecha_hora: string;
  id_paciente: number;
}

export interface ResumenConsultaHistorial {
  id_consulta: number;
  fecha_hora: string;
  id_paciente: number;
  paciente_nombre: string;
  paciente_dni: string;
  diagnostico_principal: string | null;
  condicion_principal_ranking: string | null;
  probabilidad_principal: number | null;
  prioridad: NivelPrioridad | string | null;
  concordancia: NivelConcordancia | string | null;
}

export interface RespuestaListaHistorial {
  total: number;
  salto: number;
  limite: number;
  items: ResumenConsultaHistorial[];
}

export interface DetalleConsultaHistorial {
  id_consulta: number;
  fecha_hora: string;
  paciente: {
    id_paciente: number;
    nombres: string;
    apellidos: string;
    num_dni: string;
    sexo: string;
    fecha_nacim: string;
  };
  especialista: {
    id_especialista: number;
    nombres: string;
    apellidos: string;
    colegiatura: string | null;
  };
  signos_vitales: SignosVitalesApiPayload;
  antecedentes: AntecedentesApiPayload;
  sintomas: SintomaApiPayload[];
  enfermedades: EnfermedadApiPayload[];
  evidencias_modelo: EvidenciasBayesianas;
  resultado_probabilistico: RespuestaInferencia;
  conclusion_profesional: ConclusionProfesional;
  version_modelos: string | null;
}
