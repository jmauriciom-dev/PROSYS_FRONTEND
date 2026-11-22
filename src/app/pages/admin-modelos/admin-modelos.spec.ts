import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  provideRouter,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';
import { firstValueFrom, isObservable, of } from 'rxjs';
import { vi } from 'vitest';
import { adminGuard } from '../../core/admin.guard';
import { AuthService, Cuenta } from '../../core/auth.service';
import { API_CONFIG } from '../../core/config/api';
import {
  DetalleEstructuraModeloAdmin,
  RespuestaSimulacionAdmin,
  RespuestaValidacionModelosAdmin,
  ResumenModeloAdmin,
  TablaCpdAdmin,
} from '../../core/models/admin-modelos';
import { SidebarComponent } from '../../layout/components/sidebar/sidebar';
import { AdminModelos } from './admin-modelos';
import { GrafoBayesianoComponent } from './components/grafo-bayesiano/grafo-bayesiano';

const BASE_API = `${API_CONFIG.baseUrl}/admin/modelos-probabilisticos`;

function crearResumenesMock(): ResumenModeloAdmin[] {
  return [
    {
      clave: 'neumonia',
      nombre: 'Neumonía',
      nombre_modelo: 'modelo_neumonia_bayesiano_v1',
      version: '1.0.0',
      estado: 'experimental',
      objetivo: 'dx_neumonia',
      nodos: 11,
      aristas: 14,
      casos_prueba: 320,
      umbral: 0.45,
      roc_auc: 0.862,
      validado: true,
      advertencias: [],
    },
    {
      clave: 'insuficiencia_respiratoria',
      nombre: 'Insuficiencia respiratoria',
      nombre_modelo: 'modelo_insuf_bayesiano_v1',
      version: '1.0.0',
      estado: 'experimental',
      objetivo: 'dx_insuficiencia_respiratoria',
      nodos: 10,
      aristas: 12,
      casos_prueba: 280,
      umbral: 0.42,
      roc_auc: 0.891,
      validado: true,
      advertencias: [],
    },
    {
      clave: 'epoc',
      nombre: 'EPOC',
      nombre_modelo: 'modelo_epoc_bayesiano_v1',
      version: '1.0.0',
      estado: 'experimental',
      objetivo: 'dx_epoc',
      nodos: 9,
      aristas: 10,
      casos_prueba: 250,
      umbral: 0.4,
      roc_auc: 0.844,
      validado: true,
      advertencias: [],
    },
    {
      clave: 'asma',
      nombre: 'Asma',
      nombre_modelo: 'modelo_asma_bayesiano_v1',
      version: '1.0.0',
      estado: 'experimental',
      objetivo: 'dx_asma',
      nodos: 8,
      aristas: 8,
      casos_prueba: 210,
      umbral: 0.35,
      roc_auc: 0.78,
      validado: true,
      advertencias: ['Calibración sujeta a cohorte sintética/retrospectiva de asma.'],
    },
  ];
}

function crearValidacionMock(): RespuestaValidacionModelosAdmin {
  return {
    todos_validos: true,
    modelos: crearResumenesMock().map((m) => ({
      clave: m.clave,
      nombre: m.nombre,
      archivos_presentes: true,
      json_legibles: true,
      pkl_cargado: true,
      check_model: true,
      cpds_coinciden_con_nodos: true,
      cantidad_nodos: m.nodos,
      cantidad_cpds: m.nodos,
      sha256: 'a'.repeat(64),
      ruta_relativa: `app/modelos_bayesianos/${m.clave}/modelo_${m.clave}_v1.pkl`,
      detalle_error: null,
    })),
  };
}

function crearDetalleMock(clave: 'neumonia' | 'epoc'): DetalleEstructuraModeloAdmin {
  const esEpoc = clave === 'epoc';
  const obj = esEpoc ? 'dx_epoc' : 'dx_neumonia';
  const objLegible = esEpoc ? 'Diagnóstico de EPOC' : 'Diagnóstico de neumonía';

  return {
    clave,
    nombre_legible: esEpoc ? 'EPOC' : 'Neumonía',
    nombre_modelo: `modelo_${clave}_bayesiano_v1`,
    enfermedad: clave,
    version: '1.0.0',
    estado: 'experimental',
    tipo_modelo: 'DiscreteBayesianNetwork',
    estructura: 'DAG clínico supervisado',
    estimador: 'BayesianEstimator',
    prior: 'BDeu',
    equivalent_sample_size: 10,
    semilla_utilizada: 42,
    proporcion_prueba: 0.2,
    fecha_entrenamiento: '2026-03-01T10:00:00Z',
    objetivo: obj,
    objetivo_legible: objLegible,
    numero_nodos: 3,
    numero_aristas: 2,
    numero_cpds: 3,
    validado: true,
    archivo_pkl: {
      nombre_archivo: `modelo_${clave}_v1.pkl`,
      ruta_relativa: `app/modelos_bayesianos/${clave}/modelo_${clave}_v1.pkl`,
      sha256: 'b'.repeat(64),
      tamano_bytes: 20480,
      fecha_modificacion_iso: '2026-03-01T10:00:00Z',
    },
    metricas: {
      roc_auc: esEpoc ? 0.844 : 0.862,
      brier_score: 0.14,
      log_loss: 0.42,
      accuracy: 0.81,
      sensibilidad_recall: 0.79,
      especificidad: 0.83,
      precision: 0.77,
      f1_score: 0.78,
      indice_youden: 0.62,
      umbral_evaluacion: 0.45,
      umbral_experimental: esEpoc ? 0.4 : 0.45,
      criterio_seleccion_umbral: 'youden_max',
      casos_entrenamiento: 900,
      casos_prueba: 250,
      pacientes_entrenamiento: 900,
      pacientes_prueba: 250,
      positivos_entrenamiento: 300,
      positivos_prueba: 80,
      matriz_confusion: { vp: 63, vn: 141, fp: 29, fn: 17 },
    },
    nodos: [
      {
        id: obj,
        nombre_tecnico: obj,
        nombre_legible: objLegible,
        categoria: 'objetivo',
        etiqueta_categoria: 'Objetivo',
        es_objetivo: true,
        estados: ['0', '1'],
        cardinalidad: 2,
        padres: [],
        hijos: ['spo2_cat', 'tos_cat'],
        dimensiones_cpd: 1,
      },
      {
        id: 'spo2_cat',
        nombre_tecnico: 'spo2_cat',
        nombre_legible: 'Saturación de oxígeno',
        categoria: 'signo_vital',
        etiqueta_categoria: 'Signo vital',
        es_objetivo: false,
        estados: ['<85', '85-89', '90-94', '95-100', 'DESCONOCIDO'],
        cardinalidad: 5,
        padres: [obj],
        hijos: [],
        dimensiones_cpd: 2,
      },
      {
        id: 'tos_cat',
        nombre_tecnico: 'tos_cat',
        nombre_legible: 'Tos',
        categoria: 'sintoma',
        etiqueta_categoria: 'Síntoma',
        es_objetivo: false,
        estados: ['NO', 'SI'],
        cardinalidad: 2,
        padres: [obj],
        hijos: [],
        dimensiones_cpd: 2,
      },
    ],
    aristas: [
      {
        id: `${obj}__spo2_cat`,
        origen: obj,
        destino: 'spo2_cat',
        origen_legible: objLegible,
        destino_legible: 'Saturación de oxígeno',
      },
      {
        id: `${obj}__tos_cat`,
        origen: obj,
        destino: 'tos_cat',
        origen_legible: objLegible,
        destino_legible: 'Tos',
      },
    ],
    variables_evidencia: ['spo2_cat', 'tos_cat'],
    advertencias: [],
    limitaciones: ['Modelo bayesiano experimental de apoyo.'],
    nota_probabilistica:
      'Las flechas representan dependencias probabilísticas definidas en el modelo. No demuestran causalidad clínica.',
  };
}

function crearCpdMock(): TablaCpdAdmin {
  return {
    enfermedad: 'neumonia',
    variable: 'spo2_cat',
    nombre_legible: 'Saturación de oxígeno',
    categoria: 'signo_vital',
    etiqueta_categoria: 'Signo vital',
    es_objetivo: false,
    variables_evidencia: ['dx_neumonia'],
    variables_evidencia_legibles: ['Diagnóstico de neumonía'],
    orden_ejes: ['spo2_cat', 'dx_neumonia'],
    dimensiones: [5, 2],
    cardinalidades: { spo2_cat: 5, dx_neumonia: 2 },
    estados: {
      spo2_cat: ['<85', '85-89', '90-94', '95-100', 'DESCONOCIDO'],
      dx_neumonia: ['0', '1'],
    },
    valores: [],
    filas_estados: ['<85', '85-89', '90-94', '95-100', 'DESCONOCIDO'],
    columnas_tabla: [
      {
        etiqueta: 'dx_neumonia=0',
        condicion: { dx_neumonia: '0' },
        probabilidades: [0.02, 0.05, 0.13, 0.7, 0.1],
      },
      {
        etiqueta: 'dx_neumonia=1',
        condicion: { dx_neumonia: '1' },
        probabilidades: [0.15, 0.25, 0.35, 0.2, 0.05],
      },
    ],
  };
}

describe('Explorador de modelos probabilísticos (admin)', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('01. adminGuard bloquea acceso a especialista redirigiendo a /dashboard', async () => {
    const authStub = {
      haySesion: () => true,
      miCuenta: () =>
        of<Cuenta>({
          id_usuario: 2,
          email: 'esp@prosys.pe',
          estado: 'aprobado',
          rol: 'especialista',
          nombres: 'Ana',
          apellidos: 'Mendoza',
        }),
    };

    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: AuthService, useValue: authStub }],
    });

    const resultado = await TestBed.runInInjectionContext(() =>
      adminGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    );
    const resuelto = isObservable(resultado) ? await firstValueFrom(resultado) : resultado;
    expect(resuelto instanceof UrlTree).toBe(true);
    expect((resuelto as UrlTree).toString()).toBe('/dashboard');
  });

  it('02. adminGuard permite acceso a administrador', async () => {
    const authStub = {
      haySesion: () => true,
      miCuenta: () =>
        of<Cuenta>({
          id_usuario: 1,
          email: 'admin@prosys.pe',
          estado: 'aprobado',
          rol: 'admin',
          nombres: 'Admin',
          apellidos: 'ProSys',
        }),
    };

    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: AuthService, useValue: authStub }],
    });

    const resultado = await TestBed.runInInjectionContext(() =>
      adminGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    );
    const resuelto = isObservable(resultado) ? await firstValueFrom(resultado) : resultado;
    expect(resuelto).toBe(true);
  });

  it('03. sidebar muestra el enlace Modelos probabilísticos solo para admin', () => {
    const authStub = {
      miCuenta: () =>
        of<Cuenta>({
          id_usuario: 1,
          email: 'admin@prosys.pe',
          estado: 'aprobado',
          rol: 'admin',
          nombres: 'Admin',
          apellidos: 'ProSys',
        }),
    };

    TestBed.configureTestingModule({
      imports: [SidebarComponent],
      providers: [provideRouter([]), { provide: AuthService, useValue: authStub }],
    });

    const fixture = TestBed.createComponent(SidebarComponent);
    fixture.detectChanges();
    const html = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(html).toContain('Modelos probabilísticos');
    const enlace = (fixture.nativeElement as HTMLElement).querySelector(
      'a[href="/admin/modelos-probabilisticos"]',
    );
    expect(enlace).not.toBeNull();
  });

  it('04. sidebar oculta el enlace Modelos probabilísticos para especialista', () => {
    const authStub = {
      miCuenta: () =>
        of<Cuenta>({
          id_usuario: 2,
          email: 'esp@prosys.pe',
          estado: 'aprobado',
          rol: 'especialista',
          nombres: 'Ana',
          apellidos: 'Mendoza',
        }),
    };

    TestBed.configureTestingModule({
      imports: [SidebarComponent],
      providers: [provideRouter([]), { provide: AuthService, useValue: authStub }],
    });

    const fixture = TestBed.createComponent(SidebarComponent);
    fixture.detectChanges();
    const html = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(html).not.toContain('Modelos probabilísticos');
  });

  describe('Pantalla AdminModelos e integración HTTP', () => {
    let httpMock: HttpTestingController;

    beforeEach(async () => {
      await TestBed.configureTestingModule({
        imports: [AdminModelos],
        providers: [provideHttpClient(), provideHttpClientTesting()],
      }).compileComponents();

      httpMock = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
      httpMock.verify();
    });

    function responderCargaInicial() {
      const fixture = TestBed.createComponent(AdminModelos);
      fixture.detectChanges();

      httpMock.expectOne(BASE_API).flush(crearResumenesMock());
      httpMock.expectOne(`${BASE_API}/validacion`).flush(crearValidacionMock());
      httpMock.expectOne(`${BASE_API}/neumonia`).flush(crearDetalleMock('neumonia'));

      fixture.detectChanges();
      return fixture;
    }

    it('05. selector renderiza los cuatro modelos del backend', () => {
      const fixture = responderCargaInicial();
      const tarjetas = (fixture.nativeElement as HTMLElement).querySelectorAll('.modelo-card');
      expect(tarjetas.length).toBe(4);
      const texto = (fixture.nativeElement as HTMLElement).textContent ?? '';
      expect(texto).toContain('Neumonía');
      expect(texto).toContain('Insuficiencia respiratoria');
      expect(texto).toContain('EPOC');
      expect(texto).toContain('Asma');
    });

    it('06. cambiar de modelo solicita su estructura y actualiza la vista', () => {
      const fixture = responderCargaInicial();
      const botones = (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLButtonElement>(
        '.modelo-card',
      );
      const botonEpoc = Array.from(botones).find((b) => b.textContent?.includes('EPOC'));
      expect(botonEpoc).toBeDefined();
      botonEpoc!.click();
      fixture.detectChanges();

      httpMock.expectOne(`${BASE_API}/epoc`).flush(crearDetalleMock('epoc'));
      fixture.detectChanges();

      expect(fixture.componentInstance.modeloActualClave()).toBe('epoc');
      expect(fixture.componentInstance.detalle()?.objetivo).toBe('dx_epoc');
      expect((fixture.nativeElement as HTMLElement).textContent).toContain('Diagnóstico de EPOC');
    });

    it('07. seleccionar un nodo abre el inspector con estados, padres e hijos reales', () => {
      const fixture = responderCargaInicial();
      const botonesNodo = (
        fixture.nativeElement as HTMLElement
      ).querySelectorAll<HTMLButtonElement>('.nodo-link');
      const btnSpo2 = Array.from(botonesNodo).find((b) => b.textContent?.includes('spo2_cat'));
      expect(btnSpo2).toBeDefined();
      btnSpo2!.click();
      fixture.detectChanges();

      const inspector = (fixture.nativeElement as HTMLElement).querySelector(
        '.inspector-card',
      ) as HTMLElement;
      expect(inspector.textContent).toContain('Saturación de oxígeno');
      expect(inspector.textContent).toContain('95-100');
      expect(inspector.textContent).toContain('DESCONOCIDO');
      expect(inspector.textContent).toContain('dx_neumonia');
    });

    it('08. consultar pestaña Tablas CPD muestra estados y probabilidades reales del nodo', () => {
      const fixture = responderCargaInicial();
      const tabButtons = (
        fixture.nativeElement as HTMLElement
      ).querySelectorAll<HTMLButtonElement>('.tab-btn');
      const tabCpd = Array.from(tabButtons).find((b) => b.textContent?.includes('Tablas CPD'));
      expect(tabCpd).toBeDefined();
      tabCpd!.click();
      fixture.detectChanges();

      httpMock.expectOne(`${BASE_API}/neumonia/cpds/dx_neumonia`).flush(crearCpdMock());
      fixture.detectChanges();

      const tablaTexto = (fixture.nativeElement as HTMLElement).textContent ?? '';
      expect(tablaTexto).toContain('dx_neumonia=0');
      expect(tablaTexto).toContain('dx_neumonia=1');
      expect(tablaTexto).toContain('0.7000');
    });

    it('09. simulador genera controles dinámicos desde estados reales excluyendo variable objetivo', () => {
      const fixture = responderCargaInicial();
      const tabButtons = (
        fixture.nativeElement as HTMLElement
      ).querySelectorAll<HTMLButtonElement>('.tab-btn');
      const tabSim = Array.from(tabButtons).find((b) => b.textContent?.includes('Simulador'));
      tabSim!.click();
      fixture.detectChanges();

      const selects = (fixture.nativeElement as HTMLElement).querySelectorAll(
        '.simulador-form select',
      );
      expect(selects.length).toBe(2);
      expect(
        (fixture.nativeElement as HTMLElement).querySelector('#sim-dx_neumonia'),
      ).toBeNull();
      const selectSpo2 = (fixture.nativeElement as HTMLElement).querySelector(
        '#sim-spo2_cat',
      ) as HTMLSelectElement;
      expect(selectSpo2).not.toBeNull();
      expect(selectSpo2.textContent).toContain('95-100');
    });

    it('10. ejecutar simulación llama al backend, muestra resultados y actualiza estado en el grafo', () => {
      const fixture = responderCargaInicial();
      fixture.componentInstance.cambiarTab('simulador');
      fixture.detectChanges();

      const respSim: RespuestaSimulacionAdmin = {
        enfermedad: 'neumonia',
        nombre_legible: 'Neumonía',
        nombre_modelo: 'modelo_neumonia_bayesiano_v1',
        objetivo: 'dx_neumonia',
        probabilidad_presencia: 0.68,
        probabilidad_ausencia: 0.32,
        probabilidad_porcentaje: 68.0,
        umbral_experimental: 0.45,
        senal_probabilistica_positiva: true,
        evidencias_utilizadas: { spo2_cat: '85-89' },
        evidencias_descartadas: [],
        advertencias: [],
        version: '1.0.0',
        duracion_ms: 12.4,
        avisos_simulacion: [
          'Simulación administrativa',
          'No crea una consulta clínica',
          'No se guarda en el historial',
          'Resultado experimental',
        ],
      };

      fixture.componentInstance.ejecutarSimulacion({ spo2_cat: '85-89' });
      const req = httpMock.expectOne(`${BASE_API}/neumonia/simular`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({ evidencias: { spo2_cat: '85-89' } });
      req.flush(respSim);
      fixture.detectChanges();

      const htmlSim = (fixture.nativeElement as HTMLElement).textContent ?? '';
      expect(htmlSim).toContain('68.00%');
      expect(htmlSim).toContain('Señal probabilística positiva');
      expect(htmlSim).toContain('Simulación administrativa');

      fixture.componentInstance.irAlGrafoDesdeSimulador();
      fixture.detectChanges();
      const listaGrafo = (fixture.nativeElement as HTMLElement).textContent ?? '';
      expect(listaGrafo).toContain('Evidencia usada: 85-89');
      expect(listaGrafo).toContain('Objetivo: 68.0%');
    });

    it('11. error HTTP del backend muestra mensaje controlado sin romper la pantalla', () => {
      const fixture = TestBed.createComponent(AdminModelos);
      fixture.detectChanges();

      httpMock
        .expectOne(BASE_API)
        .flush(
          { detail: 'Servicio temporalmente no disponible' },
          { status: 503, statusText: 'Service Unavailable' },
        );
      httpMock
        .expectOne(`${BASE_API}/validacion`)
        .flush(null, { status: 503, statusText: 'Service Unavailable' });

      fixture.detectChanges();
      const alerta = (fixture.nativeElement as HTMLElement).querySelector('.caja-error');
      expect(alerta).not.toBeNull();
      expect(alerta?.textContent).toContain('Servicio temporalmente no disponible');
    });
  });

  it('12. destrucción del componente del grafo limpia Cytoscape y renderiza listado textual accesible', () => {
    const fixture = TestBed.createComponent(GrafoBayesianoComponent);
    fixture.componentRef.setInput('detalle', crearDetalleMock('neumonia'));
    fixture.detectChanges();

    const rootEl = fixture.nativeElement as HTMLElement;
    const listaTextual = rootEl.querySelector('.accesible-panel');
    expect(listaTextual).not.toBeNull();
    expect(listaTextual?.textContent).toContain('Saturación de oxígeno');
    expect(rootEl.querySelector('.nota-probabilistica')?.textContent).toContain(
      'Las flechas representan dependencias probabilísticas',
    );

    const cyPrivado = (
      fixture.componentInstance as unknown as { cy: { destroy: () => void } | null }
    ).cy;
    expect(cyPrivado).not.toBeNull();
    const destroySpy = vi.spyOn(cyPrivado!, 'destroy');

    fixture.destroy();
    expect(destroySpy).toHaveBeenCalledTimes(1);
  });
});
