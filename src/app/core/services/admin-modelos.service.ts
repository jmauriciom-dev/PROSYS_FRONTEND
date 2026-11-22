import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { API_CONFIG } from '../config/api';
import {
  DetalleEstructuraModeloAdmin,
  RespuestaSimulacionAdmin,
  RespuestaValidacionModelosAdmin,
  ResumenModeloAdmin,
  SolicitudSimulacionAdmin,
  TablaCpdAdmin,
} from '../models/admin-modelos';

@Injectable({
  providedIn: 'root',
})
export class AdminModelosService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${API_CONFIG.baseUrl}/admin/modelos-probabilisticos`;

  listarModelos(): Observable<ResumenModeloAdmin[]> {
    return this.http.get<ResumenModeloAdmin[]>(this.baseUrl);
  }

  obtenerValidacion(): Observable<RespuestaValidacionModelosAdmin> {
    return this.http.get<RespuestaValidacionModelosAdmin>(`${this.baseUrl}/validacion`);
  }

  obtenerDetalleModelo(enfermedad: string): Observable<DetalleEstructuraModeloAdmin> {
    return this.http.get<DetalleEstructuraModeloAdmin>(
      `${this.baseUrl}/${encodeURIComponent(enfermedad)}`,
    );
  }

  obtenerCpdNodo(enfermedad: string, nodo: string): Observable<TablaCpdAdmin> {
    return this.http.get<TablaCpdAdmin>(
      `${this.baseUrl}/${encodeURIComponent(enfermedad)}/cpds/${encodeURIComponent(nodo)}`,
    );
  }

  simularModelo(
    enfermedad: string,
    evidencias: Record<string, string>,
  ): Observable<RespuestaSimulacionAdmin> {
    const payload: SolicitudSimulacionAdmin = { evidencias };
    return this.http.post<RespuestaSimulacionAdmin>(
      `${this.baseUrl}/${encodeURIComponent(enfermedad)}/simular`,
      payload,
    );
  }
}
