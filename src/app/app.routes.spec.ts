import { ChangeDetectionStrategy } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, provideRouter, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { firstValueFrom, isObservable, of } from 'rxjs';
import { routes } from './app.routes';
import { adminGuard } from './core/admin.guard';
import { authGuard } from './core/auth.guard';
import { estudianteGuard, personalClinicoGuard } from './core/role.guard';
import { AuthService, Cuenta } from './core/auth.service';
import { Header } from './layout/components/header/header';
import { SidebarComponent } from './layout/components/sidebar/sidebar';
import { MainLayoutComponent } from './layout/main-layout/main-layout';
import { PROTECTED_ROUTES } from './layout/protected.routes';
import { AdminDashboard } from './pages/admin-dashboard/admin-dashboard';
import { AdminModelos } from './pages/admin-modelos/admin-modelos';
import { Auditoria } from './pages/auditoria/auditoria';
import { CatalogoCie10 } from './pages/catalogo-cie10/catalogo-cie10';
import { Dashboard } from './pages/dashboard/dashboard';
import { Diagnostico } from './pages/diagnostico/diagnostico';
import { Historial } from './pages/historial/historial';
import { Login } from './pages/login/login';
import { Pacientes } from './pages/pacientes/pacientes';
import { Usuarios } from './pages/usuarios/usuarios';

const RUTAS_LAZY_ESPERADAS = [
  'dashboard',
  'estudiante',
  'estudiante/consulta',
  'estudiante/diagnostico',
  'catalogo-cie10',
  'anatomia-respiratoria',
  'consulta',
  'pacientes',
  'diagnostico',
  'diagnostico/conclusion',
  'historial',
  'configuracion',
  'usuarios',
  'admin',
  'auditoria',
  'admin/modelos-probabilisticos',
] as const;

const RUTAS_SOLO_ADMIN = [
  'usuarios',
  'admin',
  'auditoria',
  'admin/modelos-probabilisticos',
] as const;

const RUTAS_SOLO_ESTUDIANTE = [
  'estudiante',
  'estudiante/consulta',
  'estudiante/diagnostico',
] as const;

const RUTAS_PERSONAL_CLINICO = [
  'dashboard',
  'consulta',
  'pacientes',
  'diagnostico',
  'diagnostico/conclusion',
  'historial',
] as const;

describe('Arquitectura de rutas lazy y guards de ProSys', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('mantiene Login como ruta inicial pública, carga el área protegida con loadChildren + authGuard y conserva wildcard **', () => {
    const loginRoute = routes.find((r) => r.path === '' && r.component === Login);
    const protectedRoute = routes.find((r) => r.path === '' && typeof r.loadChildren === 'function');
    const wildcardRoute = routes.find((r) => r.path === '**');

    expect(loginRoute).toBeDefined();
    expect(loginRoute?.pathMatch).toBe('full');

    expect(protectedRoute).toBeDefined();
    expect(protectedRoute?.component).toBeUndefined();
    expect(protectedRoute?.children).toBeUndefined();
    expect(protectedRoute?.canActivate).toContain(authGuard);

    expect(wildcardRoute).toBeDefined();
    expect(wildcardRoute?.redirectTo).toBe('');
  });

  it('el área protegida monta MainLayoutComponent y todas las 13 páginas internas usan loadComponent sin component eager', async () => {
    const protectedRoute = routes.find((r) => typeof r.loadChildren === 'function')!;
    const loadedRoutes = await protectedRoute.loadChildren!();
    expect(loadedRoutes).toEqual(PROTECTED_ROUTES);

    const layoutRoute = PROTECTED_ROUTES[0];
    expect(layoutRoute.component).toBe(MainLayoutComponent);
    expect(layoutRoute.children?.length).toBe(RUTAS_LAZY_ESPERADAS.length);

    for (const path of RUTAS_LAZY_ESPERADAS) {
      const child = layoutRoute.children?.find((c) => c.path === path);
      expect(child, `Falta ruta ${path}`).toBeDefined();
      expect(child?.component, `La ruta ${path} no debe ser eager`).toBeUndefined();
      expect(typeof child?.loadComponent, `La ruta ${path} debe usar loadComponent`).toBe('function');
    }
  });

  it('resuelve correctamente las 13 funciones loadComponent y protege las 4 rutas administrativas con adminGuard', async () => {
    const children = PROTECTED_ROUTES[0].children ?? [];

    for (const adminPath of RUTAS_SOLO_ADMIN) {
      const child = children.find((c) => c.path === adminPath);
      expect(child?.canActivate, `${adminPath} debe requerir adminGuard`).toContain(adminGuard);
    }

    const noAdminPaths = RUTAS_LAZY_ESPERADAS.filter(
      (p) => !(RUTAS_SOLO_ADMIN as readonly string[]).includes(p),
    );
    for (const clinPath of noAdminPaths) {
      const child = children.find((c) => c.path === clinPath);
      expect(child?.canActivate ?? [], `${clinPath} no debe requerir adminGuard`).not.toContain(
        adminGuard,
      );
    }

    for (const estPath of RUTAS_SOLO_ESTUDIANTE) {
      const child = children.find((c) => c.path === estPath);
      expect(child?.canActivate, `${estPath} debe requerir estudianteGuard`).toContain(
        estudianteGuard,
      );
    }

    for (const clinPath of RUTAS_PERSONAL_CLINICO) {
      const child = children.find((c) => c.path === clinPath);
      expect(child?.canActivate, `${clinPath} debe requerir personalClinicoGuard`).toContain(
        personalClinicoGuard,
      );
    }

    expect(children.find((c) => c.path === 'epidemiologia')).toBeUndefined();

    for (const child of children) {
      const loaded = await child.loadComponent!();
      expect(loaded, `loadComponent de ${child.path} debe resolver un componente`).toBeTruthy();
    }
  });

  it('authGuard bloquea sin sesión y permite con sesión activa', () => {
    let sesionActiva = false;
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: {
            haySesion: () => sesionActiva,
          },
        },
      ],
    });

    const router = TestBed.inject(Router);
    const snap = {} as ActivatedRouteSnapshot;
    const state = {} as RouterStateSnapshot;

    const resultadoSinSesion = TestBed.runInInjectionContext(() => authGuard(snap, state));
    expect(resultadoSinSesion instanceof UrlTree).toBe(true);
    expect(router.serializeUrl(resultadoSinSesion as UrlTree)).toBe('/');

    sesionActiva = true;
    const resultadoConSesion = TestBed.runInInjectionContext(() => authGuard(snap, state));
    expect(resultadoConSesion).toBe(true);
  });

  it('adminGuard redirige especialista a /dashboard y permite administrador', async () => {
    const ejecutarConRol = async (rol: string) => {
      TestBed.resetTestingModule();
      const cuenta: Cuenta = {
        id_usuario: 1,
        email: `${rol}@prosys.pe`,
        estado: 'aprobado',
        rol,
        nombres: 'Usuario',
        apellidos: 'Prueba',
      };
      TestBed.configureTestingModule({
        providers: [
          provideRouter([]),
          {
            provide: AuthService,
            useValue: {
              haySesion: () => true,
              miCuenta: () => of(cuenta),
            },
          },
        ],
      });

      const router = TestBed.inject(Router);
      const raw = TestBed.runInInjectionContext(() =>
        adminGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
      );
      const resolved = isObservable(raw) ? await firstValueFrom(raw) : raw;
      return { router, resolved };
    };

    const esp = await ejecutarConRol('especialista');
    expect(esp.resolved instanceof UrlTree).toBe(true);
    expect(esp.router.serializeUrl(esp.resolved as UrlTree)).toBe('/dashboard');

    const adm = await ejecutarConRol('admin');
    expect(adm.resolved).toBe(true);
  });

  it('verifica ChangeDetectionStrategy.OnPush en componentes clave basados en Signals y funcionamiento de CatalogoCie10', () => {
    const componentesOnPush = [
      SidebarComponent,
      Header,
      MainLayoutComponent,
      Dashboard,
      AdminDashboard,
      AdminModelos,
      Historial,
      CatalogoCie10,
      Pacientes,
      Usuarios,
      Auditoria,
      Diagnostico,
    ];

    for (const cmp of componentesOnPush) {
      const def = (cmp as unknown as { ɵcmp?: { onPush?: boolean; changeDetection?: number } }).ɵcmp;
      const esOnPush =
        def?.onPush === true || def?.changeDetection === ChangeDetectionStrategy.OnPush;
      expect(esOnPush, `${cmp.name} debe usar ChangeDetectionStrategy.OnPush`).toBe(true);
    }

    TestBed.configureTestingModule({
      imports: [CatalogoCie10],
    });
    const fixture = TestBed.createComponent(CatalogoCie10);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const texto = el.textContent ?? '';
    expect(texto).toContain('Neumonía');
    expect(texto).toContain('J12–J18');

    // Al seleccionar otra afección, el detalle inline aparece directamente debajo de esa tarjeta
    const items = Array.from(el.querySelectorAll<HTMLElement>('.disease-item'));
    expect(items[0].querySelector('.detail-inline')?.textContent).toContain('Neumonía');
    expect(items[0].querySelector<HTMLAnchorElement>('.detail-footer a')?.getAttribute('href')).toBe(
      'https://icd.who.int/browse10/2019/en#/J18',
    );
    (items[2].querySelector('.disease-card') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(items[0].querySelector('.detail-inline')).toBeNull();
    expect(items[2].querySelector('.detail-inline')?.textContent).toContain('EPOC');
    expect(items[2].querySelector<HTMLAnchorElement>('.detail-footer a')?.getAttribute('href')).toBe(
      'https://icd.who.int/browse10/2019/en#/J44',
    );

    // Al volver a pulsar la misma afección en vista compacta, el detalle inline se repliega
    (items[2].querySelector('.disease-card') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(items[2].querySelector('.detail-inline')).toBeNull();
  });
});
