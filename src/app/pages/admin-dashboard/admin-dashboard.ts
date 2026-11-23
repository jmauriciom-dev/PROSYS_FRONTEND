import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { AdminService, RegistroAuditoria, UsuarioAdmin } from '../../core/admin.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './admin-dashboard.html',
  styleUrl: './admin-dashboard.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminDashboard {
  private admin = inject(AdminService);
  private destroyRef = inject(DestroyRef);

  usuarios = signal<UsuarioAdmin[]>([]);
  cargando = signal(true);
  error = signal('');
  actividad = signal<RegistroAuditoria[]>([]);
  errorActividad = signal('');

  // La cuenta admin no cuenta como "usuario registrado"
  especialistas = computed(() => this.usuarios().filter((u) => u.rol !== 'admin'));

  conteo = computed(() => {
    const l = this.especialistas();
    return {
      total: l.length,
      pendiente: l.filter((u) => u.estado === 'pendiente').length,
      aprobado: l.filter((u) => u.estado === 'aprobado').length,
      rechazado: l.filter((u) => u.estado === 'rechazado').length,
    };
  });

  porcentaje(n: number): number {
    const t = this.conteo().total;
    return t === 0 ? 0 : Math.round((n / t) * 100);
  }

  // Dona dibujada con CSS (conic-gradient)
  dona = computed(() => {
    const c = this.conteo();
    if (c.total === 0) return '#e5eaf1';
    const a = (c.aprobado / c.total) * 100;
    const p = a + (c.pendiente / c.total) * 100;
    return `conic-gradient(#1e9a4d 0 ${a}%, #f0a800 ${a}% ${p}%, #d33a3a ${p}% 100%)`;
  });

  // Las 5 solicitudes más nuevas, de cualquier estado
  recientes = computed(() =>
    [...this.especialistas()]
      .sort((a, b) => {
        const fa = a.fecha_registro ? new Date(a.fecha_registro).getTime() : 0;
        const fb = b.fecha_registro ? new Date(b.fecha_registro).getTime() : 0;
        return fb - fa || b.id_usuario - a.id_usuario;
      })
      .slice(0, 5)
  );

  constructor() {
    this.admin.listarUsuarios().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (l) => {
        this.usuarios.set(l);
        this.cargando.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.cargando.set(false);
        this.error.set(
          err.status === 0
            ? 'No se pudo conectar con el servidor'
            : typeof err.error?.detail === 'string'
              ? err.error.detail
              : 'No se pudo cargar el resumen'
        );
      },
    });

    this.admin.listarAuditoria(5).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (l) => this.actividad.set(l),
      error: () => this.errorActividad.set('No se pudo cargar la actividad'),
    });
  }

  nombreCompleto(u: UsuarioAdmin): string {
    return `${u.nombres ?? ''} ${u.apellidos ?? ''}`.trim() || 'Sin nombre';
  }

  iniciales(u: UsuarioAdmin): string {
    const nombre = this.nombreCompleto(u);
    if (nombre === 'Sin nombre') return (u.email || '?').slice(0, 1).toUpperCase();
    return nombre.split(/\s+/).slice(0, 2).map((parte) => parte[0].toUpperCase()).join('');
  }

  inicialesNombre(nombre: string): string {
    return nombre.split(/[\s@._-]+/).filter(Boolean).slice(0, 2).map((parte) => parte[0].toUpperCase()).join('') || '?';
  }

  fechaHora(iso: string | null): string {
    if (!iso) return '—';
    return new Date(iso).toLocaleString('es-PE', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  accionEtiqueta(accion: string): string {
    const etiquetas: Record<string, string> = {
      aprobado: 'Aprobación',
      rechazado: 'Rechazo',
      cambio_rol: 'Cambio de rol',
      password_reset: 'Restablecimiento',
    };
    return etiquetas[accion] ?? accion.replaceAll('_', ' ');
  }
}
