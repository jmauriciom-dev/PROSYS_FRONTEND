import type {
  ConclusionProfesional,
  DetalleConsultaHistorial,
} from '../models/consulta';

export interface ResumenConsultaPaciente {
  idConsulta: number;
  fechaHora: string;
  diagnosticoAprobado: string;
  diagnosticosSecundarios: string[];
  prioridad: string;
  observaciones: string;
  recomendaciones: string;
}

/**
 * Construye una proyección segura destinada al paciente siguiendo estrictamente
 * las reglas de presentación por rol:
 * - No expone métricas sintéticas.
 * - No expone probabilidades experimentales sin interpretación profesional.
 * - No expone detalles de entrenamiento (SHA, CPD, version_generador, PKL).
 * - Muestra únicamente la conclusión aprobada por el especialista.
 */
export function construirResumenParaPaciente(
  detalle: Pick<DetalleConsultaHistorial, 'id_consulta' | 'fecha_hora'> & {
    conclusion_profesional: ConclusionProfesional;
  },
): ResumenConsultaPaciente {
  const c = detalle.conclusion_profesional;
  return {
    idConsulta: detalle.id_consulta,
    fechaHora: detalle.fecha_hora,
    diagnosticoAprobado: c.diagnostico_principal,
    diagnosticosSecundarios: [...(c.diagnosticos_secundarios ?? [])],
    prioridad: c.prioridad,
    observaciones: c.observaciones,
    recomendaciones: c.recomendaciones,
  };
}
