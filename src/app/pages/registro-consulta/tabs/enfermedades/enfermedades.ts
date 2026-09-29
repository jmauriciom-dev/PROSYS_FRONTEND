import { Component, input } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';

// Grupo del formulario de esta pestaña: aquí se agregan los controles.
export function crearFormEnfermedades(fb: FormBuilder) {
  return fb.group({});
}

@Component({
  selector: 'app-enfermedades',
  imports: [],
  templateUrl: './enfermedades.html',
  styleUrl: '../tab-comun.css',
})
export class Enfermedades {
  form = input.required<FormGroup>();
}
