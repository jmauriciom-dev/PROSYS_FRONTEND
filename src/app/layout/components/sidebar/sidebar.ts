import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService, Cuenta } from '../../../core/auth.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css',
})
export class SidebarComponent {
  private auth = inject(AuthService);

  cuenta = signal<Cuenta | null>(null);
  esAdmin = computed(() => this.cuenta()?.rol === 'admin');

  constructor() {
    this.auth.miCuenta().subscribe({
      next: (c) => this.cuenta.set(c),
      error: () => this.cuenta.set(null),
    });
  }
}