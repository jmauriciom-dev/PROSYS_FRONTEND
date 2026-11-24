import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { PacientesService } from '../pages/pacientes/pacientes.service';
import { AuthService, Cuenta } from './auth.service';
import { API_CONFIG } from './config/api';

const URL_MI_CUENTA = `${API_CONFIG.baseUrl}/auth/mi-cuenta`;

const CUENTA_MOCK: Cuenta = {
  id_usuario: 7,
  email: 'especialista@prosys.pe',
  estado: 'aprobado',
  rol: 'especialista',
  nombres: 'Ana',
  apellidos: 'Pérez',
};

describe('AuthService — deduplicación de /auth/mi-cuenta e invalidación de caché', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
    TestBed.resetTestingModule();
  });

  it('deduplica llamadas concurrentes y consecutivas a miCuenta() en una sola petición HTTP sin guardar datos en localStorage', () => {
    const resultados: Cuenta[] = [];

    service.miCuenta().subscribe((c) => resultados.push(c));
    service.miCuenta().subscribe((c) => resultados.push(c));
    service.miCuenta().subscribe((c) => resultados.push(c));

    const req = httpMock.expectOne(URL_MI_CUENTA);
    req.flush(CUENTA_MOCK);

    // Una cuarta suscripción posterior reutiliza el caché en memoria
    service.miCuenta().subscribe((c) => resultados.push(c));
    httpMock.expectNone(URL_MI_CUENTA);

    expect(resultados.length).toBe(4);
    expect(resultados.every((c) => c.email === CUENTA_MOCK.email)).toBe(true);

    // Nunca almacena el perfil de usuario ni datos clínicos en localStorage
    expect(localStorage.length).toBe(0);
  });

  it('invalida el caché al cerrar sesión, guardar un nuevo token o solicitar forzar=true', () => {
    let recibida: Cuenta | null = null;
    service.miCuenta().subscribe((c) => (recibida = c));
    httpMock.expectOne(URL_MI_CUENTA).flush(CUENTA_MOCK);
    expect(recibida).toEqual(CUENTA_MOCK);

    // Cerrar sesión limpia el caché en memoria y el token
    service.cerrarSesion();
    expect(service.haySesion()).toBe(false);

    const cuentaAdmin: Cuenta = { ...CUENTA_MOCK, id_usuario: 1, rol: 'admin', email: 'admin@prosys.pe' };
    service.miCuenta().subscribe((c) => (recibida = c));
    httpMock.expectOne(URL_MI_CUENTA).flush(cuentaAdmin);
    expect(recibida).toEqual(cuentaAdmin);

    // Guardar nuevo token también invalida el caché
    service.guardarToken('nuevo-jwt');
    service.miCuenta().subscribe((c) => (recibida = c));
    httpMock.expectOne(URL_MI_CUENTA).flush(CUENTA_MOCK);
    expect(recibida).toEqual(CUENTA_MOCK);

    // forzar=true realiza una consulta fresca
    service.miCuenta(true).subscribe((c) => (recibida = c));
    httpMock.expectOne(URL_MI_CUENTA).flush(cuentaAdmin);
    expect(recibida).toEqual(cuentaAdmin);
  });

  it('limpia el caché tras un error HTTP para permitir reintentos limpios', () => {
    let fallo = false;
    service.miCuenta().subscribe({
      error: () => {
        fallo = true;
      },
    });
    httpMock.expectOne(URL_MI_CUENTA).flush('Error', { status: 500, statusText: 'Server Error' });
    expect(fallo).toBe(true);

    let recuperada: Cuenta | null = null;
    service.miCuenta().subscribe((c) => (recuperada = c));
    httpMock.expectOne(URL_MI_CUENTA).flush(CUENTA_MOCK);
    expect(recuperada).toEqual(CUENTA_MOCK);
  });

  it('PacientesService evita peticiones GET /pacientes/ simultáneas duplicadas cuando ya hay una carga en curso y no usa localStorage', () => {
    const pacientesService = TestBed.inject(PacientesService);
    const urlPacientes = `${API_CONFIG.baseUrl}/pacientes/`;

    pacientesService.cargarPacientes();
    expect(pacientesService.cargando()).toBe(true);

    // Segunda llamada mientras cargando() === true no dispara petición duplicada
    pacientesService.cargarPacientes();

    const req = httpMock.expectOne(urlPacientes);
    req.flush([
      {
        id_paciente: 10,
        nombres: 'Luis',
        apellidos: 'Rojas',
        num_dni: '12345678',
        sexo: 'M',
        celular: '999888777',
        fecha_nacim: '1985-04-10',
        ultima_consulta: '2026-11-20',
      },
    ]);

    expect(pacientesService.cargando()).toBe(false);
    expect(pacientesService.pacientes().length).toBe(1);
    expect(localStorage.length).toBe(0);
  });

  it('login() puebla el caché de miCuenta() cuando el backend incluye cuenta, evitando un segundo viaje HTTP', () => {
    let cuentaObtenida: Cuenta | null = null;
    service.login('especialista@prosys.pe', 'Secreta123!').subscribe();

    const req = httpMock.expectOne(`${API_CONFIG.baseUrl}/auth/login`);
    req.flush({
      access_token: 'jwt-rapido',
      token_type: 'bearer',
      cuenta: CUENTA_MOCK,
    });

    service.miCuenta().subscribe((c) => (cuentaObtenida = c));
    httpMock.expectNone(URL_MI_CUENTA);
    expect(cuentaObtenida).toEqual(CUENTA_MOCK);
    expect(service.obtenerToken()).toBe('jwt-rapido');
  });
});
