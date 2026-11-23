import {
  DetalleEstructuraModeloAdmin,
  NodoModeloAdmin,
  RespuestaSimulacionAdmin,
  TipoLayoutGrafo,
  VISUAL_CATEGORIA_NODO,
} from '../../../../core/models/admin-modelos';

export interface DimensionesNodoGrafo {
  width: number;
  height: number;
  textMaxWidth: number;
}

export interface PosicionXY {
  x: number;
  y: number;
}

export type LayoutEfectivo = Exclude<TipoLayoutGrafo, 'adaptativo'>;

export function limpiarTituloObjetivo(nombreLegible: string): string {
  const sinSufijo = nombreLegible.replace(/\s*\(objetivo\)\s*$/i, '').trim();
  const sinPrefijo = sinSufijo.replace(/^diagn[oó]stico\s+de\s+/i, '').trim();
  if (!sinPrefijo) {
    return nombreLegible.trim();
  }
  return sinPrefijo.charAt(0).toUpperCase() + sinPrefijo.slice(1);
}

export function formatearEtiquetaNodo(
  nodo: NodoModeloAdmin,
  sim: RespuestaSimulacionAdmin | null,
  descartadas: Set<string>,
): string {
  const numEstados = nodo.cardinalidad || nodo.estados.length;
  const textoEstados = `${numEstados} ${numEstados === 1 ? 'estado' : 'estados'}`;

  if (nodo.es_objetivo) {
    const titulo = limpiarTituloObjetivo(nodo.nombre_legible);
    if (sim && nodo.id === sim.objetivo) {
      return `RESULTADO\n${titulo}\n${sim.probabilidad_porcentaje.toFixed(1)}% estimada`;
    }
    return `RESULTADO\n${titulo}\n${textoEstados}`;
  }

  const infoCat = VISUAL_CATEGORIA_NODO[nodo.categoria] ?? VISUAL_CATEGORIA_NODO.otra;
  const titulo = nodo.nombre_legible.trim();

  if (sim) {
    if (nodo.id in sim.evidencias_utilizadas) {
      return `${titulo}\nValor: ${String(sim.evidencias_utilizadas[nodo.id])}`;
    }
    if (descartadas.has(nodo.id)) {
      return `${titulo}\nEvidencia descartada`;
    }
  }

  return `${titulo}\n${infoCat.etiqueta} · ${textoEstados}`;
}

function estimarLineasTexto(texto: string, maxCharsPorLinea: number): { lineas: number; maxChars: number } {
  const bloques = texto.split('\n');
  let totalLineas = 0;
  let maxChars = 0;

  for (const bloque of bloques) {
    const palabras = bloque.trim().split(/\s+/).filter(Boolean);
    if (palabras.length === 0) {
      totalLineas += 1;
      continue;
    }
    let lineaActual = '';
    for (const palabra of palabras) {
      if (!lineaActual) {
        lineaActual = palabra;
      } else if (lineaActual.length + 1 + palabra.length <= maxCharsPorLinea) {
        lineaActual = `${lineaActual} ${palabra}`;
      } else {
        maxChars = Math.max(maxChars, lineaActual.length);
        totalLineas += 1;
        lineaActual = palabra;
      }
    }
    if (lineaActual) {
      maxChars = Math.max(maxChars, lineaActual.length);
      totalLineas += 1;
    }
  }

  return { lineas: Math.max(1, totalLineas), maxChars };
}

export function calcularDimensionesNodo(
  nodo: NodoModeloAdmin,
  etiqueta: string,
): DimensionesNodoGrafo {
  const lineasBase = etiqueta.split('\n');
  const titulo = nodo.es_objetivo ? (lineasBase[1] ?? nodo.nombre_legible) : (lineasBase[0] ?? nodo.nombre_legible);

  if (nodo.es_objetivo) {
    const maxChars = titulo.length > 26 ? 24 : 21;
    const est = estimarLineasTexto(etiqueta, maxChars);
    const width = Math.round(Math.min(286, Math.max(204, est.maxChars * 9.0 + 56)));
    const height = Math.round(Math.max(90, est.lineas * 21 + 30));
    return {
      width,
      height,
      textMaxWidth: Math.max(152, width - 44),
    };
  }

  const maxChars = titulo.length > 34 ? 27 : 25;
  const est = estimarLineasTexto(etiqueta, maxChars);
  const anchoExtraForma =
    nodo.categoria === 'antecedente'
      ? 52
      : nodo.categoria === 'signo_vital' || nodo.categoria === 'demografica'
        ? 44
        : 38;
  const width = Math.round(Math.min(276, Math.max(182, est.maxChars * 8.2 + anchoExtraForma)));
  const height = Math.round(Math.max(68, est.lineas * 19.5 + 24));
  return {
    width,
    height,
    textMaxWidth: Math.max(136, width - anchoExtraForma + 8),
  };
}

export function contarAristasEntreVariables(modelo: DetalleEstructuraModeloAdmin): number {
  const idObj = modelo.objetivo;
  let count = 0;
  for (const arista of modelo.aristas) {
    if (arista.origen !== idObj && arista.destino !== idObj) {
      count += 1;
    }
  }
  return count;
}

export function elegirLayoutEfectivo(
  modelo: DetalleEstructuraModeloAdmin,
  layoutSolicitado: TipoLayoutGrafo,
): LayoutEfectivo {
  if (layoutSolicitado !== 'adaptativo') {
    return layoutSolicitado;
  }
  const n = modelo.nodos.length;
  const aristasEntreVars = contarAristasEntreVariables(modelo);

  if (n <= 6 && aristasEntreVars === 0) {
    return 'radial';
  }
  return 'agrupado';
}

function construirMapaOrdenFeatureTree(modelo: DetalleEstructuraModeloAdmin): Map<string, number> {
  const idObj = modelo.objetivo;
  const adj = new Map<string, string[]>();
  const inDeg = new Map<string, number>();

  for (const n of modelo.nodos) {
    if (n.id === idObj) continue;
    adj.set(n.id, []);
    inDeg.set(n.id, 0);
  }

  for (const a of modelo.aristas) {
    if (a.origen === idObj || a.destino === idObj) continue;
    adj.get(a.origen)?.push(a.destino);
    inDeg.set(a.destino, (inDeg.get(a.destino) ?? 0) + 1);
  }

  const cola: string[] = [];
  for (const [id, deg] of inDeg.entries()) {
    if (deg === 0) cola.push(id);
  }

  const orden = new Map<string, number>();
  let idx = 0;
  const visitados = new Set<string>();

  while (cola.length > 0) {
    const actual = cola.shift()!;
    if (visitados.has(actual)) continue;
    visitados.add(actual);
    orden.set(actual, idx++);
    for (const sig of adj.get(actual) ?? []) {
      if (!visitados.has(sig)) {
        cola.push(sig);
      }
    }
  }

  for (const n of modelo.nodos) {
    if (n.id !== idObj && !orden.has(n.id)) {
      orden.set(n.id, idx++);
    }
  }

  return orden;
}

function gradosInternos(modelo: DetalleEstructuraModeloAdmin): Map<string, number> {
  const idObj = modelo.objetivo;
  const grados = new Map<string, number>();
  for (const n of modelo.nodos) {
    grados.set(n.id, 0);
  }
  for (const a of modelo.aristas) {
    if (a.origen === idObj || a.destino === idObj) continue;
    grados.set(a.origen, (grados.get(a.origen) ?? 0) + 1);
    grados.set(a.destino, (grados.get(a.destino) ?? 0) + 1);
  }
  return grados;
}

function resolverColisiones(
  posiciones: Map<string, PosicionXY>,
  dimensiones: Map<string, DimensionesNodoGrafo>,
  idFijo: string | null,
  margenX = 28,
  margenY = 24,
  iteraciones = 48,
): void {
  const ids = Array.from(posiciones.keys());

  for (let iter = 0; iter < iteraciones; iter++) {
    let huboColision = false;
    for (let i = 0; i < ids.length; i++) {
      for (let j = i + 1; j < ids.length; j++) {
        const idA = ids[i];
        const idB = ids[j];
        const pA = posiciones.get(idA)!;
        const pB = posiciones.get(idB)!;
        const dA = dimensiones.get(idA) ?? { width: 190, height: 70, textMaxWidth: 160 };
        const dB = dimensiones.get(idB) ?? { width: 190, height: 70, textMaxWidth: 160 };

        const minDx = (dA.width + dB.width) / 2 + margenX;
        const minDy = (dA.height + dB.height) / 2 + margenY;

        const dx = pB.x - pA.x;
        const dy = pB.y - pA.y;
        const solapX = minDx - Math.abs(dx);
        const solapY = minDy - Math.abs(dy);

        if (solapX > 0 && solapY > 0) {
          huboColision = true;
          const moverX = solapX < solapY;
          const signoX = dx === 0 ? (i % 2 === 0 ? 1 : -1) : Math.sign(dx);
          const signoY = dy === 0 ? (j % 2 === 0 ? 1 : -1) : Math.sign(dy);

          if (idA === idFijo) {
            if (moverX) pB.x += signoX * solapX;
            else pB.y += signoY * solapY;
          } else if (idB === idFijo) {
            if (moverX) pA.x -= signoX * solapX;
            else pA.y -= signoY * solapY;
          } else if (moverX) {
            pA.x -= signoX * (solapX / 2);
            pB.x += signoX * (solapX / 2);
          } else {
            pA.y -= signoY * (solapY / 2);
            pB.y += signoY * (solapY / 2);
          }
        }
      }
    }
    if (!huboColision) break;
  }
}

export function calcularPosicionesAgrupado(
  modelo: DetalleEstructuraModeloAdmin,
  dimensiones: Map<string, DimensionesNodoGrafo>,
): Map<string, PosicionXY> {
  const posiciones = new Map<string, PosicionXY>();
  const nodoObj =
    modelo.nodos.find((n) => n.es_objetivo || n.id === modelo.objetivo) ?? modelo.nodos[0];
  if (!nodoObj) return posiciones;

  const otros = modelo.nodos.filter((n) => n.id !== nodoObj.id);
  const k = otros.length;

  // Red muy pequeña (2 a 4 nodos totales): arco compacto y limpio bajo el objetivo
  if (k <= 3) {
    posiciones.set(nodoObj.id, { x: 0, y: -92 });
    const pasoX = 240;
    const inicioX = -((k - 1) * pasoX) / 2;
    otros.forEach((n, idx) => {
      const curvaY = k === 3 && idx === 1 ? 105 : 85;
      posiciones.set(n.id, { x: inicioX + idx * pasoX, y: curvaY });
    });
    resolverColisiones(posiciones, dimensiones, nodoObj.id, 30, 26);
    return posiciones;
  }

  // Objetivo anclado al centro como protagonista visual
  posiciones.set(nodoObj.id, { x: 0, y: 0 });

  const ordenTree = construirMapaOrdenFeatureTree(modelo);
  const grados = gradosInternos(modelo);
  const padresObjetivo = new Set(nodoObj.padres);

  // Ordenar por categoría clínica + afinidad en árbol TAN para acortar flechas entre vecinos
  const ordenados = [...otros].sort((a, b) => {
    const aPadreObj = padresObjetivo.has(a.id) ? 0 : 1;
    const bPadreObj = padresObjetivo.has(b.id) ? 0 : 1;
    if (aPadreObj !== bPadreObj) return aPadreObj - bPadreObj;

    const catA = VISUAL_CATEGORIA_NODO[a.categoria]?.orden ?? 9;
    const catB = VISUAL_CATEGORIA_NODO[b.categoria]?.orden ?? 9;
    if (catA !== catB) return catA - catB;

    return (ordenTree.get(a.id) ?? 0) - (ordenTree.get(b.id) ?? 0);
  });

  // Elipse panorámica compacta adaptada a relación 16:9 del lienzo
  const rxBase = k <= 7 ? 320 : 418 + Math.max(0, k - 9) * 20;
  const ryBase = k <= 7 ? 192 : 254 + Math.max(0, k - 9) * 14;
  const anguloInicial = -Math.PI * 0.82; // Arranca arriba-izquierda (demográficas y antecedentes)

  ordenados.forEach((nodo, idx) => {
    const fraccion = idx / k;
    const angulo = anguloInicial + fraccion * Math.PI * 2;
    const grado = grados.get(nodo.id) ?? 0;
    // En redes TAN medianas/grandes, los nodos articuladores (hubs) se acercan ligeramente al anillo interior
    const factorRadio = k >= 9 && grado >= 3 ? 0.84 : k >= 12 && idx % 2 === 1 ? 1.05 : 1.0;

    posiciones.set(nodo.id, {
      x: Math.round(Math.cos(angulo) * rxBase * factorRadio),
      y: Math.round(Math.sin(angulo) * ryBase * factorRadio),
    });
  });

  resolverColisiones(posiciones, dimensiones, nodoObj.id, 22, 18, 60);
  return posiciones;
}

export function calcularPosicionesRadial(
  modelo: DetalleEstructuraModeloAdmin,
  dimensiones: Map<string, DimensionesNodoGrafo>,
): Map<string, PosicionXY> {
  const posiciones = new Map<string, PosicionXY>();
  const nodoObj =
    modelo.nodos.find((n) => n.es_objetivo || n.id === modelo.objetivo) ?? modelo.nodos[0];
  if (!nodoObj) return posiciones;

  posiciones.set(nodoObj.id, { x: 0, y: 0 });
  const otros = modelo.nodos.filter((n) => n.id !== nodoObj.id);
  const k = otros.length;

  if (k <= 7) {
    const rx = k <= 4 ? 290 : 345;
    const ry = k <= 4 ? 185 : 210;
    const anguloBase = -Math.PI / 2;
    otros.forEach((nodo, idx) => {
      const angulo = anguloBase + (idx / Math.max(1, k)) * Math.PI * 2;
      posiciones.set(nodo.id, {
        x: Math.round(Math.cos(angulo) * rx),
        y: Math.round(Math.sin(angulo) * ry),
      });
    });
    resolverColisiones(posiciones, dimensiones, nodoObj.id, 28, 24);
    return posiciones;
  }

  // Dos anillos concéntricos para redes medianas/grandes: hubs internos y periferia externa
  const grados = gradosInternos(modelo);
  const ordenadosPorGrado = [...otros].sort(
    (a, b) => (grados.get(b.id) ?? 0) - (grados.get(a.id) ?? 0),
  );
  const tamAnillo1 = Math.min(5, Math.max(4, Math.floor(k * 0.38)));
  const anillo1 = ordenadosPorGrado.slice(0, tamAnillo1);
  const anillo2 = ordenadosPorGrado.slice(tamAnillo1);

  anillo1.forEach((nodo, idx) => {
    const ang = -Math.PI / 2 + (idx / anillo1.length) * Math.PI * 2;
    posiciones.set(nodo.id, {
      x: Math.round(Math.cos(ang) * 320),
      y: Math.round(Math.sin(ang) * 205),
    });
  });

  anillo2.forEach((nodo, idx) => {
    const ang = -Math.PI / 2 + Math.PI / anillo2.length + (idx / anillo2.length) * Math.PI * 2;
    posiciones.set(nodo.id, {
      x: Math.round(Math.cos(ang) * 575),
      y: Math.round(Math.sin(ang) * 360),
    });
  });

  resolverColisiones(posiciones, dimensiones, nodoObj.id, 30, 26, 65);
  return posiciones;
}

export function calcularPosicionesJerarquico(
  modelo: DetalleEstructuraModeloAdmin,
  dimensiones: Map<string, DimensionesNodoGrafo>,
): Map<string, PosicionXY> {
  const posiciones = new Map<string, PosicionXY>();
  const nodoObj =
    modelo.nodos.find((n) => n.es_objetivo || n.id === modelo.objetivo) ?? modelo.nodos[0];
  if (!nodoObj) return posiciones;

  const idObj = nodoObj.id;
  const padresObjetivo = new Set(nodoObj.padres);
  const aristasInternas = contarAristasEntreVariables(modelo);

  // Calcular niveles reales respetando el árbol interno en redes TAN
  const niveles = new Map<string, number>();

  for (const pId of padresObjetivo) {
    niveles.set(pId, 0);
  }
  const nivelObj = padresObjetivo.size > 0 ? 1 : 0;
  niveles.set(idObj, nivelObj);

  const restantes = modelo.nodos.filter((n) => !niveles.has(n.id));

  if (aristasInternas === 0) {
    // Red estrella (clínica): dividir en 2 filas compactas si hay más de 4 hijos
    const porFila = restantes.length <= 4 ? restantes.length : Math.ceil(restantes.length / 2);
    const ordenados = [...restantes].sort(
      (a, b) =>
        (VISUAL_CATEGORIA_NODO[a.categoria]?.orden ?? 9) -
        (VISUAL_CATEGORIA_NODO[b.categoria]?.orden ?? 9),
    );
    ordenados.forEach((n, idx) => {
      const fila = Math.floor(idx / porFila);
      niveles.set(n.id, nivelObj + 1 + fila);
    });
  } else {
    // Red TAN: profundidades del subgrafo de variables (sin colapsar todo a nivel 1)
    const padresInt = new Map<string, string[]>();
    for (const n of restantes) {
      padresInt.set(n.id, []);
    }
    for (const a of modelo.aristas) {
      if (a.origen !== idObj && a.destino !== idObj && padresInt.has(a.destino)) {
        padresInt.get(a.destino)!.push(a.origen);
      }
    }

    const prof = new Map<string, number>();
    const calcularProf = (id: string, visitados: Set<string>): number => {
      if (prof.has(id)) return prof.get(id)!;
      if (visitados.has(id)) return 1;
      visitados.add(id);
      const ps = (padresInt.get(id) ?? []).filter((p) => !padresObjetivo.has(p));
      const d = ps.length === 0 ? 1 : 1 + Math.max(...ps.map((p) => calcularProf(p, visitados)));
      prof.set(id, d);
      return d;
    };

    for (const n of restantes) {
      const d = Math.min(calcularProf(n.id, new Set()), 4);
      niveles.set(n.id, nivelObj + d);
    }
  }

  // Agrupar por nivel y dividir niveles demasiado anchos (máx 4 nodos por fila)
  const filasBrutas = new Map<number, NodoModeloAdmin[]>();
  for (const n of modelo.nodos) {
    const lvl = niveles.get(n.id) ?? nivelObj + 1;
    const arr = filasBrutas.get(lvl) ?? [];
    arr.push(n);
    filasBrutas.set(lvl, arr);
  }

  const filasFinales: NodoModeloAdmin[][] = [];
  const nivelesOrdenados = Array.from(filasBrutas.keys()).sort((a, b) => a - b);
  for (const lvl of nivelesOrdenados) {
    const grupo = filasBrutas.get(lvl)!;
    const maxPorFila = 4;
    if (grupo.length <= maxPorFila) {
      filasFinales.push(grupo);
    } else {
      const numSubfilas = Math.ceil(grupo.length / maxPorFila);
      const tam = Math.ceil(grupo.length / numSubfilas);
      for (let i = 0; i < grupo.length; i += tam) {
        filasFinales.push(grupo.slice(i, i + tam));
      }
    }
  }

  const pasoY = 148;
  const inicioY = -((filasFinales.length - 1) * pasoY) / 2;

  filasFinales.forEach((fila, filaIdx) => {
    const y = inicioY + filaIdx * pasoY;
    const anchos = fila.map((n) => (dimensiones.get(n.id)?.width ?? 200) + 42);
    const anchoTotal = anchos.reduce((acc, w) => acc + w, 0);
    let cursorX = -anchoTotal / 2;

    fila.forEach((n, idx) => {
      const w = anchos[idx];
      posiciones.set(n.id, {
        x: Math.round(cursorX + w / 2),
        y: Math.round(y),
      });
      cursorX += w;
    });
  });

  resolverColisiones(posiciones, dimensiones, idObj, 28, 26, 40);
  return posiciones;
}
