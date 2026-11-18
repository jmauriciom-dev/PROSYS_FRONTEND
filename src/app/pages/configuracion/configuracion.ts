import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService, Cuenta } from '../../core/auth.service';

@Component({
  selector: 'app-configuracion',
  imports: [ReactiveFormsModule],
  templateUrl: './configuracion.html',
  styleUrl: './configuracion.css',
})
export class Configuracion {
  private readonly auth = inject(AuthService);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly cuenta = signal<Cuenta | null>(null);
  protected readonly errorCuenta = signal(false);
  protected readonly guardando = signal(false);
  protected readonly error = signal('');
  protected readonly mensaje = signal('');
  protected readonly clave = inject(FormBuilder).nonNullable.group({
    actual: ['', Validators.required],
    nueva: ['', [Validators.required, Validators.minLength(8)]],
    confirmar: ['', Validators.required],
  });

  constructor() {
    this.auth.miCuenta().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (cuenta) => this.cuenta.set(cuenta),
      error: () => this.errorCuenta.set(true),
    });
  }

  protected guardar(): void {
    if (this.guardando()) return;

    this.error.set('');
    this.mensaje.set('');
    const { actual, nueva, confirmar } = this.clave.getRawValue();
    if (this.clave.invalid || new TextEncoder().encode(nueva).length > 72) {
      this.error.set('Completa los campos. La contraseña nueva debe tener al menos 8 caracteres y como máximo 72 bytes.');
      return;
    }
    if (nueva !== confirmar) {
      this.error.set('La confirmación debe coincidir con la contraseña nueva.');
      return;
    }

    this.guardando.set(true);
    this.auth.cambiarPassword(actual, nueva).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.clave.reset();
        this.mensaje.set('Contraseña actualizada.');
        this.guardando.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.error.set(typeof error.error?.detail === 'string'
          ? error.error.detail
          : 'No se pudo cambiar la contraseña.');
        this.guardando.set(false);
      },
    });
  }
}
