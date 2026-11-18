import { Component, input } from '@angular/core';

import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';


// Lista de signos vitales utilizados por el formulario.
export const CAMPOS_SIGNOS = [
  {
    nombre: 'sistolica',
    etiqueta: 'Presión sistólica',
    unidad: 'mmHg',
    min: 50,
    max: 250,
    requerido: true,
  },
  {
    nombre: 'diastolica',
    etiqueta: 'Presión diastólica',
    unidad: 'mmHg',
    min: 30,
    max: 150,
    requerido: true,
  },
  {
    nombre: 'glucosa',
    etiqueta: 'Glucosa',
    unidad: 'mg/dL',
    min: 20,
    max: 600,
    requerido: true,
  },
  {
    nombre: 'temperatura',
    etiqueta: 'Temperatura',
    unidad: '°C',
    min: 30,
    max: 45,
    requerido: true,
  },
  {
    nombre: 'saturacion',
    etiqueta: 'Saturación de oxígeno',
    unidad: '%',
    min: 50,
    max: 100,
    requerido: false,
  },
  {
    nombre: 'frecuencia',
    etiqueta: 'Frecuencia cardíaca',
    unidad: 'lpm',
    min: 30,
    max: 220,
    requerido: false,
  },
  {
    nombre: 'frecuenciaRespiratoria',
    etiqueta: 'Frecuencia respiratoria',
    unidad: 'rpm',
    min: 5,
    max: 60,
    requerido: false,
  },
];


// Crea el grupo de signos vitales utilizado
// dentro del formulario principal de la consulta.
export function crearFormSignosVitales(
  fb: FormBuilder,
) {
  const controles: Record<string, any> = {};

  for (const campo of CAMPOS_SIGNOS) {
    const validadores = [
      Validators.min(campo.min),
      Validators.max(campo.max),
    ];

    if (campo.requerido) {
      validadores.push(
        Validators.required,
      );
    }

    controles[campo.nombre] = [
      null,
      validadores,
    ];
  }

  return fb.group(controles);
}


@Component({
  selector: 'app-signos-vitales',
  imports: [
    ReactiveFormsModule,
  ],
  templateUrl: './signos-vitales.html',
  styleUrl: './signos-vitales.css',
})
export class SignosVitales {
  // Recibe el grupo signosVitales
  // creado por el componente padre.
  form = input.required<FormGroup>();

  protected readonly grupos = [
    { titulo: 'Mediciones obligatorias', campos: CAMPOS_SIGNOS.filter((campo) => campo.requerido) },
    { titulo: 'Mediciones opcionales', campos: CAMPOS_SIGNOS.filter((campo) => !campo.requerido) },
  ];


  invalido(nombre: string): boolean {
    const control = this.form().get(nombre);

    return Boolean(
      control
      && control.invalid
      && control.touched
    );
  }


  mensajeError(
    nombre: string,
    min: number,
    max: number,
  ): string {
    const control = this.form().get(nombre);

    if (control?.hasError('required')) {
      return 'Campo obligatorio';
    }

    return `Valor entre ${min} y ${max}`;
  }
}
