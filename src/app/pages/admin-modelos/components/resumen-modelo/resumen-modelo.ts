import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import {
  DetalleCatalogoModeloAdmin,
  traducirEstadoEstructura,
  traducirEstadoModelo,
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

  readonly queEstima = computed<string>(() => {
    const det = this.detalle();
    switch (det.tipo_categoria) {
      case 'clinico':
        return `Probabilidad experimental de ${det.nombre_legible} según las evidencias compatibles con la red (${det.objetivo}).`;
      case 'epidemiologico':
        return `Probabilidad poblacional estimada de registro CIE-10 compatible con ${det.nombre_legible} en SUSALUD según edad, sexo y mes (${det.objetivo}).`;
      case 'experimental':
        return `Asociación probabilística exploratoria para ${det.nombre_legible} en prestaciones SUSALUD (${det.objetivo}).`;
      case 'sintetico_experimental':
        return `Modelo bayesiano sintético experimental (${det.objetivo}) ejecutado de forma complementaria en consulta sin integrar el ranking clínico principal.`;
      case 'bloqueado':
        return `Modelo bloqueado para inferencia de ${det.nombre_legible} (${det.objetivo}); disponible solo para inspección de estructura y métricas.`;
      case 'conceptual':
        return `Diseño conceptual no entrenado para ${det.nombre_legible} (${det.objetivo}).`;
    }
  });

  readonly entradasPrincipales = computed<string>(() => {
    const det = this.detalle();
    if (det.tipo_categoria === 'conceptual') {
      const req = det.diseno_conceptual?.variables_clinicas_requeridas ?? [];
      return req.length > 0
        ? req.join(' · ')
        : 'Variables clínicas requeridas pendientes de cohorte.';
    }
    const legibles = det.nodos
      .filter((n) => !n.es_objetivo && n.id !== det.objetivo)
      .map((n) => n.nombre_legible);
    return legibles.length > 0
      ? legibles.join(' · ')
      : det.variables_evidencia.join(' · ');
  });

  readonly fuentePoblacion = computed<string>(() => {
    const det = this.detalle();
    switch (det.tipo_categoria) {
      case 'clinico':
        return 'Cohorte clínica de desarrollo ProSys · Probabilidad de ausencia y presencia';
      case 'epidemiologico':
        return 'Fuente: SUSALUD TEDEF 2025 · Asociación demográfica y temporal';
      case 'experimental':
        return 'Fuente: SUSALUD TEDEF 2025 · Uso: inspección administrativa';
      case 'sintetico_experimental':
        return `Origen: SINTETICO (${det.cantidad_registros_sinteticos ?? 20000} registros sintéticos · Generador v${det.version_generador ?? '1.0.0'})`;
      case 'bloqueado':
        return 'Fuente: SUSALUD TEDEF 2025 · No disponible para simulación';
      case 'conceptual': {
        const pac = det.diseno_conceptual?.pacientes_reales ?? 2;
        return `No disponible para simulación · ${pac} pacientes reales · Sin archivo PKL`;
      }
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
