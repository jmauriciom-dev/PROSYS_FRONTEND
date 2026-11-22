import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  HostListener,
  inject,
  input,
  OnDestroy,
  output,
  signal,
  viewChild,
} from '@angular/core';
import cytoscape, { Core, ElementDefinition, LayoutOptions } from 'cytoscape';
import {
  DetalleEstructuraModeloAdmin,
  NodoModeloAdmin,
  RespuestaSimulacionAdmin,
  TipoLayoutGrafo,
} from '../../../../core/models/admin-modelos';
import { MainLayoutComponent } from '../../../../layout/main-layout/main-layout';

const PREFIJO_CATEGORIA: Record<string, string> = {
  objetivo: 'OBJ',
  demografica: 'DEM',
  sintoma: 'SIN',
  signo_vital: 'SIG',
  antecedente: 'ANT',
  otra: 'OTR',
};

@Component({
  selector: 'app-grafo-bayesiano',
  standalone: true,
  templateUrl: './grafo-bayesiano.html',
  styleUrl: './grafo-bayesiano.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GrafoBayesianoComponent implements OnDestroy {
  readonly detalle = input.required<DetalleEstructuraModeloAdmin>();
  readonly nodoSeleccionado = input<string | null>(null);
  readonly simulacion = input<RespuestaSimulacionAdmin | null>(null);
  readonly modoEnfoque = input<boolean>(false);
  readonly inspectorAbierto = input<boolean>(false);
  readonly navegadorOculto = input<boolean>(false);

  readonly seleccionarNodo = output<string>();
  readonly alternarEnfoque = output<void>();

  readonly layoutActual = signal<TipoLayoutGrafo>('breadthfirst');
  readonly mostrarListaAccesible = signal<boolean>(false);
  readonly filtroTextoNodo = signal<string>('');

  readonly esRedCompacta = computed<boolean>(() => this.detalle().nodos.length <= 5);

  private readonly mainLayout = inject(MainLayoutComponent, { optional: true });
  private readonly cyContainer = viewChild<ElementRef<HTMLDivElement>>('cyContainer');
  private cy: Core | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private ultimaClaveModelo: string | null = null;
  private ultimoLayoutAplicado: TipoLayoutGrafo | null = null;
  private ultimoEstadoViewport = '';
  private ultimoAnchoContenedor: number | null = null;
  private ultimoAltoContenedor: number | null = null;
  private rafReajusteId: number | null = null;
  private timerReajusteId: ReturnType<typeof setTimeout> | null = null;

  readonly nombresPorId = computed(() => {
    const mapa = new Map<string, string>();
    for (const n of this.detalle().nodos) {
      mapa.set(n.id, n.nombre_legible);
    }
    return mapa;
  });

  readonly nodosListaAccesible = computed(() => {
    const termino = this.filtroTextoNodo().trim().toLowerCase();
    const nodos = this.detalle().nodos;
    if (!termino) return nodos;
    return nodos.filter(
      (n) =>
        n.nombre_legible.toLowerCase().includes(termino) ||
        n.id.toLowerCase().includes(termino) ||
        n.etiqueta_categoria.toLowerCase().includes(termino),
    );
  });

  readonly nodosDescartadosSet = computed(() => {
    const sim = this.simulacion();
    const set = new Set<string>();
    if (!sim) return set;
    for (const item of sim.evidencias_descartadas) {
      if (item.variable) {
        set.add(String(item.variable));
      }
    }
    return set;
  });

  constructor() {
    effect(() => {
      const containerRef = this.cyContainer();
      const modelo = this.detalle();
      const layout = this.layoutActual();
      const seleccionado = this.nodoSeleccionado();
      const sim = this.simulacion();

      if (!containerRef) {
        return;
      }

      const necesitaReconstruirGrafo =
        !this.cy || this.ultimaClaveModelo !== modelo.clave;

      const layoutPrincipalContraido = this.mainLayout?.layoutContraido() ?? false;
      const estadoViewport = `${this.modoEnfoque()}|${this.inspectorAbierto()}|${this.navegadorOculto()}|${layoutPrincipalContraido}`;

      if (necesitaReconstruirGrafo) {
        this.inicializarGrafo(containerRef.nativeElement, modelo, layout);
        this.ultimaClaveModelo = modelo.clave;
        this.ultimoLayoutAplicado = layout;
        this.ultimoEstadoViewport = estadoViewport;
      } else if (this.ultimoLayoutAplicado !== layout) {
        this.aplicarLayout(layout);
        this.ultimoLayoutAplicado = layout;
      }

      if (!necesitaReconstruirGrafo && this.ultimoEstadoViewport !== estadoViewport) {
        this.ultimoEstadoViewport = estadoViewport;
        this.programarReajuste();
      }

      this.actualizarEstilosDinamicos(modelo, seleccionado, sim);
    });
  }

  @HostListener('window:resize')
  @HostListener('window:orientationchange')
  onCambioVentana(): void {
    this.programarReajuste();
  }

  ngOnDestroy(): void {
    this.destruirInstancia();
  }

  cambiarLayout(layout: TipoLayoutGrafo): void {
    this.layoutActual.set(layout);
  }

  onLayoutSelect(evento: Event): void {
    const select = evento.target as HTMLSelectElement | null;
    const valor = select?.value as TipoLayoutGrafo | undefined;
    if (valor === 'breadthfirst' || valor === 'cose' || valor === 'circle') {
      this.cambiarLayout(valor);
    }
  }

  onFiltroTextoInput(evento: Event): void {
    const input = evento.target as HTMLInputElement | null;
    this.filtroTextoNodo.set(input?.value ?? '');
  }

  zoomIn(): void {
    if (!this.cy) return;
    const nuevoZoom = Math.min(this.cy.zoom() * 1.2, 2.5);
    this.cy.zoom(nuevoZoom);
    this.cy.center();
  }

  zoomOut(): void {
    if (!this.cy) return;
    const nuevoZoom = Math.max(this.cy.zoom() * 0.82, 0.35);
    this.cy.zoom(nuevoZoom);
    this.cy.center();
  }

  centrar(): void {
    this.cy?.center();
  }

  ajustar(): void {
    this.cy?.fit(undefined, 28);
  }

  reiniciarVista(): void {
    this.layoutActual.set('breadthfirst');
    if (this.cy) {
      this.aplicarLayout('breadthfirst');
      this.cy.fit(undefined, 28);
    }
  }

  elegirDesdeLista(nodo: NodoModeloAdmin): void {
    this.seleccionarNodo.emit(nodo.id);
  }

  etiquetaEstadoSimulacion(nodoId: string): string {
    const sim = this.simulacion();
    if (!sim) return '';
    if (nodoId === sim.objetivo) {
      return `Objetivo: ${sim.probabilidad_porcentaje.toFixed(1)}%`;
    }
    if (nodoId in sim.evidencias_utilizadas) {
      return `Evidencia usada: ${String(sim.evidencias_utilizadas[nodoId])}`;
    }
    if (this.nodosDescartadosSet().has(nodoId)) {
      return 'Evidencia descartada';
    }
    return 'Sin evidencia ingresada';
  }

  private construirElementos(modelo: DetalleEstructuraModeloAdmin): ElementDefinition[] {
    const elementos: ElementDefinition[] = [];
    for (const nodo of modelo.nodos) {
      const prefijo = PREFIJO_CATEGORIA[nodo.categoria] ?? 'OTR';
      elementos.push({
        data: {
          id: nodo.id,
          prefijo,
          label: nodo.nombre_legible,
          baseLabel: nodo.nombre_legible,
          categoria: nodo.categoria,
          esObjetivo: nodo.es_objetivo,
        },
      });
    }
    for (const arista of modelo.aristas) {
      elementos.push({
        data: {
          id: arista.id,
          source: arista.origen,
          target: arista.destino,
        },
      });
    }
    return elementos;
  }

  private inicializarGrafo(
    contenedor: HTMLDivElement,
    modelo: DetalleEstructuraModeloAdmin,
    layout: TipoLayoutGrafo,
  ): void {
    this.destruirInstancia();

    const esJsdom =
      typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent);
    const soportaCanvas =
      !esJsdom &&
      typeof HTMLCanvasElement !== 'undefined' &&
      Boolean(document.createElement('canvas').getContext?.('2d'));

    this.cy = cytoscape({
      container: soportaCanvas ? contenedor : undefined,
      headless: !soportaCanvas,
      elements: this.construirElementos(modelo),
      minZoom: 0.35,
      maxZoom: 2.5,
      style: [
        {
          selector: 'node',
          style: {
            'background-color': '#5b7083',
            'border-color': '#3f5161',
            'border-width': 2,
            color: '#ffffff',
            label: 'data(label)',
            'font-family': 'Segoe UI, Arial, sans-serif',
            'font-size': '12px',
            'font-weight': 600,
            'text-valign': 'center',
            'text-halign': 'center',
            'text-wrap': 'wrap',
            'text-max-width': '146px',
            width: '164px',
            height: '56px',
            shape: 'round-rectangle',
            padding: '8px',
          },
        },
        {
          selector: 'node[categoria = "objetivo"]',
          style: {
            'background-color': '#1857b5',
            'border-color': '#0b2a55',
            'border-width': 3,
            width: '192px',
            height: '64px',
            'font-size': '13px',
            'font-weight': 700,
          },
        },
        {
          selector: 'node[categoria = "demografica"]',
          style: {
            'background-color': '#6d28d9',
            'border-color': '#4c1d95',
          },
        },
        {
          selector: 'node[categoria = "sintoma"]',
          style: {
            'background-color': '#087fe8',
            'border-color': '#0353a4',
          },
        },
        {
          selector: 'node[categoria = "signo_vital"]',
          style: {
            'background-color': '#0f9d88',
            'border-color': '#096c5d',
          },
        },
        {
          selector: 'node[categoria = "antecedente"]',
          style: {
            'background-color': '#c26a00',
            'border-color': '#8a4b00',
          },
        },
        {
          selector: 'edge',
          style: {
            width: 2.2,
            'line-color': '#8ea8c3',
            'target-arrow-color': '#527396',
            'target-arrow-shape': 'triangle',
            'curve-style': 'bezier',
            'arrow-scale': 1.1,
          },
        },
        {
          selector: 'node.evidencia-usada',
          style: {
            'border-color': '#16a34a',
            'border-width': 5,
            'border-style': 'solid',
          },
        },
        {
          selector: 'node.evidencia-descartada',
          style: {
            'border-color': '#d97706',
            'border-width': 4,
            'border-style': 'dashed',
          },
        },
        {
          selector: 'node.sin-evidencia',
          style: {
            'border-color': '#94a3b8',
            'border-width': 2,
            'border-style': 'dashed',
            opacity: 0.78,
          },
        },
        {
          selector: 'node.objetivo-simulado',
          style: {
            'border-color': '#0b2a55',
            'border-width': 5,
            opacity: 1,
          },
        },
        {
          selector: 'node.atenuado, edge.atenuado',
          style: {
            opacity: 0.25,
          },
        },
        {
          selector: 'node.seleccionado',
          style: {
            'border-color': '#facc15',
            'border-width': 5,
            opacity: 1,
          },
        },
        {
          selector: 'node.vecino, edge.vecino',
          style: {
            opacity: 1,
          },
        },
        {
          selector: 'edge.vecino',
          style: {
            width: 3.4,
            'line-color': '#1857b5',
            'target-arrow-color': '#1857b5',
          },
        },
      ],
    });

    this.cy.on('tap', 'node', (evento) => {
      const id = String(evento.target.id());
      this.seleccionarNodo.emit(id);
    });

    this.aplicarLayout(layout);

    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver((entries) => {
        const rect = entries[0]?.contentRect;
        if (
          rect &&
          rect.width === this.ultimoAnchoContenedor &&
          rect.height === this.ultimoAltoContenedor
        ) {
          return;
        }
        if (rect) {
          this.ultimoAnchoContenedor = rect.width;
          this.ultimoAltoContenedor = rect.height;
        }
        this.programarReajuste();
      });
      this.resizeObserver.observe(contenedor);
    }
  }

  private programarReajuste(): void {
    if (!this.cy) return;
    if (this.rafReajusteId !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(this.rafReajusteId);
      this.rafReajusteId = null;
    }
    if (this.timerReajusteId !== null) {
      clearTimeout(this.timerReajusteId);
      this.timerReajusteId = null;
    }

    if (typeof requestAnimationFrame === 'function') {
      this.rafReajusteId = requestAnimationFrame(() => {
        this.rafReajusteId = null;
        this.ejecutarReajuste();
      });
      return;
    }

    this.timerReajusteId = setTimeout(() => {
      this.timerReajusteId = null;
      this.ejecutarReajuste();
    }, 0);
  }

  private ejecutarReajuste(): void {
    if (!this.cy) return;
    this.cy.resize();
    this.aplicarLayout(this.layoutActual());
  }

  private aplicarLayout(layout: TipoLayoutGrafo): void {
    if (!this.cy) return;
    const compacta = this.esRedCompacta();
    const padding = compacta ? 36 : 28;
    const opciones: LayoutOptions =
      layout === 'breadthfirst'
        ? {
            name: 'breadthfirst',
            directed: true,
            spacingFactor: compacta ? 1.25 : 1.5,
            padding,
            fit: false,
            animate: false,
          }
        : layout === 'circle'
          ? {
              name: 'circle',
              padding,
              fit: false,
              animate: false,
            }
          : {
              name: 'cose',
              padding,
              fit: false,
              animate: false,
              nodeRepulsion: () => (compacta ? 6500 : 9800),
              idealEdgeLength: () => (compacta ? 105 : 135),
            };

    this.cy.layout(opciones).run();
    this.cy.fit(undefined, padding);
    if (compacta && this.cy.zoom() > 1.35) {
      this.cy.zoom(1.35);
      this.cy.center();
    }
  }

  private actualizarEstilosDinamicos(
    modelo: DetalleEstructuraModeloAdmin,
    seleccionado: string | null,
    sim: RespuestaSimulacionAdmin | null,
  ): void {
    if (!this.cy) return;

    const descartadas = this.nodosDescartadosSet();

    this.cy.batch(() => {
      const nodes = this.cy!.nodes();
      const edges = this.cy!.edges();

      nodes.removeClass(
        'seleccionado vecino atenuado evidencia-usada evidencia-descartada sin-evidencia objetivo-simulado',
      );
      edges.removeClass('vecino atenuado');

      nodes.forEach((n) => {
        const baseLabel = String(n.data('baseLabel') ?? n.data('label'));
        const id = String(n.id());
        let etiqueta = baseLabel;

        if (sim) {
          if (id === sim.objetivo) {
            n.addClass('objetivo-simulado');
            etiqueta = `${baseLabel}\n${sim.probabilidad_porcentaje.toFixed(1)}%`;
          } else if (id in sim.evidencias_utilizadas) {
            n.addClass('evidencia-usada');
            etiqueta = `${baseLabel}\n= ${String(sim.evidencias_utilizadas[id])}`;
          } else if (descartadas.has(id)) {
            n.addClass('evidencia-descartada');
          } else {
            n.addClass('sin-evidencia');
          }
        }
        n.data('label', etiqueta);
      });

      if (seleccionado) {
        const nodoCy = this.cy!.getElementById(seleccionado);
        if (nodoCy.length > 0) {
          const vecindad = nodoCy.closedNeighborhood();
          nodes.addClass('atenuado');
          edges.addClass('atenuado');
          vecindad.removeClass('atenuado').addClass('vecino');
          nodoCy.removeClass('vecino').addClass('seleccionado');
        }
      }
    });
  }

  private destruirInstancia(): void {
    if (this.rafReajusteId !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(this.rafReajusteId);
      this.rafReajusteId = null;
    }
    if (this.timerReajusteId !== null) {
      clearTimeout(this.timerReajusteId);
      this.timerReajusteId = null;
    }
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }
    if (this.cy) {
      this.cy.destroy();
      this.cy = null;
    }
    this.ultimaClaveModelo = null;
    this.ultimoLayoutAplicado = null;
    this.ultimoAnchoContenedor = null;
    this.ultimoAltoContenedor = null;
  }
}
