import { Component, ElementRef, afterNextRender, inject, output, signal, viewChild } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { ESTADOS, EstadoPaciente, NuevoPaciente, PacientesService, hoyISO } from '../pacientes.service';

const TAMANO_MAX_FOTO = 2 * 1024 * 1024; // 2 MB
const TIPOS_FOTO = ['image/jpeg', 'image/png', 'image/webp'];

@Component({
  selector: 'app-paciente-form',
  imports: [ReactiveFormsModule],
  templateUrl: './paciente-form.html',
  styleUrl: './paciente-form.css',
  host: { '(document:keydown.escape)': 'cerrar.emit()' },
})
export class PacienteForm {
  private fb = inject(FormBuilder);
  private servicio = inject(PacientesService);

  // Eventos hacia la página de pacientes
  cerrar = output<void>();
  guardar = output<NuevoPaciente>();

  estados = ESTADOS;
  hoy = hoyISO();
  foto = signal<string | null>(null);
  errorFoto = signal('');
  intentoGuardar = signal(false);

  primerCampo = viewChild<ElementRef<HTMLInputElement>>('primerCampo');

  // ---- Validaciones propias ----
  private dniUnico = (c: AbstractControl): ValidationErrors | null =>
    c.value && this.servicio.existeDni(c.value) ? { duplicado: true } : null;

  private fechaPasada = (c: AbstractControl): ValidationErrors | null =>
    c.value && (c.value > this.hoy || c.value < '1900-01-01') ? { fechaInvalida: true } : null;

  private soloLetras = Validators.pattern(/^[\p{L}][\p{L}' -]*$/u);

  form = this.fb.nonNullable.group({
    nombres: ['', [Validators.required, this.soloLetras]],
    apellidos: ['', [Validators.required, this.soloLetras]],
    dni: ['', [Validators.required, Validators.pattern(/^\d{8}$/), this.dniUnico]],
    fechaNacimiento: ['', [Validators.required, this.fechaPasada]],
    estado: ['', Validators.required],
    ultimaConsulta: ['', this.fechaPasada],
  });

  constructor() {
    afterNextRender(() => this.primerCampo()?.nativeElement.focus());
  }

  // ---- Mensajes de error ----
  error(campo: keyof typeof this.form.controls): string {
    const c = this.form.controls[campo];
    if (!this.intentoGuardar() || c.valid) return '';
    if (c.hasError('required')) return 'Campo obligatorio';
    if (c.hasError('duplicado')) return 'Ya existe un paciente con este DNI';
    if (c.hasError('fechaInvalida')) return 'Fecha no válida';
    if (campo === 'dni') return 'El DNI debe tener 8 dígitos';
    return 'Solo letras, espacios y guiones';
  }

  soloDigitos(evento: Event) {
    const limpio = (evento.target as HTMLInputElement).value.replace(/\D/g, '').slice(0, 8);
    this.form.controls.dni.setValue(limpio);
  }

  // ---- Foto ----
  elegirFoto(evento: Event) {
    const entrada = evento.target as HTMLInputElement;
    const archivo = entrada.files?.[0];
    entrada.value = ''; // permite volver a elegir el mismo archivo
    if (!archivo) return;

    if (!TIPOS_FOTO.includes(archivo.type)) {
      this.errorFoto.set('Usa una imagen JPG, PNG o WEBP.');
      return;
    }
    if (archivo.size > TAMANO_MAX_FOTO) {
      this.errorFoto.set('La imagen supera los 2 MB.');
      return;
    }
    this.errorFoto.set('');
    const lector = new FileReader();
    lector.onload = () => this.foto.set(lector.result as string);
    lector.readAsDataURL(archivo);
  }

  quitarFoto(evento: Event) {
    evento.stopPropagation();
    this.foto.set(null);
    this.errorFoto.set('');
  }

  // ---- Guardar ----
  guardarPaciente() {
    this.intentoGuardar.set(true);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    this.guardar.emit({
      nombres: v.nombres.trim(),
      apellidos: v.apellidos.trim(),
      dni: v.dni,
      fechaNacimiento: v.fechaNacimiento,
      estado: v.estado as EstadoPaciente,
      ultimaConsulta: v.ultimaConsulta || null,
      foto: this.foto(),
    });
  }
}
