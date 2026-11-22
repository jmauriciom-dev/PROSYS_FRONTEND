import {
  ChangeDetectionStrategy,
  Component,
  inject,
} from '@angular/core';

import {
  Router,
} from '@angular/router';

import {
  ResultadoDiagnosticoService,
} from '../../core/services/resultado-diagnostico.service';

import type {
  ResultadoEnfermedad,
  ValorEvidencia,
} from '../../core/models/diagnostico';

import {
  calcularEdad,
} from '../pacientes/pacientes.service';


interface EvidenciaVisible {
  variable: string;
  valor: ValorEvidencia;
}


@Component({
  selector: 'app-diagnostico',
  imports: [],
  templateUrl: './diagnostico.html',
  styleUrl: './diagnostico.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Diagnostico {
  private readonly router = inject(
    Router,
  );

  private readonly resultadoService = inject(
    ResultadoDiagnosticoService,
  );


  readonly resultado = (
    this.resultadoService.resultado
  );


  nombreEnfermedad(
    enfermedad: string,
  ): string {
    const nombres: Record<
      string,
      string
    > = {
      neumonia: 'Neumonía',

      insuficiencia_respiratoria:
        'Insuficiencia respiratoria',

      epoc: 'EPOC',

      asma: 'Asma',
    };

    return (
      nombres[enfermedad]
      ?? enfermedad
    );
  }


  edad(
    fechaNacimiento: string,
  ): number {
    return calcularEdad(
      fechaNacimiento,
    );
  }


  fechaHora(
    fechaIso: string,
  ): string {
    return new Intl.DateTimeFormat(
      'es-PE',
      {
        dateStyle: 'long',
        timeStyle: 'short',
      },
    ).format(
      new Date(fechaIso),
    );
  }


  porcentajeUmbral(
    umbral: number,
  ): number {
    return Number(
      (umbral * 100).toFixed(2),
    );
  }


  evidenciasUtilizadas(
    detalle: ResultadoEnfermedad,
  ): EvidenciaVisible[] {
    return Object.entries(
      detalle.evidencias_utilizadas,
    ).map(
      ([variable, valor]) => ({
        variable,
        valor,
      }),
    );
  }


    volverConsulta(): void {
    void this.router.navigate([
      '/consulta',
    ]);
  }


  nuevaEvaluacion(): void {
    this.resultadoService.limpiar();

    void this.router.navigate([
      '/consulta',
    ]);
  }


  continuarConclusion(): void {
    void this.router.navigate([
      '/diagnostico/conclusion',
    ]);
  }
}

