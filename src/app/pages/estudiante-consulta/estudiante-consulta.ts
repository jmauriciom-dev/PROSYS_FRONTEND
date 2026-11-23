import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { finalize } from 'rxjs';
import { DiagnosticoService } from '../../core/services/diagnostico.service';
import { EvaluacionEstudianteService } from '../../core/services/evaluacion-estudiante.service';
import { categorizarEdad } from '../../core/utils/evidencias-bayesianas';
import type { EvidenciasBayesianas } from '../../core/models/diagnostico';

type Respuesta = 'SI' | 'NO' | 'DESCONOCIDO';
const CAMPOS = [
  { clave: 'disnea_cat', etiqueta: '¿Sientes dificultad para respirar?' },
  { clave: 'fiebre_cat', etiqueta: '¿Has tenido fiebre?' },
  { clave: 'dolor_toracico_cat', etiqueta: '¿Tienes dolor en el pecho?' },
  { clave: 'ant_asma', etiqueta: '¿Te han indicado antes que tienes asma?' },
  { clave: 'ant_epoc', etiqueta: '¿Te han indicado antes que tienes EPOC?' },
  { clave: 'ant_neumonia', etiqueta: '¿Has tenido neumonía diagnosticada?' },
  {
    clave: 'ant_insuficiencia_respiratoria',
    etiqueta: '¿Has tenido insuficiencia respiratoria diagnosticada?',
  },
] as const;

@Component({
  selector: 'app-estudiante-consulta',
  imports: [ReactiveFormsModule],
  templateUrl: './estudiante-consulta.html',
  styleUrl: './estudiante-consulta.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EstudianteConsulta {
  private readonly diagnostico = inject(DiagnosticoService);
  private readonly resultado = inject(EvaluacionEstudianteService);
  private readonly router = inject(Router);
  protected readonly campos = CAMPOS;
  protected readonly enviando = signal(false);
  protected readonly error = signal('');

  protected readonly formulario = new FormGroup({
    edad: new FormControl<number | null>(null, [
      Validators.required,
      Validators.min(18),
      Validators.max(110),
    ]),
    sexo: new FormControl<'M' | 'F' | ''>('', {
      nonNullable: true,
      validators: Validators.required,
    }),
    disnea_cat: new FormControl<Respuesta>('DESCONOCIDO', { nonNullable: true }),
    fiebre_cat: new FormControl<Respuesta>('DESCONOCIDO', { nonNullable: true }),
    dolor_toracico_cat: new FormControl<Respuesta>('DESCONOCIDO', { nonNullable: true }),
    ant_asma: new FormControl<Respuesta>('DESCONOCIDO', { nonNullable: true }),
    ant_epoc: new FormControl<Respuesta>('DESCONOCIDO', { nonNullable: true }),
    ant_neumonia: new FormControl<Respuesta>('DESCONOCIDO', { nonNullable: true }),
    ant_insuficiencia_respiratoria: new FormControl<Respuesta>('DESCONOCIDO', {
      nonNullable: true,
    }),
  });

  protected evaluar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      this.error.set('Completa una edad válida y selecciona el sexo.');
      return;
    }
    const valor = this.formulario.getRawValue();
    const respuestas = CAMPOS.map((campo) => [campo.clave, valor[campo.clave]] as const);
    if (!respuestas.some(([, respuesta]) => respuesta !== 'DESCONOCIDO')) {
      this.error.set('Responde al menos una pregunta sobre síntomas o antecedentes.');
      return;
    }
    const evidencias: EvidenciasBayesianas = {
      grupo_edad: categorizarEdad(valor.edad!),
      sexo_cat: valor.sexo,
    };
    for (const [clave, respuesta] of respuestas) {
      if (respuesta !== 'DESCONOCIDO') evidencias[clave] = respuesta;
    }
    this.error.set('');
    this.enviando.set(true);
    this.resultado.limpiar();
    this.diagnostico
      .inferir({ evidencias })
      .pipe(finalize(() => this.enviando.set(false)))
      .subscribe({
        next: (respuesta) => {
          this.resultado.resultado.set(respuesta);
          void this.router.navigate(['/estudiante/diagnostico']);
        },
        error: (fallo: HttpErrorResponse) =>
          this.error.set(
            typeof fallo.error?.detail === 'string'
              ? fallo.error.detail
              : 'No se pudo obtener la orientación. Intenta de nuevo más tarde.',
          ),
      });
  }
}
