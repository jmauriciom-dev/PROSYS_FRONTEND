import { Component, input } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';

// Grupo del formulario de esta pestaña: aquí se agregan los controles.
export function crearFormSintomas(fb: FormBuilder) {
  return fb.group({});
}

@Component({
  selector: 'app-sintomas',
  imports: [],
  templateUrl: './sintomas.html',
  styleUrl: '../tab-comun.css',
})
export class Sintomas {
  form = input.required<FormGroup>();
}
