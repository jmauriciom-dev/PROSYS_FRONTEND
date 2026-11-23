import { DecimalPipe, KeyValuePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import {
  DetalleCatalogoModeloAdmin,
  DetalleEstructuraModeloAdmin,
  traducirEstadoEstructura,
  traducirEstadoModelo,
} from '../../../../core/models/admin-modelos';

function leerCampoNumerico(
  obj: Record<string, unknown> | null | undefined,
  clave: string,
): number | null {
  if (!obj) return null;
  const val = obj[clave];
  return typeof val === 'number' && Number.isFinite(val) ? val : null;
}

@Component({
  selector: 'app-ficha-modelo',
  standalone: true,
  imports: [DecimalPipe, KeyValuePipe],
  templateUrl: './ficha-modelo.html',
  styleUrl: './ficha-modelo.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FichaModeloComponent {
  readonly detalle = input.required<DetalleEstructuraModeloAdmin>();
  readonly detalleCatalogo = input<DetalleCatalogoModeloAdmin | null>(null);
  readonly textoNoDisponible = 'No disponible en los metadatos del modelo';
  readonly mensajeAccion = signal<string | null>(null);

  readonly metricasEpi = computed(() => {
    const cat = this.detalleCatalogo();
    if (
      !cat
      || cat.tipo_categoria === 'clinico'
      || cat.tipo_categoria === 'sintetico_experimental'
      || !cat.metricas_epidemiologicas
    ) {
      return null;
    }
    const m = cat.metricas_epidemiologicas;
    return {
      roc_auc: leerCampoNumerico(m, 'roc_auc'),
      pr_auc: leerCampoNumerico(m, 'pr_auc'),
      brier_score: leerCampoNumerico(m, 'brier_score'),
      log_loss: leerCampoNumerico(m, 'log_loss'),
      ece: leerCampoNumerico(m, 'ece'),
      prevalencia_base: leerCampoNumerico(m, 'prevalencia_base'),
      ratio_pr_sobre_prevalencia: leerCampoNumerico(m, 'ratio_pr_sobre_prevalencia'),
      n_pacientes_test: leerCampoNumerico(m, 'n_pacientes_test'),
      positivos_test: leerCampoNumerico(m, 'positivos_test'),
      umbral_operativo: leerCampoNumerico(m, 'umbral_operativo'),
      estado_umbral: typeof m['estado_umbral'] === 'string' ? m['estado_umbral'] : 'No disponible',
    };
  });

  readonly metadatosSinteticosAdmin = computed(() => {
    const cat = this.detalleCatalogo();
    if (!cat || cat.tipo_categoria !== 'sintetico_experimental') {
      return null;
    }
    const ms = (cat.metricas_sinteticas_detalle ?? {}) as Record<string, unknown>;
    const test = (ms['test'] as Record<string, unknown> | undefined) ?? null;
    return {
      origen_datos: cat.origen_datos ?? 'SINTETICO',
      uso_clinico_validado: cat.uso_clinico_validado ?? false,
      validacion_clinica: cat.validacion_clinica ?? false,
      version_generador: cat.version_generador ?? '1.0.0',
      cantidad_registros_sinteticos: cat.cantidad_registros_sinteticos ?? 20000,
      banner_sintetico:
        cat.banner_sintetico
        ?? 'Entrenado con datos sintéticos. Las métricas no representan rendimiento clínico real.',
      pr_auc: leerCampoNumerico(test, 'pr_auc'),
      prevalencia_sintetica: leerCampoNumerico(test, 'prevalencia_observada'),
    };
  });

  estadoLegible(estado: string): string {
    const cat = this.detalleCatalogo();
    return traducirEstadoModelo(estado, cat?.tipo_categoria);
  }

  estructuraLegible(): string {
    const mod = this.detalle();
    const tienePkl = Boolean(mod.archivo_pkl?.nombre_archivo);
    return `${traducirEstadoEstructura(tienePkl, mod.validado)} (${mod.validado ? 'check_model = True' : 'check_model = False'})`;
  }

  textoONoDisponible(valor: string | number | null | undefined): string {
    if (valor === null || valor === undefined || valor === '') {
      return this.textoNoDisponible;
    }
    return String(valor);
  }

  formatearNumero(valor: number | null | undefined, digitos = 4): string {
    if (valor === null || valor === undefined || Number.isNaN(valor)) {
      return this.textoNoDisponible;
    }
    return valor.toFixed(digitos);
  }

  async copiarTexto(valor: string, etiqueta: string): Promise<void> {
    if (!valor) {
      this.mensajeAccion.set(`${etiqueta} no disponible.`);
      return;
    }
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(valor);
        this.mensajeAccion.set(`${etiqueta} copiado al portapapeles.`);
      } else {
        this.mensajeAccion.set('Portapapeles no disponible en este navegador.');
      }
    } catch {
      this.mensajeAccion.set(`No se pudo copiar automáticamente ${etiqueta.toLowerCase()}.`);
    }
  }

  descargarMetadatos(): void {
    if (typeof document === 'undefined') return;
    const payload = this.detalleCatalogo() ?? this.detalle();
    const contenido = JSON.stringify(payload, null, 2);
    const blob = new Blob([contenido], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `metadatos_${this.detalle().clave}.json`;
    a.click();
    URL.revokeObjectURL(url);
    this.mensajeAccion.set(`Metadatos exportados para ${this.detalle().clave}.`);
  }
}
