import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { BehaviorSubject, of } from 'rxjs';
import { AuthService, Cuenta } from '../../../core/auth.service';
import { MainLayoutComponent } from '../../main-layout/main-layout';
import { CLAVE_SIDEBAR_PREFERENCIA, SidebarComponent } from './sidebar';

@Component({ standalone: true, template: '<p>Dummy Route</p>' })
class DummyPage {}

const ADMIN_CUENTA: Cuenta = {
  id_usuario: 1,
  email: 'admin@prosys.pe',
  estado: 'aprobado',
  rol: 'admin',
  nombres: 'Admin',
  apellidos: 'ProSys',
};

const ESPECIALISTA_CUENTA: Cuenta = {
  id_usuario: 2,
  email: 'esp@prosys.pe',
  estado: 'aprobado',
  rol: 'especialista',
  nombres: 'Ana',
  apellidos: 'Mendoza',
};

const ESTUDIANTE_CUENTA: Cuenta = {
  id_usuario: 3,
  email: 'alumno@prosys.pe',
  estado: 'aprobado',
  rol: 'estudiante',
  nombres: null,
  apellidos: null,
};

describe('Sidebar contraíble, multirrol y responsive', () => {
  beforeEach(() => {
    const valores = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      clear: () => valores.clear(),
      getItem: (clave: string) => valores.get(clave) ?? null,
      setItem: (clave: string, valor: string) => valores.set(clave, valor),
    });
    document.body.classList.remove('sidebar-scroll-locked');
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    document.body.classList.remove('sidebar-scroll-locked');
    TestBed.resetTestingModule();
  });

  async function crearLayout(cuentaInicial: Cuenta = ADMIN_CUENTA, anchoViewport = 1280) {
    const cuentaSubject = new BehaviorSubject<Cuenta>(cuentaInicial);
    const authStub = {
      miCuenta: () => cuentaSubject.asObservable(),
      cambiarPassword: () => of({ mensaje: 'ok' }),
      cerrarSesion: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [MainLayoutComponent],
      providers: [
        provideRouter([
          { path: 'admin', component: DummyPage },
          { path: 'usuarios', component: DummyPage },
          { path: 'auditoria', component: DummyPage },
          { path: 'admin/modelos-probabilisticos', component: DummyPage },
          { path: 'dashboard', component: DummyPage },
          { path: 'catalogo-cie10', component: DummyPage },
          { path: 'anatomia-respiratoria', component: DummyPage },
          { path: 'pacientes', component: DummyPage },
          { path: 'consulta', component: DummyPage },
          { path: 'diagnostico', component: DummyPage },
          { path: 'historial', component: DummyPage },
          { path: 'configuracion', component: DummyPage },
        ]),
        { provide: AuthService, useValue: authStub },
      ],
    }).compileComponents();

    const router = TestBed.inject(Router);
    const fixture = TestBed.createComponent(MainLayoutComponent);
    fixture.componentInstance.sincronizarViewport(anchoViewport);
    fixture.detectChanges();

    return { fixture, router, cuentaSubject, authStub };
  }

  describe('Comportamiento general en escritorio', () => {
    it('01-03. inicia expandida sin preferencia, se contrae al pulsar toggle y se vuelve a expandir', async () => {
      const { fixture } = await crearLayout(ADMIN_CUENTA, 1366);
      const el = fixture.nativeElement as HTMLElement;
      const aside = el.querySelector('#prosys-sidebar')!;
      const toggle = el.querySelector('.sidebar-toggle') as HTMLButtonElement;

      expect(fixture.componentInstance.sidebarCollapsed()).toBe(false);
      expect(aside.classList.contains('collapsed')).toBe(false);
      expect(toggle.getAttribute('aria-expanded')).toBe('true');
      expect(toggle.getAttribute('aria-label')).toBe('Contraer menú lateral');
      expect(toggle.getAttribute('title')).toBe('Contraer menú lateral');

      toggle.click();
      fixture.detectChanges();

      expect(fixture.componentInstance.sidebarCollapsed()).toBe(true);
      expect(aside.classList.contains('collapsed')).toBe(true);
      expect(toggle.getAttribute('aria-expanded')).toBe('false');
      expect(toggle.getAttribute('aria-label')).toBe('Expandir menú lateral');
      expect(toggle.getAttribute('title')).toBe('Expandir menú lateral');

      toggle.click();
      fixture.detectChanges();

      expect(fixture.componentInstance.sidebarCollapsed()).toBe(false);
      expect(aside.classList.contains('collapsed')).toBe(false);
      expect(toggle.getAttribute('aria-expanded')).toBe('true');
    });

    it('04-05. persiste preferencia en localStorage y la restaura al inicializar', async () => {
      const { fixture } = await crearLayout(ADMIN_CUENTA, 1440);
      fixture.componentInstance.collapseSidebar();
      fixture.detectChanges();
      expect(localStorage.getItem(CLAVE_SIDEBAR_PREFERENCIA)).toBe('true');

      fixture.destroy();
      TestBed.resetTestingModule();

      const { fixture: fixture2 } = await crearLayout(ESPECIALISTA_CUENTA, 1440);
      const el2 = fixture2.nativeElement as HTMLElement;
      expect(fixture2.componentInstance.sidebarCollapsed()).toBe(true);
      expect(el2.querySelector('.main-layout')?.classList.contains('sidebar-collapsed')).toBe(true);
      expect(el2.querySelector('#prosys-sidebar')?.classList.contains('collapsed')).toBe(true);
    });

    it('06. tolera localStorage no disponible o bloqueado sin errores', () => {
      vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
        throw new Error('SecurityError');
      });
      vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new Error('QuotaExceededError');
      });

      const authStub = { miCuenta: () => of(ADMIN_CUENTA) };
      TestBed.configureTestingModule({
        imports: [SidebarComponent],
        providers: [provideRouter([]), { provide: AuthService, useValue: authStub }],
      });

      const fixture = TestBed.createComponent(SidebarComponent);
      fixture.detectChanges();
      expect(fixture.componentInstance.isCollapsed()).toBe(false);

      expect(() => fixture.componentInstance.toggleSidebar()).not.toThrow();
      fixture.detectChanges();
      expect(fixture.componentInstance.isCollapsed()).toBe(true);
    });

    it('07-11. MainLayout refleja estado contraído, oculta etiquetas, conserva nombres accesibles y muestra tooltips solo contraída', async () => {
      const { fixture } = await crearLayout(ADMIN_CUENTA, 1280);
      const el = fixture.nativeElement as HTMLElement;

      expect(el.querySelectorAll('.sidebar-tooltip').length).toBe(0);
      expect(el.querySelector('.sidebar-link-label')?.classList.contains('visually-hidden')).toBe(
        false,
      );
      expect(
        el.querySelector('.sidebar-section-title')?.classList.contains('visually-hidden'),
      ).toBe(false);

      fixture.componentInstance.collapseSidebar();
      fixture.detectChanges();

      const mainLayout = el.querySelector('.main-layout')!;
      expect(mainLayout.classList.contains('sidebar-collapsed')).toBe(true);
      expect(el.querySelector('main.content')).not.toBeNull();

      const labels = Array.from(el.querySelectorAll('.sidebar-link-label'));
      expect(labels.every((l) => l.classList.contains('visually-hidden'))).toBe(true);
      const titles = Array.from(el.querySelectorAll('.sidebar-section-title'));
      expect(titles.every((t) => t.classList.contains('visually-hidden'))).toBe(true);

      const links = Array.from(el.querySelectorAll<HTMLAnchorElement>('.sidebar-link'));
      expect(links.length).toBe(4);
      for (const link of links) {
        const label = link.getAttribute('aria-label');
        expect(label).toBeTruthy();
        const describedBy = link.getAttribute('aria-describedby');
        expect(describedBy).toBeTruthy();
        const tooltip = link.querySelector(`#${describedBy}`);
        expect(tooltip?.getAttribute('role')).toBe('tooltip');
        expect(tooltip?.textContent?.trim()).toBe(label);
      }
    });

    it('oculta el nombre flotante tras navegar con puntero y lo recupera al salir del icono', async () => {
      const { fixture } = await crearLayout(ADMIN_CUENTA, 1280);
      fixture.componentInstance.collapseSidebar();
      fixture.detectChanges();

      const aside = fixture.nativeElement.querySelector('#prosys-sidebar') as HTMLElement;
      const link = aside.querySelector('.sidebar-link') as HTMLAnchorElement;
      link.addEventListener('click', (event) => event.preventDefault(), { capture: true });
      link.focus();
      link.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }));
      fixture.detectChanges();

      expect(aside.classList.contains('tooltip-suspendido')).toBe(true);
      expect(document.activeElement).not.toBe(link);

      link.dispatchEvent(new Event('pointerleave'));
      fixture.detectChanges();
      expect(aside.classList.contains('tooltip-suspendido')).toBe(false);
    });

    it('12-14. opción activa conserva aria-current="page" expandida y contraída, y ngOnDestroy limpia el body', async () => {
      const { fixture, router } = await crearLayout(ADMIN_CUENTA, 1280);
      await router.navigateByUrl('/admin/modelos-probabilisticos');
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      const activeLink = el.querySelector(
        'a[href="/admin/modelos-probabilisticos"]',
      ) as HTMLAnchorElement;
      expect(activeLink.classList.contains('active')).toBe(true);
      expect(activeLink.getAttribute('aria-current')).toBe('page');
      expect(activeLink.querySelector('.sidebar-active-indicator')).not.toBeNull();

      fixture.componentInstance.collapseSidebar();
      fixture.detectChanges();
      expect(activeLink.getAttribute('aria-current')).toBe('page');

      fixture.componentInstance.sincronizarViewport(390);
      fixture.componentInstance.openMobileMenu();
      fixture.detectChanges();
      expect(document.body.classList.contains('sidebar-scroll-locked')).toBe(true);

      fixture.destroy();
      expect(document.body.classList.contains('sidebar-scroll-locked')).toBe(false);
    });
  });

  describe('Pruebas específicas por rol', () => {
    it('Estudiante solo ve aprendizaje y consulta orientativa', async () => {
      const { fixture } = await crearLayout(ESTUDIANTE_CUENTA, 1280);
      const enlaces = Array.from(
        (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLAnchorElement>('.sidebar-link'),
      ).map((enlace) => enlace.getAttribute('href'));

      expect(enlaces).toEqual([
        '/estudiante',
        '/catalogo-cie10',
        '/anatomia-respiratoria',
        '/estudiante/consulta',
        '/estudiante/diagnostico',
        '/configuracion',
      ]);
      expect(enlaces).not.toContain('/pacientes');
      expect(enlaces).not.toContain('/historial');
      expect(enlaces).not.toContain('/epidemiologia');
    });

    it('Administrador conserva exactamente sus 4 opciones y tooltips en modo contraído', async () => {
      const { fixture } = await crearLayout(ADMIN_CUENTA, 1280);
      fixture.componentInstance.collapseSidebar();
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      const hrefs = Array.from(el.querySelectorAll<HTMLAnchorElement>('.sidebar-link')).map((a) =>
        a.getAttribute('href'),
      );
      expect(hrefs).toEqual([
        '/admin',
        '/usuarios',
        '/auditoria',
        '/admin/modelos-probabilisticos',
      ]);

      const tooltips = Array.from(el.querySelectorAll('.sidebar-tooltip')).map((t) =>
        t.textContent?.trim(),
      );
      expect(tooltips).toEqual([
        'Dashboard',
        'Usuarios',
        'Auditoría',
        'Modelos probabilísticos',
      ]);

      expect(hrefs).not.toContain('/epidemiologia');
      expect(el.textContent).not.toContain('Análisis epidemiológico');
      expect(hrefs).not.toContain('/pacientes');
      expect(hrefs).not.toContain('/catalogo-cie10');
      expect(hrefs).not.toContain('/consulta');
      expect(hrefs).not.toContain('/diagnostico');
      expect(hrefs).not.toContain('/historial');
    });

    it('Especialista conserva flujo clínico + Catálogo CIE-10 sin opciones administrativas y muestra tooltips contraído', async () => {
      const { fixture, router } = await crearLayout(ESPECIALISTA_CUENTA, 1280);
      fixture.componentInstance.collapseSidebar();
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      const hrefs = Array.from(el.querySelectorAll<HTMLAnchorElement>('.sidebar-link')).map((a) =>
        a.getAttribute('href'),
      );
      expect(hrefs).toEqual([
        '/dashboard',
        '/catalogo-cie10',
        '/anatomia-respiratoria',
        '/pacientes',
        '/consulta',
        '/diagnostico',
        '/historial',
        '/configuracion',
      ]);
      expect(hrefs).not.toContain('/epidemiologia');
      expect(el.textContent).not.toContain('Análisis epidemiológico');
      expect(hrefs).not.toContain('/usuarios');
      expect(hrefs).not.toContain('/auditoria');
      expect(hrefs).not.toContain('/admin/modelos-probabilisticos');

      const tooltips = Array.from(el.querySelectorAll('.sidebar-tooltip')).map((t) =>
        t.textContent?.trim(),
      );
      expect(tooltips).toEqual([
        'Dashboard',
        'Catálogo CIE-10',
        'Anatomía respiratoria',
        'Pacientes',
        'Registro de consulta',
        'Diagnóstico',
        'Historial',
        'Configuración',
      ]);

      await router.navigateByUrl('/catalogo-cie10');
      fixture.detectChanges();
      const linkCatalogo = el.querySelector('a[href="/catalogo-cie10"]')!;
      expect(linkCatalogo.getAttribute('aria-current')).toBe('page');

      await router.navigateByUrl('/diagnostico');
      fixture.detectChanges();
      const linkDiag = el.querySelector('a[href="/diagnostico"]')!;
      expect(linkDiag.getAttribute('aria-current')).toBe('page');
    });

    it('Cambio de usuario/rol recalcula el menú al instante conservando solo el estado contraído', async () => {
      const { fixture, cuentaSubject } = await crearLayout(ADMIN_CUENTA, 1280);
      fixture.componentInstance.collapseSidebar();
      fixture.detectChanges();

      let el = fixture.nativeElement as HTMLElement;
      expect(el.querySelector('a[href="/usuarios"]')).not.toBeNull();

      cuentaSubject.next(ESPECIALISTA_CUENTA);
      fixture.detectChanges();

      el = fixture.nativeElement as HTMLElement;
      expect(el.querySelector('a[href="/usuarios"]')).toBeNull();
      expect(el.querySelector('a[href="/auditoria"]')).toBeNull();
      expect(el.querySelector('a[href="/admin/modelos-probabilisticos"]')).toBeNull();
      expect(el.querySelector('a[href="/consulta"]')).not.toBeNull();
      expect(fixture.componentInstance.sidebarCollapsed()).toBe(true);
    });
  });

  describe('Comportamiento Tablet y Drawer Móvil', () => {
    it('Tablet (768-1023px) inicia contraída y permite expansión temporal superpuesta', async () => {
      const { fixture } = await crearLayout(ADMIN_CUENTA, 820);
      const el = fixture.nativeElement as HTMLElement;
      const aside = el.querySelector('#prosys-sidebar')!;

      expect(fixture.componentInstance.isTabletViewport()).toBe(true);
      expect(aside.classList.contains('collapsed')).toBe(true);
      expect(el.querySelector('.main-layout')?.classList.contains('sidebar-collapsed')).toBe(true);

      const toggle = el.querySelector('.sidebar-toggle') as HTMLButtonElement;
      toggle.click();
      fixture.detectChanges();

      expect(fixture.componentInstance.tabletOverlayOpen()).toBe(true);
      expect(aside.classList.contains('collapsed')).toBe(false);
      expect(aside.classList.contains('tablet-overlay-open')).toBe(true);
      expect(el.querySelector('.sidebar-overlay')).not.toBeNull();

      (el.querySelector('.sidebar-overlay') as HTMLElement).click();
      fixture.detectChanges();
      expect(fixture.componentInstance.tabletOverlayOpen()).toBe(false);
      expect(aside.classList.contains('collapsed')).toBe(true);
    });

    it('Móvil (<768px): drawer inicia cerrado, abre con hamburguesa, cierra con overlay/Escape/navegación, bloquea body scroll y devuelve foco', async () => {
      const { fixture, router } = await crearLayout(ESPECIALISTA_CUENTA, 390);
      const el = fixture.nativeElement as HTMLElement;
      const aside = el.querySelector('#prosys-sidebar')!;
      const btnHamburguesa = el.querySelector('.mobile-menu-toggle') as HTMLButtonElement;
      const focusSpy = vi.spyOn(btnHamburguesa, 'focus');

      expect(fixture.componentInstance.isMobileViewport()).toBe(true);
      expect(fixture.componentInstance.mobileMenuOpen()).toBe(false);
      expect(aside.classList.contains('collapsed')).toBe(false);
      expect(aside.classList.contains('sidebar-drawer-open')).toBe(false);
      expect(aside.getAttribute('aria-hidden')).toBe('true');
      expect(btnHamburguesa.getAttribute('aria-label')).toBe('Abrir menú de navegación');

      btnHamburguesa.click();
      fixture.detectChanges();

      expect(fixture.componentInstance.mobileMenuOpen()).toBe(true);
      expect(aside.classList.contains('sidebar-drawer-open')).toBe(true);
      expect(el.querySelector('.sidebar-overlay')).not.toBeNull();
      expect(document.body.classList.contains('sidebar-scroll-locked')).toBe(true);
      expect(el.querySelectorAll('.sidebar-tooltip').length).toBe(0);
      expect(el.querySelector('.sidebar-link-label')?.classList.contains('visually-hidden')).toBe(
        false,
      );
      expect(el.querySelector('.sidebar-close-mobile')?.getAttribute('aria-label')).toBe(
        'Cerrar menú de navegación',
      );

      // Cerrar tocando el overlay y comprobar retorno de foco
      (el.querySelector('.sidebar-overlay') as HTMLElement).click();
      fixture.detectChanges();
      await Promise.resolve();

      expect(fixture.componentInstance.mobileMenuOpen()).toBe(false);
      expect(document.body.classList.contains('sidebar-scroll-locked')).toBe(false);
      expect(focusSpy).toHaveBeenCalled();

      // Abrir y cerrar con Escape
      btnHamburguesa.click();
      fixture.detectChanges();
      expect(fixture.componentInstance.mobileMenuOpen()).toBe(true);

      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
      fixture.detectChanges();
      await Promise.resolve();
      expect(fixture.componentInstance.mobileMenuOpen()).toBe(false);
      expect(document.body.classList.contains('sidebar-scroll-locked')).toBe(false);

      // Abrir y cerrar al navegar (incluyendo Catálogo CIE-10)
      btnHamburguesa.click();
      fixture.detectChanges();
      const linkMobileCatalogo = el.querySelector('a[href="/catalogo-cie10"]') as HTMLAnchorElement;
      expect(linkMobileCatalogo).not.toBeNull();
      linkMobileCatalogo.click();
      await fixture.whenStable();
      fixture.detectChanges();
      expect(fixture.componentInstance.mobileMenuOpen()).toBe(false);
      expect(document.body.classList.contains('sidebar-scroll-locked')).toBe(false);

      // Menú de cuenta en Header sigue funcionando en móvil
      const btnCuenta = el.querySelector('.cuenta-btn') as HTMLButtonElement;
      btnCuenta.click();
      fixture.detectChanges();
      expect(el.querySelector('.cuenta-menu')).not.toBeNull();
    });
  });
});
