import { DecimalPipe, KeyValuePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { DetalleEstructuraModeloAdmin } from '../../../../core/models/admin-modelos';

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
  readonly textoNoDisponible = 'No disponible en los metadatos del modelo';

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
}
