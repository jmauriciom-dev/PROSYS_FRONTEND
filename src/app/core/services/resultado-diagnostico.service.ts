import { Injectable, signal } from '@angular/core';

import type { ResultadoDiagnosticoGuardado } from '../models/consulta';

export type { ResultadoDiagnosticoGuardado } from '../models/consulta';

const CLAVE_RESULTADO = 'prosys_resultado_diagnostico';

function esObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === 'object' && valor !== null;
}

function esResultadoValido(valor: unknown): valor is ResultadoDiagnosticoGuardado {
  if (!esObjeto(valor)) {
    return false;
  }

  const paciente = valor['paciente'];
  const datosConsulta = valor['datosConsulta'];
  const evidenciasEnviadas = valor['evidenciasEnviadas'];
  const respuesta = valor['respuesta'];
  const fechaEvaluacion = valor['fechaEvaluacion'];

  if (
    !esObjeto(paciente)
    || typeof paciente['id'] !== 'number'
    || !esObjeto(datosConsulta)
    || !esObjeto(datosConsulta['signosVitales'])
    || !esObjeto(datosConsulta['antecedentes'])
    || !esObjeto(datosConsulta['sintomas'])
    || !esObjeto(datosConsulta['enfermedades'])
    || !esObjeto(evidenciasEnviadas)
    || !esObjeto(respuesta)
    || !Array.isArray(respuesta['ranking_probabilistico'])
    || !esObjeto(respuesta['resultados'])
    || typeof fechaEvaluacion !== 'string'
  ) {
    return false;
  }

  return true;
}

@Injectable({
  providedIn: 'root',
})
export class ResultadoDiagnosticoService {
  private readonly resultadoSignal = signal<ResultadoDiagnosticoGuardado | null>(
    this.leerDesdeSessionStorage(),
  );

  readonly resultado = this.resultadoSignal.asReadonly();

  guardar(resultado: ResultadoDiagnosticoGuardado): void {
    this.resultadoSignal.set(resultado);

    try {
      sessionStorage.setItem(CLAVE_RESULTADO, JSON.stringify(resultado));
    } catch {
      /*
       * Si el navegador bloquea sessionStorage,
       * el resultado permanece en la señal
       * mientras la aplicación siga abierta.
       */
    }
  }

  obtener(): ResultadoDiagnosticoGuardado | null {
    return this.resultadoSignal();
  }

  limpiar(): void {
    this.resultadoSignal.set(null);

    try {
      sessionStorage.removeItem(CLAVE_RESULTADO);
    } catch {
      /*
       * No se requiere otra acción.
       */
    }
  }

  marcarConsultaExperimental(modeloId?: string): void {
    const actual = this.resultadoSignal();
    if (!actual) {
      return;
    }

    const previos = new Set(actual.modelosExperimentalesRevisados ?? []);
    if (modeloId) {
      previos.add(modeloId);
    }

    this.guardar({
      ...actual,
      consultoModelosExperimentales: true,
      modelosExperimentalesRevisados: Array.from(previos),
    });
  }

  private leerDesdeSessionStorage(): ResultadoDiagnosticoGuardado | null {
    try {
      const contenido = sessionStorage.getItem(CLAVE_RESULTADO);

      if (!contenido) {
        return null;
      }

      const parsed: unknown = JSON.parse(contenido);
      if (!esResultadoValido(parsed)) {
        sessionStorage.removeItem(CLAVE_RESULTADO);
        return null;
      }

      return parsed;
    } catch {
      return null;
    }
  }
}
