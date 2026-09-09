import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  imports: [FormsModule],
  selector: 'app-login',
  standalone: true,
  styleUrl: './login.css',
  templateUrl: './login.html',
})

export class Login {

  usuario: string = '';
  contrasena: string = '';
  mostrarContrasena: boolean = false;

  constructor(private router: Router) {}

  togglePassword() { // al hacer clic en el ícono del "ojo"
    this.mostrarContrasena = !this.mostrarContrasena;
  }
  onSubmit() {
    
    console.log('Usuario:', this.usuario);
    console.log('Contraseña:', this.contrasena);

    this.router.navigate(['/dashboard']); // Redirige al dashboard después del login  
  }
}


