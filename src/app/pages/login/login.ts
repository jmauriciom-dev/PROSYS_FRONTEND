import { Component, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common'; // Para *ngIf
import { FormsModule } from '@angular/forms'; // Para [(ngModel)] y #variable="ngModel"
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  // ===== Controla qué formulario se muestra: 'login' o 'registro' =====
  modo: 'login' | 'registro' = 'login';

  cambiarModo(nuevoModo: 'login' | 'registro') {
    this.modo = nuevoModo;
    this.regExito = '';
    this.regError = '';
  }

  // ===== Campos del formulario de LOGIN =====
  usuario: string = '';
  contrasena: string = '';
  mostrarContrasena: boolean = false;
  cargando: boolean = false;

  togglePassword() {
    this.mostrarContrasena = !this.mostrarContrasena;
  }

  onSubmit() {
    this.cargando = true;
    this.regExito = '';
    console.log('Usuario:', this.usuario);
    console.log('Contraseña:', this.contrasena);

    setTimeout(() => {
      this.router.navigate(['/dashboard']);
    }, 1500);
  }

  // ===== Campos del formulario de REGISTRO =====
  regNombre: string = '';
  regApellido: string = '';
  regCorreo: string = '';
  regColegiatura: string = '';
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

    console.log('Registro:', {
      nombre: this.regNombre,
      apellido: this.regApellido,
      correo: this.regCorreo,
      colegiatura: this.regColegiatura,
      contrasena: this.regContrasena,
    });

    setTimeout(() => {
      this.regCargando = false;
      this.limpiarRegistro();
      this.regExito = 'Cuenta creada. Ya puedes iniciar sesión.';
      this.modo = 'login';
      this.cdr.markForCheck(); // avisa a Angular que refresque la vista
      this.cdr.detectChanges(); // refresco inmediato (por si la app es zoneless)
    }, 1500);
  }

  private limpiarRegistro() {
    this.regNombre = '';
    this.regApellido = '';
    this.regCorreo = '';
    this.regColegiatura = '';
    this.regContrasena = '';
    this.regConfirmarContrasena = '';
    this.regMostrarContrasena = false;
  }
}