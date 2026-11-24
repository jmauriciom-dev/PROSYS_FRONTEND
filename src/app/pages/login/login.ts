import { Component, ChangeDetectorRef, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common'; // Para *ngIf
import { FormsModule } from '@angular/forms'; // Para [(ngModel)] y #variable="ngModel"
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../core/auth.service';
import { of, switchMap } from 'rxjs';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login implements OnInit {
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  private authService = inject(AuthService);

  ngOnInit(): void {
    // Precalienta conexión TCP/TLS y despierta el backend en Render mientras el usuario escribe sus credenciales.
    this.authService.precalentarServidor();
  }

  // ===== Controla qué formulario se muestra: 'login' o 'registro' =====
  modo: 'login' | 'registro' = 'login';
  rolRegistro: 'estudiante' | 'especialista' | null = null;

  cambiarModo(nuevoModo: 'login' | 'registro') {
    this.modo = nuevoModo;
    this.regExito = '';
    this.regError = '';
    this.loginError = '';
    this.mostrarOlvido = false;
    this.rolRegistro = null;
  }

  seleccionarRolRegistro(rol: 'estudiante' | 'especialista') {
    this.rolRegistro = rol;
    this.regError = '';
    this.regExito = '';
  }

  volverSelectorRegistro() {
    this.rolRegistro = null;
    this.regError = '';
  }

  // ===== Campos del formulario de LOGIN =====
  usuario: string = '';
  contrasena: string = '';
  mostrarContrasena: boolean = false;
  cargando: boolean = false;
  loginError: string = '';
  mostrarOlvido: boolean = false;

  togglePassword() {
    this.mostrarContrasena = !this.mostrarContrasena;
  }
  olvidoContrasena(event: Event) {
    event.preventDefault();
    this.loginError = '';
    this.regExito = '';
    this.mostrarOlvido = true;
  }

  onSubmit() {
    this.cargando = true;
    this.loginError = '';
    this.mostrarOlvido = false;
    this.regExito = '';

    this.authService
      .login(this.usuario.trim(), this.contrasena)
      .pipe(
        switchMap((resp) =>
          resp.cuenta ? of(resp.cuenta) : this.authService.miCuenta(),
        ),
      )
      .subscribe({
        next: (cuenta) => {
          this.cargando = false;
          const inicio =
            cuenta.rol === 'admin'
              ? '/admin'
              : cuenta.rol === 'estudiante'
                ? '/estudiante'
                : '/dashboard';
          this.router.navigate([inicio]);
        },
        error: (err: HttpErrorResponse) => {
          this.cargando = false;
          if (err.status === 0) {
            this.loginError = 'No se pudo conectar con el servidor';
          } else if (err.status === 422) {
            this.loginError = 'Ingresa un correo válido';
          } else {
            this.loginError =
              typeof err.error?.detail === 'string'
                ? err.error.detail
                : 'No se pudo iniciar sesión';
          }
          this.cdr.markForCheck();
          this.cdr.detectChanges();
        },
      });
  }

  // ===== Campos del formulario de REGISTRO =====
  regNombre: string = '';
  regApellido: string = '';
  regCorreo: string = '';
  regColegiatura: string = '';
  regDni: string = '';
  regCelular: string = '';
  regContrasena: string = '';
  regConfirmarContrasena: string = '';
  regMostrarContrasena: boolean = false;
  regCargando: boolean = false;
  regError: string = '';
  regExito: string = '';

  toggleRegPassword() {
    this.regMostrarContrasena = !this.regMostrarContrasena;
  }

  onRegistrar() {
    if (this.regContrasena !== this.regConfirmarContrasena) {
      this.regError = 'Las contraseñas no coinciden';
      return;
    }

    this.regError = '';
    this.regCargando = true;

    const solicitud = this.rolRegistro === 'estudiante'
      ? this.authService.registrarEstudiante({
          email: this.regCorreo.trim(),
          password: this.regContrasena,
          nombres: this.regNombre.trim(),
          apellidos: this.regApellido.trim(),
        })
      : this.authService.registrar({
        email: this.regCorreo.trim(),
        password: this.regContrasena,
        nombres: this.regNombre.trim(),
        apellidos: this.regApellido.trim(),
        num_dni: this.regDni.trim(),
        celular: this.regCelular.trim(),
        colegiatura: this.regColegiatura.trim() || null,
      });

    solicitud.subscribe({
        next: (resp) => {
          this.regCargando = false;
          this.limpiarRegistro();
          this.regExito = resp.mensaje;
          this.modo = 'login';
          this.rolRegistro = null;
          this.cdr.markForCheck();
          this.cdr.detectChanges();
        },
        error: (err: HttpErrorResponse) => {
          this.regCargando = false;
          if (err.status === 0) {
            this.regError = 'No se pudo conectar con el servidor';
          } else if (err.status === 422) {
            this.regError = this.rolRegistro === 'estudiante'
              ? 'Revisa los datos ingresados y usa una contraseña de 8 a 72 caracteres.'
              : 'Revisa los datos: correo válido, DNI de 8 dígitos, celular de 9 y contraseña de 8 a 72 caracteres';
          } else {
            this.regError =
              typeof err.error?.detail === 'string'
                ? err.error.detail
                : 'No se pudo completar el registro';
          }
          this.cdr.markForCheck();
          this.cdr.detectChanges();
        },
      });
  }

  private limpiarRegistro() {
    this.regNombre = '';
    this.regApellido = '';
    this.regCorreo = '';
    this.regColegiatura = '';
    this.regContrasena = '';
    this.regConfirmarContrasena = '';
    this.regMostrarContrasena = false;
    this.regDni = '';
    this.regCelular = '';
  }
}
