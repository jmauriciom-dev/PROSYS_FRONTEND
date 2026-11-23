import { DecimalPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  input,
  output,
  signal,
} from '@angular/core';
import {
  CategoriaNodo,
  NodoModeloAdmin,
  TablaCpdAdmin,
  VISUAL_CATEGORIA_NODO,
} from '../../../../core/models/admin-modelos';

@Component({
  selector: 'app-tabla-cpd',
  standalone: true,
  imports: [DecimalPipe],
  templateUrl: './tabla-cpd.html',
  styleUrl: './tabla-cpd.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TablaCpdComponent {
  readonly nodos = input.required<NodoModeloAdmin[]>();
  readonly nodoSeleccionado = input<string | null>(null);
  readonly cpd = input<TablaCpdAdmin | null>(null);
  readonly cargando = input<boolean>(false);
  readonly error = input<string | null>(null);

  readonly cambiarNodo = output<string>();

  readonly columnasPorPagina = 16;
  readonly paginaActual = signal<number>(0);
  readonly mensajeCopia = signal<string | null>(null);

  readonly totalColumnas = computed(() => this.cpd()?.columnas_tabla.length ?? 0);

  readonly totalPaginas = computed(() =>
    Math.max(1, Math.ceil(this.totalColumnas() / this.columnasPorPagina)),
  );

  readonly columnasVisibles = computed(() => {
    const tabla = this.cpd();
    if (!tabla) return [];
    const inicio = this.paginaActual() * this.columnasPorPagina;
    return tabla.columnas_tabla.slice(inicio, inicio + this.columnasPorPagina);
  });

  constructor() {
    effect(() => {
      this.cpd();
      this.paginaActual.set(0);
      this.mensajeCopia.set(null);
    });
  }

  colorCategoria(cat: CategoriaNodo): string {
    return (VISUAL_CATEGORIA_NODO[cat] ?? VISUAL_CATEGORIA_NODO.otra).acento;
  }

  fondoCeldaProb(valor: number): string {
    const seguro = Math.max(0, Math.min(1, Number.isFinite(valor) ? valor : 0));
    if (seguro < 0.05) return 'transparent';
    const alpha = (0.04 + seguro * 0.14).toFixed(3);
    return `rgba(24, 87, 181, ${alpha})`;
  }

  onSeleccionarNodo(evento: Event): void {
    const select = evento.target as HTMLSelectElement | null;
    if (select?.value) {
      this.cambiarNodo.emit(select.value);
    }
  }

  elegirNodoPill(nodoId: string): void {
    if (nodoId !== this.nodoSeleccionado()) {
      this.cambiarNodo.emit(nodoId);
    }
  }

  paginaAnterior(): void {
    this.paginaActual.update((p) => Math.max(0, p - 1));
  }

  paginaSiguiente(): void {
    this.paginaActual.update((p) => Math.min(this.totalPaginas() - 1, p + 1));
  }

  async copiarJson(): Promise<void> {
    const tabla = this.cpd();
    if (!tabla) return;
    const texto = JSON.stringify(tabla, null, 2);
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(texto);
        this.mensajeCopia.set('JSON copiado al portapapeles.');
      } else {
        this.mensajeCopia.set('Portapapeles no disponible; utiliza Descargar JSON.');
      }
    } catch {
      this.mensajeCopia.set('No se pudo copiar automáticamente; utiliza Descargar JSON.');
    }
  }

  descargarJson(): void {
    const tabla = this.cpd();
    if (!tabla || typeof document === 'undefined') return;
    const texto = JSON.stringify(tabla, null, 2);
    const blob = new Blob([texto], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const enlace = document.createElement('a');
    enlace.href = url;
    enlace.download = `cpd_${tabla.enfermedad}_${tabla.variable}.json`;
    enlace.click();
    URL.revokeObjectURL(url);
  }
}
