import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Enfermedades, crearFormEnfermedades } from './tabs/enfermedades/enfermedades';
import { Sintomas, crearFormSintomas } from './tabs/sintomas/sintomas';
import { SignosVitales, crearFormSignosVitales } from './tabs/signos-vitales/signos-vitales';
import { Antecedentes, crearFormAntecedentes } from './tabs/antecedentes/antecedentes';

@Component({
  selector: 'app-registro-consulta',
  imports: [ReactiveFormsModule, Enfermedades, Sintomas, SignosVitales, Antecedentes],
  templateUrl: './registro-consulta.html',
  styleUrl: './registro-consulta.css',
})
export class RegistroConsulta {
  private fb = inject(FormBuilder);

  // Un solo formulario padre; cada pestaña maneja su propio grupo.
  form = this.fb.group({
    enfermedades: crearFormEnfermedades(this.fb),
    sintomas: crearFormSintomas(this.fb),
    signosVitales: crearFormSignosVitales(this.fb),
    antecedentes: crearFormAntecedentes(this.fb),
  });

  pestanas = [
    { id: 'enfermedades', texto: 'Enfermedades' },
    { id: 'sintomas', texto: 'Síntomas' },
    { id: 'signosVitales', texto: 'Signos vitales' },
    { id: 'antecedentes', texto: 'Antecedentes' },
  ];

  pestanaActiva = signal('signosVitales');
  mensaje = signal('');

  // Marca con un punto rojo la pestaña que tiene errores
  tieneErrores(id: string): boolean {
    const g = this.form.get(id);
    return !!g && g.invalid && g.touched;
  }

  guardar() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.mensaje.set('Revisa los campos marcados en rojo.');
      return;
    }
    // Todavía no hay backend: solo mostramos los datos en la consola del navegador.
    console.log('Consulta:', this.form.getRawValue());
    this.mensaje.set('Consulta lista para enviar (aún sin conexión al backend).');
  }
}
