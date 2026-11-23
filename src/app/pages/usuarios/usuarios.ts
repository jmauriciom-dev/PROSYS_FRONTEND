import { HttpErrorResponse } from '@angular/common/http';
import { AdminService, EstadoUsuario, UsuarioAdmin } from '../../core/admin.service';
import {
  ChangeDetectionStrategy,
  Component,
  HostListener,
  computed,
  inject,
  signal,
} from '@angular/core';

type Filtro = EstadoUsuario | 'todos';

@Component({
  selector: 'app-usuarios',
  standalone: true,
  imports: [],
  templateUrl: './usuarios.html',
  styleUrl: './usuarios.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Usuarios {
  private admin = inject(AdminService);

  usuarios = signal<UsuarioAdmin[]>([]);
  filtro = signal<Filtro>('pendiente');
  busqueda = signal('');
  cargando = signal(true);
  error = signal('');
  procesando = signal<number | null>(null);
  mostrarCrearEstudiante = signal(false);
  correoEstudiante = signal('');
  claveEstudiante = signal('');
  creandoEstudiante = signal(false);
  errorCrearEstudiante = signal('');
  // Confirmación pendiente (null = ventana cerrada)
  pendiente = signal<{ usuario: UsuarioAdmin; estado: 'aprobado' | 'rechazado' } | null>(null);
  // Ventanita "Restablecer contraseña"
  restableciendo = signal<UsuarioAdmin | null>(null);
  passTemporal = signal('');
  verTemporal = signal(false);
  restError = signal('');
  restExito = signal('');
  restEnviando = signal(false);

  readonly filtros: { valor: Filtro; texto: string }[] = [
    { valor: 'pendiente', texto: 'Pendientes' },
    { valor: 'aprobado', texto: 'Aprobados' },
    { valor: 'rechazado', texto: 'Rechazados' },
    { valor: 'todos', texto: 'Todos' },
  ];

  conteo = computed(() => {
    const lista = this.usuarios();
    return {
      pendiente: lista.filter((u) => u.estado === 'pendiente').length,
      aprobado: lista.filter((u) => u.estado === 'aprobado').length,
      rechazado: lista.filter((u) => u.estado === 'rechazado').length,
      todos: lista.length,
    };
  });

  visibles = computed(() => {
    const f = this.filtro();
    const q = this.busqueda().trim().toLowerCase();
    return this.usuarios().filter((u) => {
      if (f !== 'todos' && u.estado !== f) return false;
      if (!q) return true;
      const texto = [this.nombreCompleto(u), u.email, u.num_dni, u.celular, u.colegiatura]
        .join(' ')
        .toLowerCase();
      return texto.includes(q);
    });
  });

  constructor() {
    this.cargar();
  }

  cargar() {
    this.cargando.set(true);
    this.error.set('');
    this.admin.listarUsuarios().subscribe({
      next: (lista) => {
        this.usuarios.set(lista.filter((u) => u.rol !== 'admin'));
        this.cargando.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.cargando.set(false);
        this.error.set(this.mensaje(err, 'No se pudo cargar la lista de usuarios'));
      },
    });
  }

  crearEstudiante() {
    const email = this.correoEstudiante().trim().toLowerCase();
    const clave = this.claveEstudiante();
    this.errorCrearEstudiante.set('');
    if (!email || clave.length < 8 || new TextEncoder().encode(clave).length > 72) {
      this.errorCrearEstudiante.set('Ingresa un correo y una contraseña temporal de 8 a 72 bytes.');
      return;
    }
    this.creandoEstudiante.set(true);
    this.admin.crearEstudiante(email, clave).subscribe({
      next: (usuario) => {
        this.usuarios.update((lista) => [...lista, usuario]);
        this.filtro.set('todos');
        this.correoEstudiante.set('');
        this.claveEstudiante.set('');
        this.mostrarCrearEstudiante.set(false);
        this.creandoEstudiante.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.errorCrearEstudiante.set(this.mensaje(err, 'No se pudo crear la cuenta.'));
        this.creandoEstudiante.set(false);
      },
    });
  }

  aceptar(u: UsuarioAdmin) {
    this.pendiente.set({ usuario: u, estado: 'aprobado' });
  }

  rechazar(u: UsuarioAdmin) {
    this.pendiente.set({ usuario: u, estado: 'rechazado' });
  }

  confirmar() {
    const p = this.pendiente();
    if (!p) return;
    this.cambiar(p.usuario, p.estado);
  }

  cancelar() {
    if (this.procesando() === null) {
      this.pendiente.set(null);
    }
  }
  abrirRestablecer(u: UsuarioAdmin) {
    this.passTemporal.set('');
    this.verTemporal.set(false);
    this.restError.set('');
    this.restExito.set('');
    this.restableciendo.set(u);
  }

  cerrarRestablecer() {
    if (!this.restEnviando()) {
      this.restableciendo.set(null);
    }
  }

  guardarRestablecer() {
    const u = this.restableciendo();
    if (!u) return;

    const temporal = this.passTemporal();
    this.restError.set('');

    if (temporal.length < 8 || temporal.length > 72) {
      this.restError.set('La contraseña temporal debe tener de 8 a 72 caracteres');
      return;
    }

    this.restEnviando.set(true);
    this.admin.restablecerPassword(u.id_usuario, temporal).subscribe({
      next: () => {
        this.restEnviando.set(false);
        this.restExito.set(
          'Contraseña restablecida. Entrégasela a la persona titular de la cuenta.',
        );
      },
      error: (err: HttpErrorResponse) => {
        this.restEnviando.set(false);
        this.restError.set(this.mensaje(err, 'No se pudo restablecer la contraseña'));
      },
    });
  }
  fechaRegistro(iso: string | null): string {
    if (!iso) return '—';
    return new Date(iso).toLocaleString('es-PE', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  @HostListener('document:keydown.escape')
  cerrarConEscape() {
    this.cancelar();
    this.cerrarRestablecer();
  }

  private cambiar(u: UsuarioAdmin, estado: 'aprobado' | 'rechazado') {
    this.procesando.set(u.id_usuario);
    this.error.set('');
    this.admin.cambiarEstado(u.id_usuario, estado).subscribe({
      next: (actualizado) => {
        this.usuarios.update((l) =>
          l.map((x) => (x.id_usuario === actualizado.id_usuario ? actualizado : x)),
        );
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

  nombreCompleto(u: UsuarioAdmin): string {
    const n = `${u.nombres ?? ''} ${u.apellidos ?? ''}`.trim();
    return n || (u.rol === 'estudiante' ? 'Estudiante' : u.rol === 'admin' ? 'Administrador' : 'Sin nombre');
  }

  iniciales(u: UsuarioAdmin): string {
    const n = `${u.nombres ?? ''} ${u.apellidos ?? ''}`.trim();
    if (!n) return (u.email ?? '?').charAt(0).toUpperCase();
    return n
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p.charAt(0).toUpperCase())
      .join('');
  }

  private mensaje(err: HttpErrorResponse, defecto: string): string {
    if (err.status === 0) return 'No se pudo conectar con el servidor';
    return typeof err.error?.detail === 'string' ? err.error.detail : defecto;
  }
}
