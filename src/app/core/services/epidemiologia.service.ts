import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { API_CONFIG } from '../config/api';
import {
  ModeloEpidemiologicoResumen,
  RespuestaInferenciaEpidemiologica,
  SolicitudInferenciaEpidemiologica,
} from '../models/epidemiologia';

@Injectable({
  providedIn: 'root',
})
export class EpidemiologiaService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${API_CONFIG.baseUrl}/epidemiologia`;

  listarModelos(): Observable<ModeloEpidemiologicoResumen[]> {
    return this.http.get<ModeloEpidemiologicoResumen[]>(`${this.baseUrl}/modelos`);
  }

  obtenerModelo(modeloId: string): Observable<ModeloEpidemiologicoResumen> {
    return this.http.get<ModeloEpidemiologicoResumen>(
      `${this.baseUrl}/modelos/${encodeURIComponent(modeloId)}`,
    );
  }

  inferir(
    payload: SolicitudInferenciaEpidemiologica,
  ): Observable<RespuestaInferenciaEpidemiologica> {
    return this.http.post<RespuestaInferenciaEpidemiologica>(
      `${this.baseUrl}/inferir`,
      payload,
    );
  }
}
