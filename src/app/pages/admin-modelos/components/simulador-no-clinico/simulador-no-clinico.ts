import { DecimalPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  input,
  output,
} from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import {
  CategoriaNodo,
  DetalleCatalogoModeloAdmin,
  NodoModeloAdmin,
  RespuestaSimulacionCatalogoAdmin,
  VISUAL_CATEGORIA_NODO,
} from '../../../../core/models/admin-modelos';

@Component({
  selector: 'app-simulador-no-clinico',
  standalone: true,
  imports: [ReactiveFormsModule, DecimalPipe],
  templateUrl: './simulador-no-clinico.html',
  styleUrl: './simulador-no-clinico.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SimuladorNoClinicoComponent {
  readonly detalle = input.required<DetalleCatalogoModeloAdmin>();
  readonly simulando = input<boolean>(false);
  readonly simulacion = input<RespuestaSimulacionCatalogoAdmin | null>(null);
  readonly error = input<string | null>(null);

  readonly simular = output<Record<string, string>>();
  readonly verEnGrafo = output<void>();

  readonly nodosEvidencia = computed<NodoModeloAdmin[]>(() => {
    const det = this.detalle();
    return det.nodos.filter((n) => !n.es_objetivo && n.id !== det.objetivo);
  });

  readonly esSintetico = computed<boolean>(
    () => this.detalle().tipo_categoria === 'sintetico_experimental',
  );

  formulario = new FormGroup<Record<string, FormControl<string>>>({});

  constructor() {
    effect(() => {
      const nodos = this.nodosEvidencia();
      const grupo: Record<string, FormControl<string>> = {};
      for (const nodo of nodos) {
        grupo[nodo.id] = new FormControl<string>('', { nonNullable: true });
      }
      this.formulario = new FormGroup(grupo);
    });
  }

  readonly evidenciasUtilizadasLista = computed(() => {
    const sim = this.simulacion();
    if (!sim) return [];
    return Object.entries(sim.evidencias_utilizadas).map(([variable, valor]) => ({
      variable,
      valor,
    }));
  });

  readonly evidenciasDescartadasLista = computed(() => {
    const sim = this.simulacion();
    if (!sim) return [];
    return Object.entries(sim.evidencias_descartadas).map(([variable, valor]) => ({
      variable,
      valor: String(valor),
    }));
  });

  colorCategoria(cat: CategoriaNodo): string {
    return (VISUAL_CATEGORIA_NODO[cat] ?? VISUAL_CATEGORIA_NODO.otra).acento;
  }

  porcentajeBarra(valor: number): number {
    return Math.max(0, Math.min(100, valor));
  }

  ejecutar(): void {
    const raw = this.formulario.getRawValue();
    const evidencias: Record<string, string> = {};
    for (const [k, v] of Object.entries(raw)) {
      if (v !== null && v !== undefined && v !== '') {
        evidencias[k] = v;
      }
    }
    this.simular.emit(evidencias);
  }

  limpiar(): void {
    const patch: Record<string, string> = {};
    for (const key of Object.keys(this.formulario.controls)) {
      patch[key] = '';
    }
    this.formulario.patchValue(patch);
  }
}
