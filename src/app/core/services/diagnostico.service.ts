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
  RespuestaInferencia,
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
}
