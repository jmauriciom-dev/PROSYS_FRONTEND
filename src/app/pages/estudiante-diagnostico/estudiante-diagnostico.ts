import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { EvaluacionEstudianteService } from '../../core/services/evaluacion-estudiante.service';

@Component({
  selector: 'app-estudiante-diagnostico',
  imports: [RouterLink, DecimalPipe],
  templateUrl: './estudiante-diagnostico.html',
  styleUrl: './estudiante-diagnostico.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EstudianteDiagnostico {
  protected readonly resultado = inject(EvaluacionEstudianteService).resultado;

  protected nombre(valor: string): string {
    const nombres: Record<string, string> = {
      neumonia: 'Neumonía',
      insuficiencia_respiratoria: 'Insuficiencia respiratoria',
      epoc: 'EPOC',
      asma: 'Asma',
    };
    return nombres[valor] ?? valor.replaceAll('_', ' ');
  }
}
