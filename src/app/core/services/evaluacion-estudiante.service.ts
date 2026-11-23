import { Injectable, signal } from '@angular/core';
import type { RespuestaInferencia } from '../models/diagnostico';

@Injectable({ providedIn: 'root' })
export class EvaluacionEstudianteService {
  readonly resultado = signal<RespuestaInferencia | null>(null);

  limpiar(): void {
    this.resultado.set(null);
  }
}
