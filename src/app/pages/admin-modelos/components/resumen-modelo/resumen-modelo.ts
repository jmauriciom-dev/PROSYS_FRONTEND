import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import {
  CategoriaNodo,
  DetalleCatalogoModeloAdmin,
  InfoVisualCategoriaNodo,
  NodoModeloAdmin,
  traducirEstadoEstructura,
  traducirEstadoModelo,
  VISUAL_CATEGORIA_NODO,
} from '../../../../core/models/admin-modelos';

function leerNumero(
  obj: Record<string, unknown> | null | undefined,
  clave: string,
): number | null {
  if (!obj) return null;
  const val = obj[clave];
  return typeof val === 'number' && Number.isFinite(val) ? val : null;
}

function leerObjeto(
  obj: Record<string, unknown> | null | undefined,
  clave: string,
): Record<string, unknown> | null {
  if (!obj) return null;
  const val = obj[clave];
  return typeof val === 'object' && val !== null ? (val as Record<string, unknown>) : null;
}

interface GrupoVariablesResumen {
  info: InfoVisualCategoriaNodo;
  nodos: NodoModeloAdmin[];
}

@Component({
  selector: 'app-resumen-modelo',
  standalone: true,
  imports: [DecimalPipe],
  templateUrl: './resumen-modelo.html',
  styleUrl: './resumen-modelo.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResumenModeloComponent {
  readonly detalle = input.required<DetalleCatalogoModeloAdmin>();
  readonly abrirEstructura = output<void>();

  readonly queEstima = computed<string>(() => {
    const det = this.detalle();
    switch (det.tipo_categoria) {
      case 'clinico':
        return `Estima la probabilidad experimental de ${det.nombre_legible} a partir de los signos, síntomas y antecedentes compatibles con la red (${det.objetivo}).`;
      case 'epidemiologico':
        return `Estima la probabilidad poblacional de registro CIE-10 compatible con ${det.nombre_legible} en SUSALUD según edad, sexo y mes (${det.objetivo}).`;
      case 'experimental':
        return `Describe la asociación probabilística exploratoria para ${det.nombre_legible} en prestaciones SUSALUD (${det.objetivo}).`;
      case 'sintetico_experimental':
        return `Red bayesiana sintética experimental (${det.objetivo}) en proceso de mejora. Se inspecciona de forma complementaria sin integrar el ranking clínico principal.`;
      case 'bloqueado':
        return `Modelo bloqueado para inferencia de ${det.nombre_legible} (${det.objetivo}); disponible únicamente para inspección estructural y de métricas.`;
      case 'conceptual':
        return `Especificación conceptual aún no entrenada para ${det.nombre_legible} (${det.objetivo}).`;
    }
  });

  readonly gruposVariables = computed<GrupoVariablesResumen[]>(() => {
    const det = this.detalle();
    const variables = det.nodos.filter((n) => !n.es_objetivo && n.id !== det.objetivo);
    const mapa = new Map<CategoriaNodo, NodoModeloAdmin[]>();
    for (const v of variables) {
      const arr = mapa.get(v.categoria) ?? [];
      arr.push(v);
      mapa.set(v.categoria, arr);
    }
    return Array.from(mapa.entries())
      .map(([cat, nodos]) => ({
        info: VISUAL_CATEGORIA_NODO[cat] ?? VISUAL_CATEGORIA_NODO.otra,
        nodos,
      }))
      .sort((a, b) => a.info.orden - b.info.orden);
  });

  readonly variablesConceptuales = computed<string[]>(() => {
    const det = this.detalle();
    if (det.tipo_categoria !== 'conceptual') return [];
    return det.diseno_conceptual?.variables_clinicas_requeridas ?? [];
  });

  readonly fuentePoblacion = computed<string>(() => {
    const det = this.detalle();
    switch (det.tipo_categoria) {
      case 'clinico':
        return 'Cohorte clínica de desarrollo ProSys';
      case 'epidemiologico':
        return 'Fuente: SUSALUD TEDEF 2025';
      case 'experimental':
        return 'Fuente: SUSALUD TEDEF 2025 · Inspección administrativa';
      case 'sintetico_experimental':
        return `Origen: SINTETICO · ${det.cantidad_registros_sinteticos ?? 20000} registros · Generador v${det.version_generador ?? '1.0.0'}`;
      case 'bloqueado':
        return 'Fuente: SUSALUD TEDEF 2025 · No disponible para simulación';
      case 'conceptual': {
        const pac = det.diseno_conceptual?.pacientes_reales ?? 2;
        return `${pac} pacientes reales · Sin archivo PKL`;
      }
    }
  });

  readonly naturalezaMetricas = computed<string>(() => {
    const det = this.detalle();
    switch (det.tipo_categoria) {
      case 'clinico':
        return 'Evaluación interna sobre partición de prueba clínica (no validación prospectiva)';
      case 'sintetico_experimental':
        return 'Métricas calculadas sobre datos sintéticos; no representan rendimiento clínico real';
      case 'epidemiologico':
      case 'experimental':
      case 'bloqueado':
        return 'Evaluación poblacional sobre registros históricos SUSALUD TEDEF 2025';
      case 'conceptual':
        return 'Sin entrenamiento ni métricas empíricas';
    }
  });

  readonly estadoResumen = computed<string>(() => {
    const det = this.detalle();
    return `${traducirEstadoModelo(det.estado, det.tipo_categoria)} · ${traducirEstadoEstructura(
      det.tiene_pkl,
      det.validado,
    )}`;
  });

  readonly limitacionPrincipal = computed<string>(() => {
    const det = this.detalle();
    if (det.tipo_categoria === 'conceptual' && det.diseno_conceptual?.motivo_bloqueo) {
      return det.diseno_conceptual.motivo_bloqueo;
    }
    if (det.limitaciones.length > 0) {
      return det.limitaciones[0];
    }
    if (det.advertencias.length > 0) {
      return det.advertencias[0];
    }
    return 'El resultado no constituye diagnóstico médico.';
  });

  readonly rocAuc = computed<number | null>(() => {
    const det = this.detalle();
    if (det.tipo_categoria === 'clinico') {
      return det.detalle_clinico?.metricas.roc_auc ?? null;
    }
    if (det.tipo_categoria === 'sintetico_experimental') {
      return leerNumero(leerObjeto(det.metricas_sinteticas_detalle, 'test'), 'roc_auc');
    }
    return leerNumero(det.metricas_epidemiologicas, 'roc_auc');
  });

  readonly prAuc = computed<number | null>(() => {
    const det = this.detalle();
    if (det.tipo_categoria === 'clinico') {
      return null;
    }
    if (det.tipo_categoria === 'sintetico_experimental') {
      return leerNumero(leerObjeto(det.metricas_sinteticas_detalle, 'test'), 'pr_auc');
    }
    return leerNumero(det.metricas_epidemiologicas, 'pr_auc');
  });

  readonly contextoUmbral = computed<string | null>(() => {
    const det = this.detalle();
    if (det.tipo_categoria !== 'epidemiologico') return null;
    const estadoUmbral = det.metricas_epidemiologicas?.['estado_umbral'];
    if (estadoUmbral === 'PENDIENTE_REVISION' || det.clave === 'cancer_pulmon') {
      return 'Umbral operativo: PENDIENTE_REVISION (sin clasificación binaria positiva/negativa).';
    }
    return null;
  });
}
