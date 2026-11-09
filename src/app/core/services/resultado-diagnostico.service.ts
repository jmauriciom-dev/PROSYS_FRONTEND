import {
  Injectable,
  signal,
} from '@angular/core';

import type {
  RespuestaInferencia,
} from '../models/diagnostico';

import type {
  Paciente,
} from '../../pages/pacientes/pacientes.service';


export interface ResultadoDiagnosticoGuardado {
  paciente: Paciente;
  respuesta: RespuestaInferencia;
  fechaEvaluacion: string;
}


const CLAVE_RESULTADO = (
  'prosys_resultado_diagnostico'
);


@Injectable({
  providedIn: 'root',
})
export class ResultadoDiagnosticoService {
  private readonly resultadoSignal = signal<
    ResultadoDiagnosticoGuardado | null
  >(
    this.leerDesdeSessionStorage(),
  );

  readonly resultado = (
    this.resultadoSignal.asReadonly()
  );


  guardar(
    resultado: ResultadoDiagnosticoGuardado,
  ): void {
    this.resultadoSignal.set(
      resultado,
    );

    try {
      sessionStorage.setItem(
        CLAVE_RESULTADO,
        JSON.stringify(resultado),
      );
    }
    catch {
      /*
       * Si el navegador bloquea sessionStorage,
       * el resultado permanece en la señal
       * mientras la aplicación siga abierta.
       */
    }
  }


  obtener():
    ResultadoDiagnosticoGuardado | null {
    return this.resultadoSignal();
  }


  limpiar(): void {
    this.resultadoSignal.set(null);

    try {
      sessionStorage.removeItem(
        CLAVE_RESULTADO,
      );
    }
    catch {
      /*
       * No se requiere otra acción.
       */
    }
  }


  private leerDesdeSessionStorage():
    ResultadoDiagnosticoGuardado | null {
    try {
      const contenido = (
        sessionStorage.getItem(
          CLAVE_RESULTADO,
        )
      );

      if (!contenido) {
        return null;
      }

      return JSON.parse(
        contenido,
      ) as ResultadoDiagnosticoGuardado;
    }
    catch {
      return null;
    }
  }
}
