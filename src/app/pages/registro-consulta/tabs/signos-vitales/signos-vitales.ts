import { Component, input } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

// Lista de campos: para agregar o quitar un signo vital solo se toca esta lista.
export const CAMPOS_SIGNOS = [
  { nombre: 'sistolica',   etiqueta: 'Presión sistólica',      unidad: 'mmHg',  min: 50, max: 250, requerido: true },
  { nombre: 'diastolica',  etiqueta: 'Presión diastólica',     unidad: 'mmHg',  min: 30, max: 150, requerido: true },
  { nombre: 'glucosa',     etiqueta: 'Glucosa',                unidad: 'mg/dL', min: 20, max: 600, requerido: true },
  { nombre: 'temperatura', etiqueta: 'Temperatura',            unidad: '°C',    min: 30, max: 45,  requerido: true },
  { nombre: 'saturacion',  etiqueta: 'Saturación de oxígeno',  unidad: '%',     min: 50, max: 100, requerido: false },
  { nombre: 'frecuencia',  etiqueta: 'Frecuencia cardíaca',    unidad: 'lpm',   min: 30, max: 220, requerido: false },
];

// El formulario padre llama a esta función para crear el grupo de esta pestaña.
export function crearFormSignosVitales(fb: FormBuilder) {
  const controles: Record<string, any> = {};
  for (const c of CAMPOS_SIGNOS) {
    const validadores = [Validators.min(c.min), Validators.max(c.max)];
    if (c.requerido) validadores.push(Validators.required);
    controles[c.nombre] = [null, validadores];
  }
  return fb.group(controles);
}

@Component({
  selector: 'app-signos-vitales',
  imports: [ReactiveFormsModule],
  templateUrl: './signos-vitales.html',
  styleUrl: '../tab-comun.css',
})
export class SignosVitales {
  form = input.required<FormGroup>(); // recibe el grupo "signosVitales" del padre
  campos = CAMPOS_SIGNOS;

  invalido(nombre: string): boolean {
    const c = this.form().get(nombre);
    return !!c && c.invalid && c.touched;
  }

  mensajeError(nombre: string, min: number, max: number): string {
    const c = this.form().get(nombre);
    if (c?.hasError('required')) return 'Campo obligatorio';
    return `Valor entre ${min} y ${max}`;
  }
}
