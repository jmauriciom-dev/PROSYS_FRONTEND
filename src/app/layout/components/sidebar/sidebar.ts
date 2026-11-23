import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  input,
  OnInit,
  output,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService, Cuenta } from '../../../core/auth.service';

export const CLAVE_SIDEBAR_PREFERENCIA = 'prosys_sidebar_collapsed';

export interface OpcionMenuSidebar {
  id: string;
  etiqueta: string;
  ruta: string;
  icono: string;
}

export interface SeccionMenuSidebar {
  id: string;
  titulo: string;
  opciones: readonly OpcionMenuSidebar[];
}

const SECCIONES_ADMIN: readonly SeccionMenuSidebar[] = [
  {
    id: 'principal',
    titulo: 'PRINCIPAL',
    opciones: [
      { id: 'admin-dashboard', etiqueta: 'Dashboard', ruta: '/admin', icono: 'fa-solid fa-house' },
    ],
  },
  {
    id: 'gestion',
    titulo: 'GESTIÓN',
    opciones: [
      { id: 'admin-usuarios', etiqueta: 'Usuarios', ruta: '/usuarios', icono: 'fa-solid fa-users' },
    ],
  },
  {
    id: 'seguridad',
    titulo: 'SEGURIDAD',
    opciones: [
      {
        id: 'admin-auditoria',
        etiqueta: 'Auditoría',
        ruta: '/auditoria',
        icono: 'fa-solid fa-shield-halved',
      },
    ],
  },
  {
    id: 'sistema-experto',
    titulo: 'SISTEMA EXPERTO',
    opciones: [
      {
        id: 'admin-modelos',
        etiqueta: 'Modelos probabilísticos',
        ruta: '/admin/modelos-probabilisticos',
        icono: 'fa-solid fa-diagram-project',
      },
    ],
  },
  {
    id: 'epidemiologia',
    titulo: 'EPIDEMIOLOGÍA',
    opciones: [
      {
        id: 'admin-epidemiologia',
        etiqueta: 'Análisis epidemiológico',
        ruta: '/epidemiologia',
        icono: 'fa-solid fa-chart-column',
      },
    ],
  },
];

const SECCIONES_ESPECIALISTA: readonly SeccionMenuSidebar[] = [
  {
    id: 'principal',
    titulo: 'PRINCIPAL',
    opciones: [
      {
        id: 'esp-dashboard',
        etiqueta: 'Dashboard',
        ruta: '/dashboard',
        icono: 'fa-solid fa-house',
      },
      {
        id: 'catalogo-cie10',
        etiqueta: 'Catálogo CIE-10',
        ruta: '/catalogo-cie10',
        icono: 'fa-solid fa-book-medical',
      },
      {
        id: 'anatomia-respiratoria',
        etiqueta: 'Anatomía respiratoria',
        ruta: '/anatomia-respiratoria',
        icono: 'fa-solid fa-lungs',
      },
    ],
  },
  {
    id: 'gestion',
    titulo: 'GESTIÓN',
    opciones: [
      {
        id: 'esp-pacientes',
        etiqueta: 'Pacientes',
        ruta: '/pacientes',
        icono: 'fa-solid fa-user-injured',
      },
    ],
  },
  {
    id: 'sistema-experto',
    titulo: 'SISTEMA EXPERTO',
    opciones: [
      {
        id: 'esp-consulta',
        etiqueta: 'Registro de consulta',
        ruta: '/consulta',
        icono: 'fa-solid fa-notes-medical',
      },
      {
        id: 'esp-diagnostico',
        etiqueta: 'Diagnóstico',
        ruta: '/diagnostico',
        icono: 'fa-solid fa-stethoscope',
      },
      {
        id: 'esp-historial',
        etiqueta: 'Historial',
        ruta: '/historial',
        icono: 'fa-solid fa-clock-rotate-left',
      },
    ],
  },
  {
    id: 'epidemiologia',
    titulo: 'EPIDEMIOLOGÍA',
    opciones: [
      {
        id: 'esp-epidemiologia',
        etiqueta: 'Análisis epidemiológico',
        ruta: '/epidemiologia',
        icono: 'fa-solid fa-chart-column',
      },
    ],
  },
  {
    id: 'sistema',
    titulo: 'SISTEMA',
    opciones: [
      {
        id: 'esp-configuracion',
        etiqueta: 'Configuración',
        ruta: '/configuracion',
        icono: 'fa-solid fa-gear',
      },
    ],
  },
];

const SECCIONES_ESTUDIANTE: readonly SeccionMenuSidebar[] = [
  {
    id: 'principal',
    titulo: 'PRINCIPAL',
    opciones: [
      { id: 'est-dashboard', etiqueta: 'Panel', ruta: '/estudiante', icono: 'fa-solid fa-house' },
      {
        id: 'est-catalogo',
        etiqueta: 'Catálogo CIE-10',
        ruta: '/catalogo-cie10',
        icono: 'fa-solid fa-book-medical',
      },
      {
        id: 'est-anatomia',
        etiqueta: 'Anatomía respiratoria',
        ruta: '/anatomia-respiratoria',
        icono: 'fa-solid fa-lungs',
      },
    ],
  },
  {
    id: 'sistema-experto',
    titulo: 'SISTEMA EXPERTO',
    opciones: [
      {
        id: 'est-consulta',
        etiqueta: 'Consulta orientativa',
        ruta: '/estudiante/consulta',
        icono: 'fa-solid fa-clipboard-question',
      },
      {
        id: 'est-diagnostico',
        etiqueta: 'Diagnóstico orientativo',
        ruta: '/estudiante/diagnostico',
        icono: 'fa-solid fa-chart-simple',
      },
    ],
  },
  {
    id: 'sistema',
    titulo: 'SISTEMA',
    opciones: [
      {
        id: 'est-configuracion',
        etiqueta: 'Configuración',
        ruta: '/configuracion',
        icono: 'fa-solid fa-gear',
      },
    ],
  },
];

export function leerPreferenciaSidebar(): boolean {
  try {
    if (typeof localStorage === 'undefined') return false;
    return localStorage.getItem(CLAVE_SIDEBAR_PREFERENCIA) === 'true';
  } catch {
    return false;
  }
}

export function guardarPreferenciaSidebar(collapsed: boolean): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(CLAVE_SIDEBAR_PREFERENCIA, String(collapsed));
  } catch {
    // Si localStorage falla o está restringido, el estado visual continúa en memoria.
  }
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SidebarComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly destroyRef = inject(DestroyRef);

  readonly collapsed = input<boolean | undefined>(undefined);
  readonly mobileOpen = input<boolean>(false);
  readonly isMobile = input<boolean>(false);
  readonly isTablet = input<boolean>(false);
  readonly tabletOverlayOpen = input<boolean>(false);

  readonly toggleCollapse = output<void>();
  readonly closeMobile = output<void>();
  readonly navigate = output<string>();

  readonly sidebarCollapsed = signal<boolean>(leerPreferenciaSidebar());
  readonly tooltipSuspendido = signal(false);
  readonly cuenta = signal<Cuenta | null>(null);

  readonly esAdmin = computed(() => this.cuenta()?.rol === 'admin');

  readonly isCollapsed = computed<boolean>(() => {
    const controlado = this.collapsed();
    const estadoBase = controlado !== undefined ? controlado : this.sidebarCollapsed();
    return estadoBase && !this.isMobile();
  });

  readonly mostrarTooltips = computed<boolean>(() => this.isCollapsed() && !this.isMobile());

  readonly seccionesMenu = computed<readonly SeccionMenuSidebar[]>(() => {
    const c = this.cuenta();
    if (!c) return [];
    if (c.rol === 'admin') return SECCIONES_ADMIN;
    if (c.rol === 'estudiante') return SECCIONES_ESTUDIANTE;
    return c.rol === 'especialista' ? SECCIONES_ESPECIALISTA : [];
  });

  ngOnInit(): void {
    this.cargarCuenta();
  }

  cargarCuenta(): void {
    this.auth
      .miCuenta()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (c) => this.cuenta.set(c),
        error: () => this.cuenta.set(null),
      });
  }

  actualizarCuenta(cuenta: Cuenta | null): void {
    this.cuenta.set(cuenta);
  }

  toggleSidebar(): void {
    if (this.collapsed() === undefined) {
      const siguiente = !this.sidebarCollapsed();
      this.sidebarCollapsed.set(siguiente);
      guardarPreferenciaSidebar(siguiente);
    }
    this.toggleCollapse.emit();
  }

  expandSidebar(): void {
    if (this.collapsed() === undefined) {
      this.sidebarCollapsed.set(false);
      guardarPreferenciaSidebar(false);
    } else if (this.isCollapsed()) {
      this.toggleCollapse.emit();
    }
  }

  collapseSidebar(): void {
    if (this.collapsed() === undefined) {
      this.sidebarCollapsed.set(true);
      guardarPreferenciaSidebar(true);
    } else if (!this.isCollapsed()) {
      this.toggleCollapse.emit();
    }
  }

  onCloseMobile(): void {
    this.closeMobile.emit();
  }

  onNavigate(ruta: string, event: MouseEvent): void {
    if (event.detail > 0) {
      this.tooltipSuspendido.set(true);
      (event.currentTarget as HTMLElement).blur();
    }
    this.navigate.emit(ruta);
  }

  restaurarTooltip(): void {
    this.tooltipSuspendido.set(false);
  }
}
