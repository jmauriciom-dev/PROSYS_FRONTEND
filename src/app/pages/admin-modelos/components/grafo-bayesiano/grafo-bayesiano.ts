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
  CategoriaNodo,
  DetalleEstructuraModeloAdmin,
  InfoVisualCategoriaNodo,
  NodoModeloAdmin,
  RespuestaSimulacionAdmin,
  TipoLayoutGrafo,
  VISUAL_CATEGORIA_NODO,
} from '../../../../core/models/admin-modelos';
import { MainLayoutComponent } from '../../../../layout/main-layout/main-layout';
import {
  calcularDimensionesNodo,
  calcularPosicionesAgrupado,
  calcularPosicionesJerarquico,
  calcularPosicionesRadial,
  DimensionesNodoGrafo,
  elegirLayoutEfectivo,
  formatearEtiquetaNodo,
  PosicionXY,
} from './grafo-layouts';

interface OpcionLayoutMenu {
  valor: TipoLayoutGrafo;
  etiqueta: string;
  descripcion: string;
  icono: string;
}

const OPCIONES_LAYOUT: readonly OpcionLayoutMenu[] = [
  {
    valor: 'adaptativo',
    etiqueta: 'Automático',
    descripcion: 'Adapta la red según cantidad y tipo de nodos',
    icono: 'fa-solid fa-wand-magic-sparkles',
  },
  {
    valor: 'agrupado',
    etiqueta: 'Por categoría',
    descripcion: 'Agrupa variables clínicas alrededor del resultado',
    icono: 'fa-solid fa-object-group',
  },
  {
    valor: 'radial',
    etiqueta: 'Concéntrico',
    descripcion: 'Anillos centrados en el resultado estimado',
    icono: 'fa-solid fa-circle-dot',
  },
  {
    valor: 'jerarquico',
    etiqueta: 'Jerárquico',
    descripcion: 'Niveles ordenados según dependencias dirigidas',
    icono: 'fa-solid fa-sitemap',
  },
  {
    valor: 'organico',
    etiqueta: 'Orgánico',
    descripcion: 'Equilibrio automático por fuerzas de red',
    icono: 'fa-solid fa-atom',
  },
];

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
  readonly deseleccionarNodo = output<void>();
  readonly alternarEnfoque = output<void>();

  readonly opcionesLayout = OPCIONES_LAYOUT;
  readonly layoutActual = signal<TipoLayoutGrafo>('adaptativo');
  readonly menuOrganizarAbierto = signal<boolean>(false);
  readonly menuOpcionesAbierto = signal<boolean>(false);
  readonly mostrarAcercaDe = signal<boolean>(false);
  readonly mostrarListaAccesible = signal<boolean>(false);
  readonly filtroTextoNodo = signal<string>('');
  readonly categoriaResaltada = signal<CategoriaNodo | null>(null);
  readonly nivelZoomPorcentaje = signal<number>(100);

  readonly esRedCompacta = computed<boolean>(() => this.detalle().nodos.length <= 6);
  readonly esRedGrande = computed<boolean>(() => this.detalle().nodos.length >= 13);

  readonly etiquetaLayoutActivo = computed<string>(() => {
    const actual = this.layoutActual();
    return OPCIONES_LAYOUT.find((o) => o.valor === actual)?.etiqueta ?? 'Automático';
  });

  readonly categoriasPresentes = computed<InfoVisualCategoriaNodo[]>(() => {
    const presentes = new Set<CategoriaNodo>();
    for (const n of this.detalle().nodos) {
      presentes.add(n.categoria);
    }
    return Array.from(presentes)
      .map((c) => VISUAL_CATEGORIA_NODO[c] ?? VISUAL_CATEGORIA_NODO.otra)
      .sort((a, b) => a.orden - b.orden);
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

  private readonly hostEl = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mainLayout = inject(MainLayoutComponent, { optional: true });
  private readonly cyContainer = viewChild<ElementRef<HTMLDivElement>>('cyContainer');
  private cy: Core | null = null;
  private esHeadless = false;
  private resizeObserver: ResizeObserver | null = null;
  private ultimaClaveModelo: string | null = null;
  private ultimoLayoutAplicado: TipoLayoutGrafo | null = null;
  private ultimoEstadoViewport = '';
  private ultimoAnchoContenedor: number | null = null;
  private ultimoAltoContenedor: number | null = null;
  private dimensionesActuales = new Map<string, DimensionesNodoGrafo>();
  private rafReajusteId: number | null = null;
  private timerReajusteId: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    effect(() => {
      const containerRef = this.cyContainer();
      const modelo = this.detalle();
      const layout = this.layoutActual();
      const seleccionado = this.nodoSeleccionado();
      const sim = this.simulacion();
      const catSpotlight = this.categoriaResaltada();

      if (!containerRef) {
        return;
      }

      const necesitaReconstruirGrafo =
        !this.cy || this.ultimaClaveModelo !== modelo.clave;

      const layoutPrincipalContraido = this.mainLayout?.layoutContraido() ?? false;
      const estadoViewport = `${this.modoEnfoque()}|${this.navegadorOculto()}|${layoutPrincipalContraido}`;

      if (necesitaReconstruirGrafo) {
        this.categoriaResaltada.set(null);
        this.inicializarGrafo(containerRef.nativeElement, modelo, layout, sim);
        this.ultimaClaveModelo = modelo.clave;
        this.ultimoLayoutAplicado = layout;
        this.ultimoEstadoViewport = estadoViewport;
      } else if (this.ultimoLayoutAplicado !== layout) {
        this.aplicarLayout(modelo, layout, true);
        this.ultimoLayoutAplicado = layout;
      }

      if (!necesitaReconstruirGrafo && this.ultimoEstadoViewport !== estadoViewport) {
        this.ultimoEstadoViewport = estadoViewport;
        this.programarReajuste();
      }

      this.actualizarEstilosDinamicos(modelo, seleccionado, sim, catSpotlight);
    });
  }

  @HostListener('window:resize')
  @HostListener('window:orientationchange')
  onCambioVentana(): void {
    this.programarReajuste();
  }

  @HostListener('document:click', ['$event'])
  onClicFueraMenus(evento: MouseEvent): void {
    const target = evento.target as HTMLElement | null;
    if (!target || !this.hostEl.nativeElement.contains(target)) {
      this.cerrarMenusFlotantes();
      return;
    }
    if (!target.closest('.hud-popover-wrap')) {
      this.cerrarMenusFlotantes();
    }
  }

  @HostListener('document:keydown.escape')
  onEscapeLocal(): void {
    if (this.menuOrganizarAbierto() || this.menuOpcionesAbierto() || this.mostrarAcercaDe()) {
      this.cerrarMenusFlotantes();
    }
  }

  ngOnDestroy(): void {
    this.destruirInstancia();
  }

  alternarMenuOrganizar(): void {
    const abrir = !this.menuOrganizarAbierto();
    this.menuOpcionesAbierto.set(false);
    this.mostrarAcercaDe.set(false);
    this.menuOrganizarAbierto.set(abrir);
  }

  alternarMenuOpciones(): void {
    const abrir = !this.menuOpcionesAbierto();
    this.menuOrganizarAbierto.set(false);
    this.mostrarAcercaDe.set(false);
    this.menuOpcionesAbierto.set(abrir);
  }

  cerrarMenusFlotantes(): void {
    this.menuOrganizarAbierto.set(false);
    this.menuOpcionesAbierto.set(false);
    this.mostrarAcercaDe.set(false);
  }

  cambiarLayout(layout: TipoLayoutGrafo): void {
    this.layoutActual.set(layout);
    this.menuOrganizarAbierto.set(false);
  }

  alternarCategoriaSpotlight(cat: CategoriaNodo): void {
    this.categoriaResaltada.update((actual) => (actual === cat ? null : cat));
  }

  onFiltroTextoInput(evento: Event): void {
    const inputEl = evento.target as HTMLInputElement | null;
    this.filtroTextoNodo.set(inputEl?.value ?? '');
  }

  alternarDescripcionTextual(): void {
    this.mostrarListaAccesible.update((v) => !v);
    this.menuOpcionesAbierto.set(false);
  }

  abrirAcercaDe(): void {
    this.menuOpcionesAbierto.set(false);
    this.mostrarAcercaDe.update((v) => !v);
  }

  zoomIn(): void {
    if (!this.cy) return;
    const nuevoZoom = Math.min(this.cy.zoom() * 1.22, 2.4);
    this.cy.zoom({
      level: nuevoZoom,
      renderedPosition: { x: this.cy.width() / 2, y: this.cy.height() / 2 },
    });
    this.sincronizarZoom();
  }

  zoomOut(): void {
    if (!this.cy) return;
    const nuevoZoom = Math.max(this.cy.zoom() * 0.82, 0.32);
    this.cy.zoom({
      level: nuevoZoom,
      renderedPosition: { x: this.cy.width() / 2, y: this.cy.height() / 2 },
    });
    this.sincronizarZoom();
  }

  centrar(): void {
    this.cy?.center();
    this.menuOpcionesAbierto.set(false);
  }

  ajustar(): void {
    if (!this.cy) return;
    const padding = this.paddingAjuste();
    this.cy.fit(undefined, padding);
    this.limitarZoomMaximoInicial();
    this.sincronizarZoom();
  }

  reiniciarVista(): void {
    this.categoriaResaltada.set(null);
    this.cerrarMenusFlotantes();
    if (this.layoutActual() !== 'adaptativo') {
      this.layoutActual.set('adaptativo');
      return;
    }
    if (this.cy) {
      this.aplicarLayout(this.detalle(), 'adaptativo', true);
    }
  }

  elegirDesdeLista(nodo: NodoModeloAdmin): void {
    this.seleccionarNodo.emit(nodo.id);
  }

  etiquetaEstadoSimulacion(nodoId: string): string {
    const sim = this.simulacion();
    if (!sim) return '';
    if (nodoId === sim.objetivo) {
      return `Resultado: ${sim.probabilidad_porcentaje.toFixed(1)}%`;
    }
    if (nodoId in sim.evidencias_utilizadas) {
      return `Evidencia usada: ${String(sim.evidencias_utilizadas[nodoId])}`;
    }
    if (this.nodosDescartadosSet().has(nodoId)) {
      return 'Evidencia descartada';
    }
    return 'Sin evidencia ingresada';
  }

  obtenerEstadoLimitesNodos(): { todosDentro: boolean; cantidadNodos: number } {
    if (!this.cy) {
      return { todosDentro: true, cantidadNodos: 0 };
    }
    const nodos = this.cy.nodes();
    if (this.esHeadless) {
      let coordenadasValidas = true;
      nodos.forEach((n) => {
        const pos = n.position();
        if (!Number.isFinite(pos.x) || !Number.isFinite(pos.y)) {
          coordenadasValidas = false;
        }
      });
      return { todosDentro: coordenadasValidas, cantidadNodos: nodos.length };
    }
    const w = this.cy.width();
    const h = this.cy.height();
    if (w <= 0 || h <= 0) {
      return { todosDentro: true, cantidadNodos: nodos.length };
    }
    const tolerancia = 2;
    let todosDentro = true;
    nodos.forEach((n) => {
      const bb = n.renderedBoundingBox({ includeLabels: false });
      if (
        bb.x1 < -tolerancia ||
        bb.y1 < -tolerancia ||
        bb.x2 > w + tolerancia ||
        bb.y2 > h + tolerancia
      ) {
        todosDentro = false;
      }
    });
    return { todosDentro, cantidadNodos: nodos.length };
  }

  private prefiereMovimientoReducido(): boolean {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return true;
    }
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  private paddingAjuste(): number {
    const n = this.detalle().nodos.length;
    if (n <= 4) return 44;
    if (n <= 8) return 32;
    return 24;
  }

  private limitarZoomMaximoInicial(): void {
    if (!this.cy) return;
    const maxInicial = this.esRedCompacta() ? 1.15 : 1.08;
    if (this.cy.zoom() > maxInicial) {
      this.cy.zoom(maxInicial);
      this.cy.center();
    }
  }

  private sincronizarZoom(): void {
    if (!this.cy) return;
    this.nivelZoomPorcentaje.set(Math.round(this.cy.zoom() * 100));
  }

  private construirElementos(
    modelo: DetalleEstructuraModeloAdmin,
    sim: RespuestaSimulacionAdmin | null,
  ): ElementDefinition[] {
    const elementos: ElementDefinition[] = [];
    const descartadas = this.nodosDescartadosSet();
    this.dimensionesActuales = new Map();

    for (const nodo of modelo.nodos) {
      const etiqueta = formatearEtiquetaNodo(nodo, sim, descartadas);
      const dims = calcularDimensionesNodo(nodo, etiqueta);
      this.dimensionesActuales.set(nodo.id, dims);

      elementos.push({
        data: {
          id: nodo.id,
          label: etiqueta,
          categoria: nodo.categoria,
          esObjetivo: nodo.es_objetivo,
          width: dims.width,
          height: dims.height,
          textMaxWidth: dims.textMaxWidth,
        },
      });
    }

    const redDensa = modelo.aristas.length > 12;
    for (const arista of modelo.aristas) {
      const esObjetivo = arista.origen === modelo.objetivo || arista.destino === modelo.objetivo;
      elementos.push({
        data: {
          id: arista.id,
          source: arista.origen,
          target: arista.destino,
          rolArista: redDensa && esObjetivo ? 'troncal_densa' : esObjetivo ? 'objetivo' : 'entre_variables',
        },
      });
    }

    return elementos;
  }

  private inicializarGrafo(
    contenedor: HTMLDivElement,
    modelo: DetalleEstructuraModeloAdmin,
    layout: TipoLayoutGrafo,
    sim: RespuestaSimulacionAdmin | null,
  ): void {
    this.destruirInstancia();

    const esJsdom =
      typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent);
    const soportaCanvas =
      !esJsdom &&
      typeof HTMLCanvasElement !== 'undefined' &&
      Boolean(document.createElement('canvas').getContext?.('2d'));

    const duracionTransicion = this.prefiereMovimientoReducido() ? 0 : 180;
    this.esHeadless = !soportaCanvas;

    this.cy = cytoscape({
      container: soportaCanvas ? contenedor : undefined,
      headless: this.esHeadless,
      elements: this.construirElementos(modelo, sim),
      minZoom: 0.2,
      maxZoom: 2.4,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      style: this.construirHojaEstilos(duracionTransicion) as any,
    });

    this.cy.on('tap', 'node', (evento) => {
      const id = String(evento.target.id());
      this.cerrarMenusFlotantes();
      this.seleccionarNodo.emit(id);
    });

    this.cy.on('tap', (evento) => {
      if (evento.target === this.cy) {
        this.cerrarMenusFlotantes();
        if (this.nodoSeleccionado()) {
          this.deseleccionarNodo.emit();
        }
      }
    });

    this.cy.on('mouseover', 'node', (evento) => {
      contenedor.style.cursor = 'pointer';
      const nodoCy = evento.target;
      nodoCy.addClass('hover');

      if (!this.nodoSeleccionado() && !this.categoriaResaltada() && this.cy) {
        const vecindad = nodoCy.closedNeighborhood();
        this.cy.batch(() => {
          this.cy!.elements().not(vecindad).addClass('hover-atenuado');
          nodoCy.incomers('edge').addClass('arista-entrante');
          nodoCy.outgoers('edge').addClass('arista-saliente');
        });
      }
    });

    this.cy.on('mouseout', 'node', (evento) => {
      contenedor.style.cursor = 'grab';
      evento.target.removeClass('hover');
      if (!this.nodoSeleccionado() && !this.categoriaResaltada() && this.cy) {
        this.cy.batch(() => {
          this.cy!.elements().removeClass('hover-atenuado arista-entrante arista-saliente');
        });
      }
    });

    this.cy.on('zoom', () => this.sincronizarZoom());

    this.aplicarLayout(modelo, layout, false);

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

  private construirHojaEstilos(duracionMs: number): Record<string, unknown>[] {
    const obj = VISUAL_CATEGORIA_NODO.objetivo;
    const dem = VISUAL_CATEGORIA_NODO.demografica;
    const ant = VISUAL_CATEGORIA_NODO.antecedente;
    const sin = VISUAL_CATEGORIA_NODO.sintoma;
    const sig = VISUAL_CATEGORIA_NODO.signo_vital;
    const otr = VISUAL_CATEGORIA_NODO.otra;

    return [
      {
        selector: 'node',
        style: {
          'background-fill': 'linear-gradient',
          'background-gradient-direction': 'to-bottom',
          'background-gradient-stop-colors': `${otr.fondo} ${otr.fondoGradiente}`,
          'background-color': otr.fondo,
          'border-color': otr.borde,
          'border-width': 2,
          color: otr.texto,
          label: 'data(label)',
          'font-family': 'Segoe UI, system-ui, -apple-system, Arial, sans-serif',
          'font-size': '13.5px',
          'font-weight': 600,
          'line-height': 1.32,
          'text-valign': 'center',
          'text-halign': 'center',
          'text-wrap': 'wrap',
          'text-max-width': 'data(textMaxWidth)',
          width: 'data(width)',
          height: 'data(height)',
          shape: 'bottom-round-rectangle',
          padding: '10px',
          'transition-property': 'opacity, border-width, border-color',
          'transition-duration': duracionMs,
        },
      },
      {
        selector: 'node[categoria = "objetivo"]',
        style: {
          'background-gradient-stop-colors': `${obj.fondo} ${obj.fondoGradiente}`,
          'background-color': obj.fondo,
          'border-color': obj.borde,
          'border-width': 3,
          color: obj.texto,
          shape: 'round-octagon',
          'font-size': '14.5px',
          'font-weight': 700,
          'line-height': 1.34,
          padding: '12px',
          'z-index': 15,
        },
      },
      {
        selector: 'node[categoria = "demografica"]',
        style: {
          'background-gradient-stop-colors': `${dem.fondo} ${dem.fondoGradiente}`,
          'background-color': dem.fondo,
          'border-color': dem.borde,
          color: dem.texto,
          shape: 'barrel',
        },
      },
      {
        selector: 'node[categoria = "antecedente"]',
        style: {
          'background-gradient-stop-colors': `${ant.fondo} ${ant.fondoGradiente}`,
          'background-color': ant.fondo,
          'border-color': ant.borde,
          color: ant.texto,
          shape: 'round-tag',
        },
      },
      {
        selector: 'node[categoria = "sintoma"]',
        style: {
          'background-gradient-stop-colors': `${sin.fondo} ${sin.fondoGradiente}`,
          'background-color': sin.fondo,
          'border-color': sin.borde,
          color: sin.texto,
          shape: 'round-rectangle',
        },
      },
      {
        selector: 'node[categoria = "signo_vital"]',
        style: {
          'background-gradient-stop-colors': `${sig.fondo} ${sig.fondoGradiente}`,
          'background-color': sig.fondo,
          'border-color': sig.borde,
          color: sig.texto,
          shape: 'cut-rectangle',
        },
      },
      {
        selector: 'edge',
        style: {
          width: 2,
          'line-color': '#93adc6',
          'target-arrow-color': '#6f8fae',
          'target-arrow-shape': 'triangle',
          'curve-style': 'bezier',
          'control-point-step-size': 34,
          'arrow-scale': 0.85,
          opacity: 0.86,
          'transition-property': 'opacity, line-color, target-arrow-color, width',
          'transition-duration': duracionMs,
        },
      },
      {
        selector: 'edge[rolArista = "troncal_densa"]',
        style: {
          width: 1.4,
          'line-color': '#b4c6d9',
          'target-arrow-color': '#93aec9',
          'arrow-scale': 0.68,
          opacity: 0.45,
        },
      },
      {
        selector: 'edge[rolArista = "entre_variables"]',
        style: {
          width: 2.2,
          'line-color': '#5d83a8',
          'target-arrow-color': '#3f6890',
          'arrow-scale': 0.9,
          opacity: 0.92,
        },
      },
      {
        selector: 'node.evidencia-usada',
        style: {
          'border-color': '#15803d',
          'border-width': 3.5,
          'border-style': 'solid',
        },
      },
      {
        selector: 'node.evidencia-descartada',
        style: {
          'border-color': '#c2410c',
          'border-width': 3,
          'border-style': 'dashed',
        },
      },
      {
        selector: 'node.sin-evidencia',
        style: {
          'border-style': 'dashed',
          opacity: 0.74,
        },
      },
      {
        selector: 'node.objetivo-simulado',
        style: {
          'border-color': '#60a5fa',
          'border-width': 4,
          opacity: 1,
        },
      },
      {
        selector: 'node.hover',
        style: {
          'border-width': 3,
          'z-index': 25,
        },
      },
      {
        selector: 'node.atenuado, node.hover-atenuado',
        style: {
          opacity: 0.24,
        },
      },
      {
        selector: 'edge.atenuado, edge.hover-atenuado',
        style: {
          opacity: 0.12,
        },
      },
      {
        selector: 'node.vecino',
        style: {
          opacity: 1,
          'z-index': 20,
        },
      },
      {
        selector: 'node.seleccionado',
        style: {
          'border-color': '#1857b5',
          'border-width': 4,
          opacity: 1,
          'z-index': 30,
        },
      },
      {
        selector: 'node[categoria = "objetivo"].seleccionado',
        style: {
          'border-color': '#60a5fa',
          'border-width': 4.5,
          opacity: 1,
          'z-index': 30,
        },
      },
      {
        selector: 'edge.arista-entrante',
        style: {
          width: 3.1,
          'line-color': '#1857b5',
          'target-arrow-color': '#1857b5',
          'arrow-scale': 1.05,
          opacity: 1,
          'z-index': 22,
        },
      },
      {
        selector: 'edge.arista-saliente',
        style: {
          width: 3.1,
          'line-color': '#0d9488',
          'target-arrow-color': '#0d9488',
          'arrow-scale': 1.05,
          opacity: 1,
          'z-index': 22,
        },
      },
    ];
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
    this.cy.fit(undefined, this.paddingAjuste());
    this.limitarZoomMaximoInicial();
    this.sincronizarZoom();
  }

  private aplicarLayout(
    modelo: DetalleEstructuraModeloAdmin,
    layoutSolicitado: TipoLayoutGrafo,
    animar: boolean,
  ): void {
    if (!this.cy) return;

    const efectivo = elegirLayoutEfectivo(modelo, layoutSolicitado);
    const padding = this.paddingAjuste();
    const puedeAnimar = animar && !this.prefiereMovimientoReducido() && !this.esHeadless;

    if (efectivo === 'organico') {
      const compacta = this.esRedCompacta();
      const opcionesCose: LayoutOptions = {
        name: 'cose',
        padding,
        fit: false,
        animate: false,
        nodeRepulsion: () => (compacta ? 12000 : 18500),
        idealEdgeLength: () => (compacta ? 160 : 210),
        nodeOverlap: 28,
        componentSpacing: 80,
      };
      this.cy.layout(opcionesCose).run();
      this.cy.fit(undefined, padding);
      this.limitarZoomMaximoInicial();
      this.sincronizarZoom();
      return;
    }

    let posiciones: Map<string, PosicionXY>;
    if (efectivo === 'radial') {
      posiciones = calcularPosicionesRadial(modelo, this.dimensionesActuales);
    } else if (efectivo === 'jerarquico') {
      posiciones = calcularPosicionesJerarquico(modelo, this.dimensionesActuales);
    } else {
      posiciones = calcularPosicionesAgrupado(modelo, this.dimensionesActuales);
    }

    const mapaPosiciones: Record<string, PosicionXY> = {};
    for (const [id, pos] of posiciones.entries()) {
      mapaPosiciones[id] = pos;
    }

    const opcionesPreset: LayoutOptions = {
      name: 'preset',
      positions: mapaPosiciones,
      padding,
      fit: false,
      animate: puedeAnimar,
      animationDuration: puedeAnimar ? 320 : 0,
      animationEasing: 'ease-out-cubic',
    };

    const ejecucion = this.cy.layout(opcionesPreset);
    if (puedeAnimar) {
      ejecucion.one('layoutstop', () => {
        if (!this.cy) return;
        this.cy.fit(undefined, padding);
        this.limitarZoomMaximoInicial();
        this.sincronizarZoom();
      });
      ejecucion.run();
      return;
    }

    ejecucion.run();
    this.cy.fit(undefined, padding);
    this.limitarZoomMaximoInicial();
    this.sincronizarZoom();
  }

  private actualizarEstilosDinamicos(
    modelo: DetalleEstructuraModeloAdmin,
    seleccionado: string | null,
    sim: RespuestaSimulacionAdmin | null,
    catSpotlight: CategoriaNodo | null,
  ): void {
    if (!this.cy) return;

    const descartadas = this.nodosDescartadosSet();
    const nodosPorId = new Map<string, NodoModeloAdmin>();
    for (const n of modelo.nodos) {
      nodosPorId.set(n.id, n);
    }

    this.cy.batch(() => {
      const nodes = this.cy!.nodes();
      const edges = this.cy!.edges();

      nodes.removeClass(
        'seleccionado vecino atenuado hover-atenuado evidencia-usada evidencia-descartada sin-evidencia objetivo-simulado',
      );
      edges.removeClass('atenuado hover-atenuado arista-entrante arista-saliente');

      nodes.forEach((n) => {
        const id = String(n.id());
        const modeloNodo = nodosPorId.get(id);
        if (!modeloNodo) return;

        const etiqueta = formatearEtiquetaNodo(modeloNodo, sim, descartadas);
        const dims = calcularDimensionesNodo(modeloNodo, etiqueta);
        this.dimensionesActuales.set(id, dims);

        n.data('label', etiqueta);
        n.data('width', dims.width);
        n.data('height', dims.height);
        n.data('textMaxWidth', dims.textMaxWidth);

        if (sim) {
          if (id === sim.objetivo) {
            n.addClass('objetivo-simulado');
          } else if (id in sim.evidencias_utilizadas) {
            n.addClass('evidencia-usada');
          } else if (descartadas.has(id)) {
            n.addClass('evidencia-descartada');
          } else {
            n.addClass('sin-evidencia');
          }
        }
      });

      if (seleccionado) {
        const nodoCy = this.cy!.getElementById(seleccionado);
        if (nodoCy.length > 0) {
          const vecindad = nodoCy.closedNeighborhood();
          nodes.addClass('atenuado');
          edges.addClass('atenuado');
          vecindad.removeClass('atenuado');
          vecindad.nodes().addClass('vecino');
          nodoCy.removeClass('vecino').addClass('seleccionado');
          nodoCy.incomers('edge').addClass('arista-entrante');
          nodoCy.outgoers('edge').addClass('arista-saliente');
        }
      } else if (catSpotlight) {
        const coincidentes = nodes.filter((n) => n.data('categoria') === catSpotlight);
        if (coincidentes.length > 0) {
          const relacionados = coincidentes.connectedEdges();
          nodes.addClass('atenuado');
          edges.addClass('atenuado');
          coincidentes.removeClass('atenuado').addClass('vecino');
          relacionados.removeClass('atenuado').addClass('arista-entrante');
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
