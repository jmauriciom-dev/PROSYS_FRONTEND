import { Component, computed, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { AdminService, RegistroAuditoria } from '../../core/admin.service';

@Component({
  selector: 'app-auditoria',
  standalone: true,
  imports: [],
  templateUrl: './auditoria.html',
  styleUrl: './auditoria.css',
})
export class Auditoria {
  private admin = inject(AdminService);

  registros = signal<RegistroAuditoria[]>([]);
  busqueda = signal('');
  cargando = signal(true);
  error = signal('');

  visibles = computed(() => {
    const q = this.busqueda().trim().toLowerCase();
    if (!q) return this.registros();
    return this.registros().filter((r) =>
      [r.admin_email, r.afectado_email, r.afectado_nombre, r.accion]
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  });

  constructor() {
    this.admin.listarAuditoria().subscribe({
      next: (l) => {
        this.registros.set(l);
        this.cargando.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.cargando.set(false);
        this.error.set(
          err.status === 0
            ? 'No se pudo conectar con el servidor'
            : typeof err.error?.detail === 'string'
              ? err.error.detail
              : 'No se pudo cargar la auditoría'
        );
      },
    });
  }

  fechaHora(iso: string): string {
    // El backend manda hora UTC; la mostramos en hora local
    return new Date(iso).toLocaleString('es-PE', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
}