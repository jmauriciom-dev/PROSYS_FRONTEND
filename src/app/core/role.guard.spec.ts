import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  provideRouter,
  Router,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';
import { firstValueFrom, Observable, of } from 'rxjs';
import { AuthService } from './auth.service';
import { estudianteGuard, personalClinicoGuard } from './role.guard';

describe('Protección de rutas por rol', () => {
  let rol = 'estudiante';

  beforeEach(() => {
    rol = 'estudiante';
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: { miCuenta: () => of({ rol }) } },
      ],
    });
  });

  async function evaluar(guard: typeof estudianteGuard | typeof personalClinicoGuard) {
    const respuesta = TestBed.runInInjectionContext(() =>
      guard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    );
    return firstValueFrom(respuesta as Observable<boolean | UrlTree>);
  }

  it('redirige a un estudiante fuera de las pantallas clínicas', async () => {
    const respuesta = await evaluar(personalClinicoGuard);
    expect(respuesta instanceof UrlTree).toBe(true);
    expect(TestBed.inject(Router).serializeUrl(respuesta as UrlTree)).toBe('/estudiante');
  });

  it('permite al estudiante su espacio y rechaza al especialista en él', async () => {
    expect(await evaluar(estudianteGuard)).toBe(true);
    rol = 'especialista';
    const respuesta = await evaluar(estudianteGuard);
    expect(TestBed.inject(Router).serializeUrl(respuesta as UrlTree)).toBe('/dashboard');
  });
});
