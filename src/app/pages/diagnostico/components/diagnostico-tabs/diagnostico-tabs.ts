import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import type { PestanaDiagnostico } from '../../diagnostico';

@Component({
  selector: 'app-diagnostico-tabs',
  standalone: true,
  imports: [],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav class="diag-tabs" role="tablist" aria-label="Secciones del informe probabilístico">
      <button
        id="tab-eval-clinica"
        type="button"
        role="tab"
        class="diag-tab-btn"
        [class.activa]="pestanaActiva() === 'clinica'"
        [attr.aria-selected]="pestanaActiva() === 'clinica'"
        (click)="seleccionar.emit('clinica')"
      >
        Evaluación clínica
        <span class="diag-tab-chip">{{ totalClinicos() }}</span>
      </button>

      <button
        id="tab-modelos-mejora"
        type="button"
        role="tab"
        class="diag-tab-btn"
        [class.activa]="pestanaActiva() === 'experimentales'"
        [attr.aria-selected]="pestanaActiva() === 'experimentales'"
        (click)="seleccionar.emit('experimentales')"
      >
        Modelos en mejora
        <span class="diag-tab-chip experimental">{{ totalExperimentales() }}</span>
      </button>
    </nav>
  `,
  styles: `
    .diag-tabs {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
      padding: 0.75rem 1.4rem;
      border-top: 1px solid var(--color-border);
      background: #f8fbff;
    }
    .diag-tab-btn {
      display: inline-flex;
      align-items: center;
      gap: 0.45rem;
      padding: 0.5rem 0.95rem;
      border: 1px solid var(--color-border);
      border-radius: 999px;
      background: var(--color-white);
      color: var(--color-text-secondary);
      font-size: 0.82rem;
      font-weight: 700;
      cursor: pointer;
    }
    .diag-tab-btn.activa {
      border-color: var(--color-primary);
      background: var(--color-primary);
      color: #ffffff;
    }
    .diag-tab-chip {
      padding: 0.1rem 0.45rem;
      border-radius: 999px;
      background: rgba(15, 23, 42, 0.08);
      font-size: 0.72rem;
    }
    .diag-tab-btn.activa .diag-tab-chip {
      background: rgba(255, 255, 255, 0.24);
    }
  `,
})
export class DiagnosticoTabsComponent {
  readonly pestanaActiva = input.required<PestanaDiagnostico>();
  readonly totalClinicos = input.required<number>();
  readonly totalExperimentales = input.required<number>();
  readonly seleccionar = output<PestanaDiagnostico>();
}
