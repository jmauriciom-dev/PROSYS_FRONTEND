import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';
import type {
  ResultadoExperimentalConsulta,
  ValorEvidencia,
} from '../../../../core/models/diagnostico';
import {
  nombreLegibleVariableAmpliada,
} from '../../../../core/utils/variables-ampliadas';
import type { FiltroExperimental } from '../../diagnostico';

export interface ConteosExperimentales {
  todos: number;
  interpretables: number;
  incompletos: number;
  informacion_insuficiente: number;
}

@Component({
  selector: 'app-modelos-experimentales-mejora',
  standalone: true,
  imports: [],
  templateUrl: './modelos-experimentales-mejora.html',
  styleUrl: './modelos-experimentales-mejora.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ModelosExperimentalesMejoraComponent {
  readonly modelos = input.required<ResultadoExperimentalConsulta[]>();
  readonly conteos = input.required<ConteosExperimentales>();
  readonly filtro = input.required<FiltroExperimental>();
  readonly advertencia = input.required<string>();
  readonly detallesAbiertos = input.required<Record<string, boolean>>();

  readonly cambiarFiltro = output<FiltroExperimental>();
  readonly alternarDetalle = output<string>();

  esInsuficiente(item: ResultadoExperimentalConsulta): boolean {
    return (
      item.completitud_evidencias < 0.5
      || item.nivel_completitud === 'informacion_insuficiente'
      || item.probabilidad_porcentaje === null
    );
  }

  porcentajeCompletitud(item: ResultadoExperimentalConsulta): number {
    return Math.round((item.completitud_evidencias ?? 0) * 100);
  }

  detalleAbierto(modeloId: string): boolean {
    return this.detallesAbiertos()[modeloId] ?? false;
  }

  evidenciasUtilizadas(
    item: ResultadoExperimentalConsulta,
  ): { variable: string; valor: ValorEvidencia }[] {
    return Object.entries(item.evidencias_utilizadas || {}).map(([variable, valor]) => ({
      variable: nombreLegibleVariableAmpliada(variable),
      valor,
    }));
  }

  evidenciasFaltantes(item: ResultadoExperimentalConsulta): string[] {
    return (item.evidencias_faltantes || []).map((v) => nombreLegibleVariableAmpliada(v));
  }
}
