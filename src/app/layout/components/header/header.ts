import { Router } from '@angular/router';
import { AuthService, Cuenta } from '../../../core/auth.service';
import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, HostListener, inject, input, output, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  imports: [],
  selector: 'app-header',
  styleUrl: './header.css',
  templateUrl: './header.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Header {
  private auth = inject(AuthService);
  private router = inject(Router);
  private el = inject(ElementRef);
  private destroyRef = inject(DestroyRef);

  readonly mobileMenuOpen = input<boolean>(false);
  readonly toggleMobileMenu = output<HTMLButtonElement>();

  cuenta = signal<Cuenta | null>(null);
  menuAbierto = signal(false);
    // Ventanita "Cambiar contraseña"
  cambiandoPassword = signal(false);
  passActual = signal('');
  passNueva = signal('');
  passRepetir = signal('');
  passError = signal('');
  passExito = signal('');
  passEnviando = signal(false);

  constructor() {
    this.auth.miCuenta().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (c) => this.cuenta.set(c),
      error: () => this.cuenta.set(null),
    });
  }

  alternarMenu() {
    this.menuAbierto.update((v) => !v);
  }

  emitirToggleMobile(btn: HTMLButtonElement) {
    this.toggleMobileMenu.emit(btn);
  }

  // Cierra el menú al hacer clic fuera del header
  @HostListener('document:click', ['$event'])
  clicFuera(e: MouseEvent) {
    if (!this.el.nativeElement.contains(e.target)) {
      this.menuAbierto.set(false);
    }
  }

  @HostListener('document:keydown.escape')
  cerrarConEscape() {
    this.menuAbierto.set(false);
  }

  inicialesCuenta(): string {
    const cuenta = this.cuenta();
    const nombre = `${cuenta?.nombres ?? ''} ${cuenta?.apellidos ?? ''}`.trim();
    return nombre
      ? nombre.split(/\s+/).slice(0, 2).map((parte) => parte[0].toUpperCase()).join('')
      : cuenta?.email?.slice(0, 1).toUpperCase() || 'A';
  }
    abrirCambioPassword() {
    this.menuAbierto.set(false);
    this.passActual.set('');
    this.passNueva.set('');
    this.passRepetir.set('');
    this.passError.set('');
    this.passExito.set('');
    this.cambiandoPassword.set(true);
  }

  cerrarCambioPassword() {
    if (!this.passEnviando()) {
      this.cambiandoPassword.set(false);
    }
  }

  guardarPassword() {
    this.passError.set('');
    const nueva = this.passNueva();

    if (!this.passActual()) {
      this.passError.set('Escribe tu contraseña actual');
      return;
    }
    if (nueva.length < 8) {
      this.passError.set('La nueva contraseña debe tener al menos 8 caracteres');
      return;
    }
    if (nueva !== this.passRepetir()) {
      this.passError.set('Las contraseñas nuevas no coinciden');
      return;
    }

    this.passEnviando.set(true);
    this.auth.cambiarPassword(this.passActual(), nueva).subscribe({
      next: () => {
        this.passEnviando.set(false);
        this.passExito.set('Contraseña actualizada');
        setTimeout(() => this.cambiandoPassword.set(false), 1200);
      },
      error: (err: HttpErrorResponse) => {
        this.passEnviando.set(false);
        this.passError.set(
          err.status === 0
            ? 'No se pudo conectar con el servidor'
            : err.status === 422
              ? 'La nueva contraseña debe tener de 8 a 72 caracteres'
              : typeof err.error?.detail === 'string'
                ? err.error.detail
                : 'No se pudo cambiar la contraseña'
        );
      },
    });
  }

  cerrarSesion() {
    this.menuAbierto.set(false);
    this.auth.cerrarSesion();
    this.router.navigate(['/']);
  }
}
