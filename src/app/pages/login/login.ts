import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
@Component({
  imports: [FormsModule,CommonModule],
  selector: 'app-login',
  standalone: true,
  styleUrl: './login.css',
  templateUrl: './login.html',
})

export class Login {

  usuario: string = '';
  contrasena: string = '';
  mostrarContrasena: boolean = false;
  cargando: boolean = false; // Variable para controlar el estado de carga

  constructor(private router: Router) {}

  togglePassword() { // al hacer clic en el ícono del "ojo"
    this.mostrarContrasena = !this.mostrarContrasena;
  }
  onSubmit() {
    this.cargando = true; // Inicia el estado de carga
    
    console.log('Usuario:', this.usuario);
    console.log('Contraseña:', this.contrasena);

    setTimeout(() => {
      this.router.navigate(['/dashboard']); // Redirige al dashboard después del login  
    },1200); // Simula un retraso de 1.2 segundos para mostrar el spinner 
   }
 }


