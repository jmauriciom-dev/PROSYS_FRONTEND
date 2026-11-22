import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { API_CONFIG } from '../config/api';
import type {
  ConsultaCompletaRequest,
  ConsultaCompletaResponse,
  DetalleConsultaHistorial,
  RespuestaListaHistorial,
} from '../models/consulta';

export interface FiltrosHistorial {
  id_paciente?: number | null;
  fecha_desde?: string;
  fecha_hasta?: string;
  prioridad?: string;
  diagnostico_principal?: string;
  busqueda?: string;
  salto?: number;
  limite?: number;
}

@Injectable({
  providedIn: 'root',
})
export class ConsultaService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${API_CONFIG.baseUrl}/consultas`;

  guardarConsultaCompleta(
    solicitud: ConsultaCompletaRequest,
  ): Observable<ConsultaCompletaResponse> {
    return this.http.post<ConsultaCompletaResponse>(
      `${this.baseUrl}/completa`,
      solicitud,
    );
  }

  listarHistorial(
    filtros: FiltrosHistorial = {},
  ): Observable<RespuestaListaHistorial> {
    let params = new HttpParams();

    if (filtros.id_paciente) {
      params = params.set('id_paciente', filtros.id_paciente);
    }
    if (filtros.fecha_desde) {
      params = params.set('fecha_desde', filtros.fecha_desde);
    }
    if (filtros.fecha_hasta) {
      params = params.set('fecha_hasta', filtros.fecha_hasta);
    }
    if (filtros.prioridad) {
      params = params.set('prioridad', filtros.prioridad);
    }
    if (filtros.diagnostico_principal) {
      params = params.set('diagnostico_principal', filtros.diagnostico_principal);
    }
    if (filtros.busqueda?.trim()) {
      params = params.set('busqueda', filtros.busqueda.trim());
    }
    if (typeof filtros.salto === 'number') {
      params = params.set('salto', filtros.salto);
    }
    if (typeof filtros.limite === 'number') {
      params = params.set('limite', filtros.limite);
    }

    return this.http.get<RespuestaListaHistorial>(this.baseUrl, { params });
  }

  obtenerDetalleConsulta(
    idConsulta: number,
  ): Observable<DetalleConsultaHistorial> {
    return this.http.get<DetalleConsultaHistorial>(
      `${this.baseUrl}/${idConsulta}`,
    );
  }
}
