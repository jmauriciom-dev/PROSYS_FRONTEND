import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import { API_CONFIG } from '../config/api';
import type { PerfilClusterPrevio, SolicitudClusterPrevio } from '../models/consulta';

@Injectable({ providedIn: 'root' })
export class ClusterService {
  private readonly http = inject(HttpClient);

  previsualizar(solicitud: SolicitudClusterPrevio): Observable<PerfilClusterPrevio> {
    return this.http.post<PerfilClusterPrevio>(
      `${API_CONFIG.baseUrl}/clusters/previsualizar`, solicitud,
    );
  }
}
