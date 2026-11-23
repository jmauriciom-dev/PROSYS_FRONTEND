import { HttpErrorResponse } from '@angular/common/http';
import { Component, HostListener, computed, inject, signal } from '@angular/core';
import { AdminService, RegistroAuditoria } from '../../core/admin.service';

@Component({
  selector: 'app-auditoria',
  standalone: true,
  imports: [],
  templateUrl: './auditoria.html',
  styleUrl: './auditoria.css',
})
export class Auditoria {
  private readonly admin = inject(AdminService);
  readonly registros = signal<RegistroAuditoria[]>([]);
  readonly busqueda = signal('');
  readonly accion = signal('');
  readonly desde = signal('');
  readonly hasta = signal('');
  readonly salto = signal(0);
  readonly limite = 25;
  readonly cargando = signal(true);
  readonly error = signal('');

  readonly visibles = computed(() => {
    const q = this.busqueda().trim().toLowerCase();
    if (!q) return this.registros();
    return this.registros().filter((r) =>
      [r.admin_email, r.afectado_email, r.afectado_nombre, r.accion, r.detalle]
        .join(' ').toLowerCase().includes(q),
    );
  });
  readonly puedeAvanzar = computed(() => this.registros().length === this.limite);

  constructor() { this.cargar(); }

  cargar(): void {
    this.cargando.set(true);
    this.error.set('');
    this.admin.listarAuditoria({
      limite: this.limite,
      salto: this.salto(),
      accion: this.accion() || undefined,
      desde: this.desde() ? `${this.desde()}T00:00:00` : undefined,
      hasta: this.hasta() ? `${this.hasta()}T23:59:59` : undefined,
    }).subscribe({
      next: (lista) => { this.registros.set(lista); this.cargando.set(false); },
      error: (err: HttpErrorResponse) => {
        this.cargando.set(false);
        this.error.set(err.status === 0 ? 'No se pudo conectar con el servidor' : typeof err.error?.detail === 'string' ? err.error.detail : 'No se pudo cargar la auditoría');
      },
    });
  }

  aplicarFiltros(): void { this.salto.set(0); this.cargar(); }
  limpiarFiltros(): void { this.accion.set(''); this.desde.set(''); this.hasta.set(''); this.busqueda.set(''); this.salto.set(0); this.cargar(); }
  anterior(): void { this.salto.update((n) => Math.max(0, n - this.limite)); this.cargar(); }
  siguiente(): void { if (this.puedeAvanzar()) { this.salto.update((n) => n + this.limite); this.cargar(); } }

  etiquetaAccion(accion: string): string {
    const etiquetas: Record<string, string> = { aprobado: 'Aprobación', rechazado: 'Rechazo', cambio_rol: 'Cambio de rol', password_reset: 'Restablecimiento de contraseña' };
    return etiquetas[accion] ?? accion.replaceAll('_', ' ');
  }

  fechaHora(iso: string): string {
    return new Date(iso).toLocaleString('es-PE', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  }

  @HostListener('document:keydown.escape') limpiarBusquedaEscape(): void { this.busqueda.set(''); }
}
