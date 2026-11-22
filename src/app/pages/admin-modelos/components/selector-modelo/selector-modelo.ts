import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { ResumenCatalogoModeloAdmin } from '../../../../core/models/admin-modelos';

@Component({
  selector: 'app-selector-modelo',
  standalone: true,
  imports: [DecimalPipe],
  templateUrl: './selector-modelo.html',
  styleUrl: './selector-modelo.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SelectorModeloComponent {
  readonly modelos = input.required<ResumenCatalogoModeloAdmin[]>();
  readonly modeloSeleccionado = input<string | null>(null);
  readonly seleccionar = output<string>();

  elegir(clave: string): void {
    this.seleccionar.emit(clave);
  }
}
