import {
  HttpClient,
} from '@angular/common/http';

import {
  inject,
  Injectable,
} from '@angular/core';

import {
  Observable,
} from 'rxjs';

import {
  API_CONFIG,
} from '../config/api';

import type {
  RespuestaEvaluacionAmpliada,
  RespuestaInferencia,
  SolicitudEvaluacionAmpliada,
  SolicitudInferencia,
} from '../models/diagnostico';


@Injectable({
  providedIn: 'root',
})
export class DiagnosticoService {
  private readonly http = inject(
    HttpClient,
  );

  private readonly endpoint = (
    `${API_CONFIG.baseUrl}`
    + '/diagnostico/inferir'
  );

  private readonly endpointAmpliado = (
    `${API_CONFIG.baseUrl}`
    + '/diagnostico/evaluacion-ampliada'
  );


  inferir(
    solicitud: SolicitudInferencia,
  ): Observable<RespuestaInferencia> {
    return this.http.post<
      RespuestaInferencia
    >(
      this.endpoint,
      solicitud,
    );
  }

  evaluarAmpliado(
    solicitud: SolicitudEvaluacionAmpliada,
  ): Observable<RespuestaEvaluacionAmpliada> {
    return this.http.post<RespuestaEvaluacionAmpliada>(
      this.endpointAmpliado,
      solicitud,
    );
  }
}
