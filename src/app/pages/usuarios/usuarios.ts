import { HttpErrorResponse } from '@angular/common/http';
import { Component, HostListener, computed, inject, signal } from '@angular/core';
import { AuthService } from '../../core/auth.service';
import { AdminService, EstadoUsuario, UsuarioAdmin } from '../../core/admin.service';

type Filtro = EstadoUsuario | 'todos';

@Component({
  selector: 'app-usuarios',
  standalone: true,
  imports: [],
  templateUrl: './usuarios.html',
  styleUrl: './usuarios.css',
})
export class Usuarios {
  private readonly admin = inject(AdminService);
  private readonly auth = inject(AuthService);

  readonly usuarios = signal<UsuarioAdmin[]>([]);
  readonly filtro = signal<Filtro>('pendiente');
  readonly busqueda = signal('');
  readonly cargando = signal(true);
  readonly error = signal('');
  readonly procesando = signal<number | null>(null);
  readonly pendiente = signal<{ usuario: UsuarioAdmin; estado: 'aprobado' | 'rechazado' } | null>(null);
  readonly detalleUsuario = signal<UsuarioAdmin | null>(null);
  readonly gestionRoles = signal<UsuarioAdmin | null>(null);
  readonly usuarioActualId = signal<number | null>(null);
  readonly rolesProcesando = signal(false);

  readonly filtros: { valor: Filtro; texto: string }[] = [
    { valor: 'pendiente', texto: 'Pendientes' },
    { valor: 'aprobado', texto: 'Aprobados' },
    { valor: 'rechazado', texto: 'Rechazados' },
    { valor: 'todos', texto: 'Todos' },
  ];

  readonly conteo = computed(() => {
    const lista = this.usuarios();
    return {
      pendiente: lista.filter((u) => u.estado === 'pendiente').length,
      aprobado: lista.filter((u) => u.estado === 'aprobado').length,
      rechazado: lista.filter((u) => u.estado === 'rechazado').length,
      todos: lista.length,
    };
  });

  readonly visibles = computed(() => {
    const f = this.filtro();
    const q = this.busqueda().trim().toLowerCase();
    return this.usuarios().filter((u) => {
      if (f !== 'todos' && u.estado !== f) return false;
      if (!q) return true;
      return [this.nombreCompleto(u), u.email, u.num_dni, u.celular, u.colegiatura, this.rolesTexto(u)]
        .join(' ').toLowerCase().includes(q);
    });
  });

  constructor() {
    this.auth.miCuenta().subscribe({ next: (cuenta) => this.usuarioActualId.set(cuenta.id_usuario) });
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    this.error.set('');
    this.admin.listarUsuarios().subscribe({
      next: (lista) => {
        this.usuarios.set(lista);
        this.cargando.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.cargando.set(false);
        this.error.set(this.mensaje(err, 'No se pudo cargar la lista de usuarios'));
      },
    });
  }

  aceptar(usuario: UsuarioAdmin): void { this.pendiente.set({ usuario, estado: 'aprobado' }); }
  rechazar(usuario: UsuarioAdmin): void { this.pendiente.set({ usuario, estado: 'rechazado' }); }

  confirmar(): void {
    const accion = this.pendiente();
    if (accion) this.cambiarEstado(accion.usuario, accion.estado);
  }

  cancelar(): void {
    if (this.procesando() === null) this.pendiente.set(null);
  }

  abrirRoles(usuario: UsuarioAdmin): void { this.gestionRoles.set(usuario); this.error.set(''); }
  cerrarRoles(): void { if (!this.rolesProcesando()) this.gestionRoles.set(null); }
  abrirDetalle(usuario: UsuarioAdmin): void { this.detalleUsuario.set(usuario); }
  cerrarDetalle(): void { this.detalleUsuario.set(null); }

  tieneRol(usuario: UsuarioAdmin, rol: 'admin' | 'especialista'): boolean {
    return usuario.roles?.includes(rol) ?? usuario.rol === rol;
  }

  cambiarRol(rol: 'admin' | 'especialista', accion: 'agregar' | 'quitar'): void {
    const usuario = this.gestionRoles();
    if (!usuario) return;
    this.rolesProcesando.set(true);
    this.error.set('');
    this.admin.cambiarRol(usuario.id_usuario, rol, accion).subscribe({
      next: (actualizado) => {
        this.usuarios.update((lista) => lista.map((u) => u.id_usuario === actualizado.id_usuario ? actualizado : u));
        this.gestionRoles.set(actualizado);
        this.rolesProcesando.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.rolesProcesando.set(false);
        this.error.set(this.mensaje(err, 'No se pudo actualizar el rol. Confirma que el backend actualizado ya esté desplegado.'));
      },
    });
  }

  fechaRegistro(iso: string | null): string {
    if (!iso) return '—';
    return new Date(iso).toLocaleString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  nombreCompleto(usuario: UsuarioAdmin): string {
    return `${usuario.nombres ?? ''} ${usuario.apellidos ?? ''}`.trim() || (usuario.rol === 'admin' ? 'Administrador' : 'Sin nombre');
  }

  iniciales(usuario: UsuarioAdmin): string {
    const nombre = `${usuario.nombres ?? ''} ${usuario.apellidos ?? ''}`.trim();
    return nombre ? nombre.split(/\s+/).slice(0, 2).map((parte) => parte[0].toUpperCase()).join('') : (usuario.email ?? '?')[0].toUpperCase();
  }

  rolesTexto(usuario: UsuarioAdmin): string {
    const roles = usuario.roles?.length ? usuario.roles : usuario.rol ? [usuario.rol] : [];
    return roles.map((rol) => rol === 'admin' ? 'Administrador' : 'Especialista').join(', ') || 'Sin rol';
  }

  @HostListener('document:keydown.escape')
  cerrarConEscape(): void {
    this.cancelar();
    this.cerrarDetalle();
    this.cerrarRoles();
  }

  private cambiarEstado(usuario: UsuarioAdmin, estado: 'aprobado' | 'rechazado'): void {
    this.procesando.set(usuario.id_usuario);
    this.error.set('');
    this.admin.cambiarEstado(usuario.id_usuario, estado).subscribe({
      next: (actualizado) => {
        this.usuarios.update((lista) => lista.map((u) => u.id_usuario === actualizado.id_usuario ? actualizado : u));
        this.procesando.set(null);
        this.pendiente.set(null);
      },
      error: (err: HttpErrorResponse) => {
        this.procesando.set(null);
        this.pendiente.set(null);
        this.error.set(this.mensaje(err, 'No se pudo cambiar el estado'));
      },
    });
  }

  private mensaje(err: HttpErrorResponse, defecto: string): string {
    if (err.status === 0) return 'No se pudo conectar con el servidor';
    return typeof err.error?.detail === 'string' ? err.error.detail : defecto;
  }
}
