import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { EstadoPaciente, Paciente, PacientesService, TEXTO_ESTADO, calcularEdad, formatoFecha } from '../pacientes/pacientes.service';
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
  private pacientesService = inject(PacientesService);
  pacientes = this.pacientesService.pacientes;
  pacienteId = signal<number | null>(this.pacientes()[0]?.id ?? null);

  // Un solo formulario padre; cada pestaña maneja su propio grupo.
  form = this.fb.group({
    enfermedades: crearFormEnfermedades(this.fb),
    sintomas: crearFormSintomas(this.fb),
    signosVitales: crearFormSignosVitales(this.fb),
    antecedentes: crearFormAntecedentes(this.fb),
  });

  pestanas = [
    { id: 'signosVitales', texto: 'Signos vitales' },
    { id: 'antecedentes', texto: 'Antecedentes' },
    { id: 'sintomas', texto: 'Síntomas' },
    { id: 'enfermedades', texto: 'Enfermedades' },
  ];

  pestanaActiva = signal('signosVitales');
  mensaje = signal('');
  private cambiosFormulario = signal(0);
  seccionesGuardadas = signal<Record<string, boolean>>({
    signosVitales: false,
    antecedentes: false,
    sintomas: false,
    enfermedades: false,
  });
  pacienteSeleccionado = computed(() =>
    this.pacientes().find((paciente) => paciente.id === this.pacienteId()) ?? null,
  );

  constructor() {
    for (const pestana of this.pestanas) {
      this.form.get(pestana.id)?.valueChanges.subscribe(() => {
        this.cambiosFormulario.update((cambios) => cambios + 1);
        this.seccionesGuardadas.update((estado) => ({ ...estado, [pestana.id]: false }));
      });
    }
  }

  // Marca con un punto rojo la pestaña que tiene errores
  tieneErrores(id: string): boolean {
    const g = this.form.get(id);
    return !!g && g.invalid && g.touched;
  }

  cambiarPaciente(valor: string) {
    this.pacienteId.set(valor ? Number(valor) : null);
    this.mensaje.set('');
  }

  edad(paciente: Paciente): number {
    return calcularEdad(paciente.fechaNacimiento);
  }

  fecha(iso: string | null): string {
    return formatoFecha(iso);
  }

  textoEstado(estado: EstadoPaciente): string {
    return TEXTO_ESTADO[estado];
  }

  cantidadAntecedentes(): number {
    this.cambiosFormulario();
    const grupo = this.form.controls.antecedentes;
    return ['alergias', 'cronicas', 'medicacion']
      .reduce((total, nombre) => total + (grupo.get(nombre)?.value?.length ?? 0), 0);
  }

  cantidadAlergias(): number {
    this.cambiosFormulario();
    return this.form.controls.antecedentes.controls.alergias.length;
  }

  cantidadSintomas(): number {
    this.cambiosFormulario();
    const sintomas = this.form.controls.sintomas.controls.sintomas.value;
    return sintomas.filter((sintoma) => sintoma.presente).length;
  }

  cantidadSignosVitales(): number {
    this.cambiosFormulario();
    return Object.values(this.form.controls.signosVitales.controls)
      .filter((control) => control.value !== null && control.value !== '').length;
  }

  cantidadEnfermedades(): number {
    this.cambiosFormulario();
    const enfermedades = this.form.controls.enfermedades.controls.enfermedades.value;
    return enfermedades.filter((enfermedad) => enfermedad.seleccionada).length;
  }

  seccionGuardada(id: string): boolean {
    return this.seccionesGuardadas()[id] ?? false;
  }

  textoSeccionActual(): string {
    return this.pestanas.find((pestana) => pestana.id === this.pestanaActiva())?.texto ?? 'sección';
  }

  guardarSeccion() {
    const id = this.pestanaActiva();
    const grupo = this.form.get(id);
    if (!grupo) return;

    if (grupo.invalid) {
      grupo.markAllAsTouched();
      this.mensaje.set('Revisa los campos marcados en rojo en esta sección.');
      return;
    }

    this.seccionesGuardadas.update((estado) => ({ ...estado, [id]: true }));
    this.mensaje.set(`${this.textoSeccionActual()} guardada correctamente.`);
  }

  guardar() {
    if (!this.pacienteSeleccionado()) {
      this.mensaje.set('Selecciona un paciente antes de guardar la consulta.');
      return;
    }
    if (this.pestanas.some((pestana) => !this.seccionGuardada(pestana.id))) {
      this.mensaje.set('Guarda cada sección antes de guardar la consulta completa.');
      return;
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.mensaje.set('Revisa los campos marcados en rojo.');
      return;
    }
    // Todavía no hay backend: solo mostramos los datos en la consola del navegador.
    console.log('Consulta:', {
      pacienteId: this.pacienteSeleccionado()!.id,
      datos: this.form.getRawValue(),
    });
    this.mensaje.set('Consulta lista para enviar (aún sin conexión al backend).');
  }
}
