import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import type { PerfilClusterPrevio } from '../../../../core/models/consulta';

const NOMBRES: Record<string, string> = {
  asma: 'Asma',
  epoc: 'EPOC',
  neumonia: 'Neumonía',
  insuficiencia_respiratoria: 'Insuficiencia respiratoria',
};

@Component({
  selector: 'app-perfil-cluster',
  templateUrl: './perfil-cluster.html',
  styleUrl: './perfil-cluster.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PerfilClusterComponent {
  readonly perfil = input<PerfilClusterPrevio | null>(null);
  readonly cargando = input(false);
  readonly error = input('');

  nombreDiagnostico(codigo: string): string {
    return NOMBRES[codigo] ?? codigo.replaceAll('_', ' ');
  }
}
