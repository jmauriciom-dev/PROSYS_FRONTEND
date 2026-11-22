import { DecimalPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import {
  ModeloEpidemiologicoResumen,
  RespuestaInferenciaEpidemiologica,
} from '../../core/models/epidemiologia';
import { EpidemiologiaService } from '../../core/services/epidemiologia.service';

@Component({
  selector: 'app-epidemiologia',
  standalone: true,
  imports: [ReactiveFormsModule, DecimalPipe],
  templateUrl: './epidemiologia.html',
  styleUrl: './epidemiologia.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Epidemiologia implements OnInit {
  private readonly epiService = inject(EpidemiologiaService);
  private readonly destroyRef = inject(DestroyRef);

  readonly gruposEdad: readonly string[] = [
    '0-11',
    '12-17',
    '18-29',
    '30-44',
    '45-59',
    '60-74',
    '75+',
    'DESCONOCIDO',
  ];

  readonly opcionesSexo: readonly { valor: string; etiqueta: string }[] = [
    { valor: 'F', etiqueta: 'Femenino (F)' },
    { valor: 'M', etiqueta: 'Masculino (M)' },
  ];

  readonly meses: readonly { valor: string; etiqueta: string }[] = [
    { valor: '01', etiqueta: '01 - Enero' },
    { valor: '02', etiqueta: '02 - Febrero' },
    { valor: '03', etiqueta: '03 - Marzo' },
    { valor: '04', etiqueta: '04 - Abril' },
    { valor: '05', etiqueta: '05 - Mayo' },
    { valor: '06', etiqueta: '06 - Junio' },
    { valor: '07', etiqueta: '07 - Julio' },
    { valor: '08', etiqueta: '08 - Agosto' },
    { valor: '09', etiqueta: '09 - Septiembre' },
    { valor: '10', etiqueta: '10 - Octubre' },
    { valor: '11', etiqueta: '11 - Noviembre' },
    { valor: '12', etiqueta: '12 - Diciembre (agrupado)' },
  ];

  readonly formulario = new FormGroup({
    grupo_edad: new FormControl<string>('30-44', { nonNullable: true }),
    sexo: new FormControl<string>('F', { nonNullable: true }),
    mes: new FormControl<string>('11', { nonNullable: true }),
  });

  readonly modelosBase = signal<ModeloEpidemiologicoResumen[]>([]);
  readonly resultado = signal<RespuestaInferenciaEpidemiologica | null>(null);
  readonly cargandoModelos = signal<boolean>(true);
  readonly calculando = signal<boolean>(false);
  readonly error = signal<string | null>(null);

  readonly tarjetas = computed(() => {
    const inf = this.resultado();
    if (inf) {
      return inf.modelos.map((m) => ({
        modelo_id: m.modelo_id,
        nombre: m.nombre,
        tipo_modelo: m.tipo_modelo,
        estado: m.estado,
        probabilidad: m.probabilidad,
        probabilidad_porcentaje: m.probabilidad_porcentaje,
        prevalencia_referencia: m.prevalencia_referencia,
        ratio_sobre_prevalencia: m.ratio_sobre_prevalencia,
        umbral_operativo: m.umbral_operativo,
        estado_umbral: m.estado_umbral,
        supera_umbral_experimental: m.supera_umbral_experimental,
        etiqueta_umbral: m.etiqueta_umbral,
        roc_auc: m.metricas.roc_auc,
        pr_auc: m.metricas.pr_auc,
        brier_score: m.metricas.brier_score,
        variables_utilizadas: Object.entries(m.evidencias_utilizadas).map(
          ([k, v]) => `${k}=${v}`,
        ),
        limitaciones: m.limitaciones,
        advertencias: m.advertencias,
        tieneCalculo: true,
      }));
    }

    return this.modelosBase().map((m) => ({
      modelo_id: m.modelo_id,
      nombre: m.nombre,
      tipo_modelo: m.tipo_modelo,
      estado: m.estado,
      probabilidad: null as number | null,
      probabilidad_porcentaje: null as number | null,
      prevalencia_referencia: m.prevalencia_referencia,
      ratio_sobre_prevalencia: null as number | null,
      umbral_operativo: m.umbral_operativo,
      estado_umbral: m.estado_umbral,
      supera_umbral_experimental: null as boolean | null,
      etiqueta_umbral: null as string | null,
      roc_auc: m.metricas.roc_auc,
      pr_auc: m.metricas.pr_auc,
      brier_score: m.metricas.brier_score,
      variables_utilizadas: m.variables_entrada,
      limitaciones: m.limitaciones,
      advertencias: [m.advertencia],
      tieneCalculo: false,
    }));
  });

  ngOnInit(): void {
    this.cargarModelos();
  }

  cargarModelos(): void {
    this.cargandoModelos.set(true);
    this.error.set(null);

    this.epiService
      .listarModelos()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (lista) => {
          this.modelosBase.set(lista);
          this.cargandoModelos.set(false);
        },
        error: () => {
          this.cargandoModelos.set(false);
          this.error.set('No fue posible cargar el catálogo de modelos epidemiológicos.');
        },
      });
  }

  calcularAsociacion(): void {
    this.calculando.set(true);
    this.error.set(null);
    const raw = this.formulario.getRawValue();
    const payload = {
      grupo_edad: raw.grupo_edad || null,
      sexo: raw.sexo || null,
      mes: raw.mes || null,
    };

    this.epiService
      .inferir(payload)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (resp) => {
          this.resultado.set(resp);
          this.calculando.set(false);
        },
        error: () => {
          this.calculando.set(false);
          this.error.set('No fue posible calcular la asociación epidemiológica estimada.');
        },
      });
  }

  limpiarResultado(): void {
    this.resultado.set(null);
    this.error.set(null);
  }
}
