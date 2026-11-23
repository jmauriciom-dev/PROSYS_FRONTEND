import { DecimalPipe, KeyValuePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  input,
  output,
} from '@angular/core';
import { FormControl, FormRecord, ReactiveFormsModule } from '@angular/forms';
import {
  CategoriaNodo,
  DetalleEstructuraModeloAdmin,
  RespuestaSimulacionAdmin,
  VISUAL_CATEGORIA_NODO,
} from '../../../../core/models/admin-modelos';

@Component({
  selector: 'app-simulador-modelo',
  standalone: true,
  imports: [ReactiveFormsModule, DecimalPipe, KeyValuePipe],
  templateUrl: './simulador-modelo.html',
  styleUrl: './simulador-modelo.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SimuladorModeloComponent {
  readonly detalle = input.required<DetalleEstructuraModeloAdmin>();
  readonly simulacion = input<RespuestaSimulacionAdmin | null>(null);
  readonly cargando = input<boolean>(false);
  readonly error = input<string | null>(null);

  readonly ejecutar = output<Record<string, string>>();
  readonly limpiar = output<void>();
  readonly irAlGrafo = output<void>();

  readonly form = new FormRecord<FormControl<string>>({});

  readonly nodosEvidencia = computed(() =>
    this.detalle().nodos.filter((n) => !n.es_objetivo),
  );

  private ultimaClave: string | null = null;

  constructor() {
    effect(() => {
      const modelo = this.detalle();
      if (this.ultimaClave === modelo.clave) {
        return;
      }
      this.ultimaClave = modelo.clave;

      for (const clave of Object.keys(this.form.controls)) {
        this.form.removeControl(clave);
      }

      for (const nodo of modelo.nodos) {
        if (!nodo.es_objetivo) {
          this.form.addControl(
            nodo.id,
            new FormControl<string>('', { nonNullable: true }),
          );
        }
      }
    });
  }

  colorCategoria(cat: CategoriaNodo): string {
    return (VISUAL_CATEGORIA_NODO[cat] ?? VISUAL_CATEGORIA_NODO.otra).acento;
  }

  enviarSimulacion(): void {
    const raw = this.form.getRawValue();
    const evidencias: Record<string, string> = {};
    for (const [clave, valor] of Object.entries(raw)) {
      if (valor !== '') {
        evidencias[clave] = valor;
      }
    }
    this.ejecutar.emit(evidencias);
  }

  limpiarFormulario(): void {
    for (const clave of Object.keys(this.form.controls)) {
      this.form.controls[clave].setValue('');
    }
    this.limpiar.emit();
  }

  porcentajeAusencia(sim: RespuestaSimulacionAdmin): number {
    return Math.max(0, sim.probabilidad_ausencia * 100);
  }

  porcentajeBarra(valor: number): number {
    return Math.max(0, Math.min(100, valor));
  }
}
