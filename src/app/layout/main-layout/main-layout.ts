import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  HostListener,
  inject,
  OnDestroy,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs/operators';
import { Header } from '../components/header/header';
import {
  guardarPreferenciaSidebar,
  leerPreferenciaSidebar,
  SidebarComponent,
} from '../components/sidebar/sidebar';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [RouterOutlet, Header, SidebarComponent],
  templateUrl: './main-layout.html',
  styleUrl: './main-layout.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MainLayoutComponent implements OnDestroy {
  private readonly doc = inject(DOCUMENT);
  private readonly router = inject(Router);
  private readonly hostEl = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef = inject(DestroyRef);

  private ultimoBotonDisparador: HTMLElement | null = null;

  readonly sidebarCollapsed = signal<boolean>(leerPreferenciaSidebar());
  readonly mobileMenuOpen = signal<boolean>(false);
  readonly tabletOverlayOpen = signal<boolean>(false);
  readonly viewportWidth = signal<number>(this.obtenerAnchoActual());

  readonly isMobileViewport = computed<boolean>(() => this.viewportWidth() < 768);
  readonly isTabletViewport = computed<boolean>(
    () => this.viewportWidth() >= 768 && this.viewportWidth() < 1024,
  );

  readonly sidebarVisualmenteContraida = computed<boolean>(() => {
    if (this.isMobileViewport()) return false;
    if (this.isTabletViewport()) return !this.tabletOverlayOpen();
    return this.sidebarCollapsed();
  });

  readonly layoutContraido = computed<boolean>(() => {
    if (this.isMobileViewport()) return false;
    if (this.isTabletViewport()) return true;
    return this.sidebarCollapsed();
  });

  readonly mostrarOverlay = computed<boolean>(
    () =>
      (this.isMobileViewport() && this.mobileMenuOpen()) ||
      (this.isTabletViewport() && this.tabletOverlayOpen()),
  );

  constructor() {
    effect(() => {
      const bloquearScroll = this.isMobileViewport() && this.mobileMenuOpen();
      this.doc.body.classList.toggle('sidebar-scroll-locked', bloquearScroll);
    });

    this.router.events
      .pipe(
        filter((ev): ev is NavigationEnd => ev instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => {
        if (this.mobileMenuOpen()) {
          this.closeMobileMenu(false);
        }
        if (this.tabletOverlayOpen()) {
          this.tabletOverlayOpen.set(false);
        }
      });
  }

  private obtenerAnchoActual(): number {
    const win = this.doc.defaultView;
    return win && win.innerWidth > 0 ? win.innerWidth : 1280;
  }

  @HostListener('window:resize')
  onResize(): void {
    this.sincronizarViewport(this.obtenerAnchoActual());
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    if (this.mobileMenuOpen()) {
      this.closeMobileMenu(true);
      return;
    }
    if (this.tabletOverlayOpen()) {
      this.tabletOverlayOpen.set(false);
    }
  }

  sincronizarViewport(ancho: number): void {
    this.viewportWidth.set(ancho);
    if (ancho >= 768 && this.mobileMenuOpen()) {
      this.closeMobileMenu(false);
    }
    if ((ancho < 768 || ancho >= 1024) && this.tabletOverlayOpen()) {
      this.tabletOverlayOpen.set(false);
    }
  }

  toggleSidebar(): void {
    if (this.isMobileViewport()) {
      this.toggleMobileMenu();
      return;
    }
    if (this.isTabletViewport()) {
      this.tabletOverlayOpen.update((abierto) => !abierto);
      return;
    }
    const siguiente = !this.sidebarCollapsed();
    this.sidebarCollapsed.set(siguiente);
    guardarPreferenciaSidebar(siguiente);
  }

  expandSidebar(): void {
    if (this.isMobileViewport()) {
      this.openMobileMenu();
      return;
    }
    if (this.isTabletViewport()) {
      this.tabletOverlayOpen.set(true);
      return;
    }
    this.sidebarCollapsed.set(false);
    guardarPreferenciaSidebar(false);
  }

  collapseSidebar(): void {
    if (this.isMobileViewport()) {
      this.closeMobileMenu(true);
      return;
    }
    if (this.isTabletViewport()) {
      this.tabletOverlayOpen.set(false);
      return;
    }
    this.sidebarCollapsed.set(true);
    guardarPreferenciaSidebar(true);
  }

  openMobileMenu(triggerEl?: HTMLElement | null): void {
    this.ultimoBotonDisparador =
      triggerEl ?? (this.doc.activeElement instanceof HTMLElement ? this.doc.activeElement : null);
    this.mobileMenuOpen.set(true);
    this.doc.body.classList.add('sidebar-scroll-locked');
  }

  closeMobileMenu(restoreFocus = true): void {
    if (!this.mobileMenuOpen() && !this.tabletOverlayOpen()) {
      return;
    }
    this.mobileMenuOpen.set(false);
    this.tabletOverlayOpen.set(false);
    this.doc.body.classList.remove('sidebar-scroll-locked');

    if (restoreFocus) {
      const target =
        this.ultimoBotonDisparador ??
        this.hostEl.nativeElement.querySelector('.mobile-menu-toggle');
      if (target instanceof HTMLElement && typeof target.focus === 'function') {
        queueMicrotask(() => target.focus());
      }
    }
  }

  toggleMobileMenu(triggerEl?: HTMLElement | null): void {
    if (this.mobileMenuOpen()) {
      this.closeMobileMenu(true);
    } else {
      this.openMobileMenu(triggerEl);
    }
  }

  onSidebarNavigate(): void {
    if (this.mobileMenuOpen()) {
      this.closeMobileMenu(false);
    }
    if (this.tabletOverlayOpen()) {
      this.tabletOverlayOpen.set(false);
    }
  }

  onOverlayClick(): void {
    if (this.mobileMenuOpen()) {
      this.closeMobileMenu(true);
      return;
    }
    if (this.tabletOverlayOpen()) {
      this.tabletOverlayOpen.set(false);
    }
  }

  ngOnDestroy(): void {
    this.doc.body.classList.remove('sidebar-scroll-locked');
  }
}
