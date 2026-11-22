import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import {
  NodoModeloAdmin,
  RespuestaSimulacionAdmin,
} from '../../../../core/models/admin-modelos';

@Component({
  selector: 'app-inspector-nodo',
  standalone: true,
  templateUrl: './inspector-nodo.html',
  styleUrl: './inspector-nodo.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InspectorNodoComponent {
  readonly nodo = input<NodoModeloAdmin | null>(null);
  readonly todosNodos = input<NodoModeloAdmin[]>([]);
  readonly simulacion = input<RespuestaSimulacionAdmin | null>(null);
  readonly modoSuperpuesto = input<boolean>(false);

  readonly verCpd = output<string>();
  readonly seleccionarRelacionado = output<string>();
  readonly cerrar = output<void>();

  readonly mapaNombres = computed(() => {
    const mapa = new Map<string, string>();
    for (const n of this.todosNodos()) {
      mapa.set(n.id, n.nombre_legible);
    }
    return mapa;
  });

  readonly estadoSimulacion = computed(() => {
    const actual = this.nodo();
    const sim = this.simulacion();
    if (!actual || !sim) return null;

    if (actual.id === sim.objetivo) {
      return {
        tipo: 'objetivo',
        texto: `Probabilidad estimada: ${sim.probabilidad_porcentaje.toFixed(2)}% (Presencia)`,
      };
    }

    if (actual.id in sim.evidencias_utilizadas) {
      return {
        tipo: 'usada',
        texto: `Evidencia utilizada: ${String(sim.evidencias_utilizadas[actual.id])}`,
      };
    }

    const descartada = sim.evidencias_descartadas.find(
      (item) => String(item.variable ?? '') === actual.id,
    );
    if (descartada) {
      return {
        tipo: 'descartada',
        texto: `Evidencia descartada: ${String(descartada.motivo ?? 'No aceptada por el modelo')}`,
      };
    }

    return {
      tipo: 'omitida',
      texto: 'Sin evidencia ingresada en esta simulación.',
    };
  });

  nombreLegible(id: string): string {
    return this.mapaNombres().get(id) ?? id;
  }
}
