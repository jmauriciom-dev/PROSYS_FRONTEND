import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import {
  ResumenCatalogoModeloAdmin,
  TipoModeloCatalogoAdmin,
  traducirEtiquetaEstadoCorta,
} from '../../../../core/models/admin-modelos';

export type FiltroCategoriaNavegador = 'todos' | TipoModeloCatalogoAdmin;

interface GrupoCatalogoNavegador {
  tipo: TipoModeloCatalogoAdmin;
  titulo: string;
  items: ResumenCatalogoModeloAdmin[];
}

const ORDEN_GRUPOS: readonly { tipo: TipoModeloCatalogoAdmin; titulo: string }[] = [
  { tipo: 'clinico', titulo: 'Clínicos' },
  { tipo: 'sintetico_experimental', titulo: 'Sintéticos en mejora' },
  { tipo: 'epidemiologico', titulo: 'Epidemiológicos' },
  { tipo: 'experimental', titulo: 'Experimentales' },
  { tipo: 'bloqueado', titulo: 'Bloqueados' },
  { tipo: 'conceptual', titulo: 'Conceptuales' },
];

const OPCIONES_FILTRO: readonly { valor: FiltroCategoriaNavegador; etiqueta: string }[] = [
  { valor: 'todos', etiqueta: 'Todos' },
  { valor: 'clinico', etiqueta: 'Clínicos' },
  { valor: 'sintetico_experimental', etiqueta: 'Sintéticos en mejora' },
  { valor: 'epidemiologico', etiqueta: 'Epidemiológicos' },
  { valor: 'experimental', etiqueta: 'Experimentales' },
  { valor: 'bloqueado', etiqueta: 'Bloqueados' },
  { valor: 'conceptual', etiqueta: 'Conceptuales' },
];

@Component({
  selector: 'app-selector-modelo',
  standalone: true,
  imports: [],
  templateUrl: './selector-modelo.html',
  styleUrl: './selector-modelo.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SelectorModeloComponent {
  readonly modelos = input.required<ResumenCatalogoModeloAdmin[]>();
  readonly modeloSeleccionado = input<string | null>(null);
  readonly filtroCategoria = input<FiltroCategoriaNavegador>('todos');
  readonly busqueda = input<string>('');
  readonly conteosPorCategoria = input<Record<FiltroCategoriaNavegador, number>>({
    todos: 0,
    clinico: 0,
    epidemiologico: 0,
    experimental: 0,
    sintetico_experimental: 0,
    bloqueado: 0,
    conceptual: 0,
  });

  readonly seleccionar = output<string>();
  readonly cambiarFiltro = output<FiltroCategoriaNavegador>();
  readonly cambiarBusqueda = output<string>();

  readonly drawerMovilAbierto = signal<boolean>(false);

  /** Muestra únicamente 'Todos' y categorías con al menos 1 modelo real. */
  readonly filtrosVisibles = computed(() => {
    const conteos = this.conteosPorCategoria();
    return OPCIONES_FILTRO.filter(
      (opt) => opt.valor === 'todos' || (conteos[opt.valor] ?? 0) > 0,
    );
  });

  readonly modeloActivo = computed<ResumenCatalogoModeloAdmin | null>(() => {
    const clave = this.modeloSeleccionado();
    return this.modelos().find((m) => m.clave === clave) ?? null;
  });

  readonly modeloActivoNombre = computed<string>(() => {
    return this.modeloActivo()?.nombre ?? 'Seleccionar modelo';
  });

  readonly gruposVisibles = computed<GrupoCatalogoNavegador[]>(() => {
    const lista = this.modelos();
    const filtro = this.filtroCategoria();
    return ORDEN_GRUPOS.filter((g) => filtro === 'todos' || filtro === g.tipo)
      .map((g) => ({
        tipo: g.tipo,
        titulo: g.titulo,
        items: lista.filter((m) => m.tipo_categoria === g.tipo),
      }))
      .filter((g) => g.items.length > 0);
  });

  elegir(clave: string): void {
    this.seleccionar.emit(clave);
    this.drawerMovilAbierto.set(false);
  }

  onBuscarInput(evento: Event): void {
    const inputEl = evento.target as HTMLInputElement | null;
    this.cambiarBusqueda.emit(inputEl?.value ?? '');
  }

  limpiarBusqueda(): void {
    this.cambiarBusqueda.emit('');
  }

  nombreLimpio(modelo: ResumenCatalogoModeloAdmin): string {
    return modelo.nombre.replace(/\s*\(Sintético\)\s*$/i, '').trim() || modelo.nombre;
  }

  etiquetaCorta(tipo: TipoModeloCatalogoAdmin): string {
    return traducirEtiquetaEstadoCorta(tipo);
  }

  requiereAvisoEstructura(modelo: ResumenCatalogoModeloAdmin): boolean {
    return !modelo.tiene_pkl || !modelo.validado;
  }
}
