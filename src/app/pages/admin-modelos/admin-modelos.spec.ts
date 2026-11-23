import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { DeferBlockBehavior, DeferBlockState, TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  provideRouter,
  Router,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';
import { firstValueFrom, isObservable, of } from 'rxjs';
import { vi } from 'vitest';
import { adminGuard } from '../../core/admin.guard';
import { AuthService, Cuenta } from '../../core/auth.service';
import { API_CONFIG } from '../../core/config/api';
import {
  DetalleCatalogoModeloAdmin,
  DetalleEstructuraModeloAdmin,
  RespuestaSimulacionAdmin,
  RespuestaSimulacionCatalogoAdmin,
  RespuestaValidacionModelosAdmin,
  ResumenCatalogoModeloAdmin,
  ResumenModeloAdmin,
  TablaCpdAdmin,
  TipoModeloCatalogoAdmin,
} from '../../core/models/admin-modelos';
import { SidebarComponent } from '../../layout/components/sidebar/sidebar';
import { MainLayoutComponent } from '../../layout/main-layout/main-layout';
import { AdminModelos } from './admin-modelos';
import { GrafoBayesianoComponent } from './components/grafo-bayesiano/grafo-bayesiano';

@Component({ standalone: true, template: '<p>Dummy</p>' })
class DummyRoute {}

const BASE_API = `${API_CONFIG.baseUrl}/admin/modelos-probabilisticos`;

function crearResumenesMock(): ResumenModeloAdmin[] {
  return [
    {
      clave: 'neumonia',
      nombre: 'Neumonía',
      nombre_modelo: 'modelo_neumonia_bayesiano_v1',
      version: '1.0.0',
      estado: 'CANDIDATO',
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
      estado: 'CANDIDATO',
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
      estado: 'CANDIDATO',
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
      estado: 'CANDIDATO',
      objetivo: 'dx_asma',
      nodos: 8,
      aristas: 8,
      casos_prueba: 210,
      umbral: 0.35,
      roc_auc: 0.78,
      validado: true,
      advertencias: ['Calibración sujeta a cohorte clínica retrospectiva de asma.'],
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
    estado: 'CANDIDATO',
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
    limitaciones: ['Modelo bayesiano experimental de apoyo. No sustituye criterio clínico.'],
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

function crearCatalogoCompletoMock(): ResumenCatalogoModeloAdmin[] {
  const item = (
    tipo_categoria: TipoModeloCatalogoAdmin,
    clave: string,
    nombre: string,
    estado: string,
    opts?: {
      roc_auc?: number | null;
      pr_auc?: number | null;
      tiene_pkl?: boolean;
      permite_cpd?: boolean;
      permite_simulacion?: boolean;
      validado?: boolean;
      sha256_pkl?: string | null;
    },
  ): ResumenCatalogoModeloAdmin => ({
    tipo_categoria,
    etiqueta_categoria: tipo_categoria,
    clave,
    nombre,
    nombre_modelo: `modelo_${clave}_v1`,
    version: '1.0.0',
    estado,
    objetivo: `dx_${clave}`,
    nodos: tipo_categoria === 'conceptual' ? 5 : 4,
    aristas: tipo_categoria === 'conceptual' ? 4 : 4,
    roc_auc: opts?.roc_auc ?? 0.75,
    pr_auc: opts?.pr_auc ?? 0.01,
    umbral: null,
    validado: opts?.validado ?? true,
    tiene_pkl: opts?.tiene_pkl ?? true,
    permite_cpd: opts?.permite_cpd ?? true,
    permite_simulacion: opts?.permite_simulacion ?? true,
    solo_administrador: true,
    sha256_pkl: opts?.sha256_pkl === undefined ? 'a'.repeat(64) : opts.sha256_pkl,
    advertencias: ['Advertencia interna repetida que no debe aparecer en el navegador'],
  });

  return [
    ...crearResumenesMock().map((r) =>
      item('clinico', r.clave, r.nombre, 'CANDIDATO', { roc_auc: r.roc_auc, pr_auc: null }),
    ),
    item('epidemiologico', 'bronquitis_aguda', 'Bronquitis aguda', 'OPERATIVO_EPIDEMIOLOGICO', {
      roc_auc: 0.65511,
      pr_auc: 0.041859,
    }),
    item('epidemiologico', 'laringitis_aguda', 'Laringitis aguda', 'OPERATIVO_EPIDEMIOLOGICO', {
      roc_auc: 0.664384,
      pr_auc: 0.025345,
    }),
    item('epidemiologico', 'covid_19', 'COVID-19', 'OPERATIVO_EPIDEMIOLOGICO', {
      roc_auc: 0.652388,
      pr_auc: 0.012329,
    }),
    item('epidemiologico', 'cancer_pulmon', 'Cáncer de pulmón', 'OPERATIVO_EPIDEMIOLOGICO', {
      roc_auc: 0.838486,
      pr_auc: 0.003895,
    }),
    item('experimental', 'fibrosis_pulmonar', 'Fibrosis pulmonar', 'EXPERIMENTAL_LIMITADO', {
      roc_auc: 0.836602,
      pr_auc: 0.009881,
    }),
    item('experimental', 'influenza', 'Influenza', 'EXPERIMENTAL_LIMITADO', {
      roc_auc: 0.584746,
      pr_auc: 0.000904,
    }),
    item('experimental', 'bronquiectasias', 'Bronquiectasias', 'EXPERIMENTAL_LIMITADO', {
      roc_auc: 0.823099,
      pr_auc: 0.002768,
    }),
    item('experimental', 'tuberculosis_pulmonar', 'Tuberculosis pulmonar', 'EXPERIMENTAL_LIMITADO', {
      roc_auc: 0.554209,
      pr_auc: 0.000438,
    }),
    item('experimental', 'derrame_pleural', 'Derrame pleural', 'EXPERIMENTAL_LIMITADO', {
      roc_auc: 0.797436,
      pr_auc: 0.000963,
    }),
    item('bloqueado', 'embolia_pulmonar', 'Embolia pulmonar', 'DATOS_POSITIVOS_INSUFICIENTES', {
      roc_auc: 0.880273,
      pr_auc: 0.001057,
      permite_simulacion: false,
    }),
    item('bloqueado', 'sdra', 'SDRA', 'DATOS_POSITIVOS_INSUFICIENTES', {
      roc_auc: 0.653718,
      pr_auc: 0.00016,
      permite_simulacion: false,
    }),
    item('conceptual', 'paro_respiratorio', 'Paro respiratorio', 'DEMOSTRACION_SINTETICA', {
      roc_auc: null,
      pr_auc: null,
      tiene_pkl: false,
      permite_cpd: false,
      permite_simulacion: false,
      validado: false,
      sha256_pkl: null,
    }),
  ];
}

function crearDetalleCatalogoMock(
  tipo: TipoModeloCatalogoAdmin,
  clave: string,
): DetalleCatalogoModeloAdmin {
  if (tipo === 'clinico') {
    const det = crearDetalleMock(clave === 'epoc' ? 'epoc' : 'neumonia');
    return {
      tipo_categoria: 'clinico',
      clave: det.clave,
      nombre_legible: det.nombre_legible,
      nombre_modelo: det.nombre_modelo,
      version: det.version,
      estado: det.estado,
      tipo_modelo: det.tipo_modelo,
      estructura: det.estructura,
      estimador: det.estimador,
      semilla_utilizada: det.semilla_utilizada,
      fecha_entrenamiento: det.fecha_entrenamiento,
      objetivo: det.objetivo,
      objetivo_legible: det.objetivo_legible,
      tiene_pkl: true,
      permite_cpd: true,
      permite_simulacion: true,
      validado: true,
      numero_nodos: det.numero_nodos,
      numero_aristas: det.numero_aristas,
      numero_cpds: det.numero_cpds,
      archivo_pkl: det.archivo_pkl,
      nodos: det.nodos,
      aristas: det.aristas,
      variables_evidencia: det.variables_evidencia,
      advertencias: det.advertencias,
      limitaciones: det.limitaciones,
      detalle_clinico: det,
      metricas_epidemiologicas: null,
      diseno_conceptual: null,
      nota_probabilistica: det.nota_probabilistica,
    };
  }

  if (tipo === 'conceptual') {
    return {
      tipo_categoria: 'conceptual',
      clave: 'paro_respiratorio',
      nombre_legible: 'Paro respiratorio',
      nombre_modelo: 'diseno_conceptual_paro_respiratorio_v0',
      version: '0.1.0-conceptual',
      estado: 'DEMOSTRACION_SINTETICA',
      tipo_modelo: 'DISENO_CONCEPTUAL_SIN_PKL',
      estructura: 'Diseño conceptual sin entrenar',
      objetivo: 'dx_paro_respiratorio',
      objetivo_legible: 'Paro respiratorio',
      tiene_pkl: false,
      permite_cpd: false,
      permite_simulacion: false,
      validado: false,
      numero_nodos: 5,
      numero_aristas: 4,
      numero_cpds: 0,
      archivo_pkl: null,
      nodos: [],
      aristas: [],
      variables_evidencia: [],
      advertencias: ['Solo diseño conceptual; no existe PKL ni CPD.'],
      limitaciones: ['Cohorte SUSALUD contiene únicamente 2 pacientes reales.'],
      detalle_clinico: null,
      metricas_epidemiologicas: null,
      diseno_conceptual: {
        motivo_bloqueo: 'Insuficiencia extrema de eventos positivos reales en SUSALUD.',
        pacientes_reales: 2,
        regla_cie10: 'R09.2',
        sin_pkl: true,
        sin_cpd: true,
        sin_simulador: true,
        datos_sinteticos_generados: false,
        variables_propuestas: [
          { nombre: 'spo2_cat', descripcion: 'Saturación de oxígeno' },
          { nombre: 'rr_cat', descripcion: 'Frecuencia respiratoria' },
        ],
        variables_clinicas_requeridas: [
          'spo2_cat',
          'rr_cat',
          'fc_cat',
          'nivel_conciencia_cat',
        ],
        estructura_conceptual: {
          aristas_propuestas: [{ origen: 'dx_paro_respiratorio', destino: 'spo2_cat' }],
        },
        contrato_simulacion_propuesto: {},
        manifest: {},
      },
      nota_probabilistica: 'Diseño conceptual no entrenado.',
    };
  }

  const esBloqueado = tipo === 'bloqueado';
  const objetivo = `dx_${clave}`;
  const shaHex = 'e'.repeat(64);
  return {
    tipo_categoria: tipo,
    clave,
    nombre_legible: esBloqueado ? 'Embolia pulmonar' : 'Cáncer de pulmón',
    nombre_modelo: `modelo_${tipo}_${clave}_v1`,
    version: '1.0.0',
    estado: esBloqueado ? 'DATOS_POSITIVOS_INSUFICIENTES' : 'OPERATIVO_EPIDEMIOLOGICO',
    tipo_modelo: 'DiscreteBayesianNetwork',
    estructura: 'DAG epidemiológico SUSALUD',
    estimador: 'BayesianEstimator',
    estrategia_desbalance: 'prior_bays_empirical',
    semilla_utilizada: 42,
    fecha_entrenamiento: '2026-11-20T12:00:00Z',
    objetivo,
    objetivo_legible: esBloqueado ? 'Embolia pulmonar' : 'Cáncer de pulmón',
    tiene_pkl: true,
    permite_cpd: true,
    permite_simulacion: !esBloqueado,
    validado: true,
    numero_nodos: 4,
    numero_aristas: 3,
    numero_cpds: 4,
    archivo_pkl: {
      nombre_archivo: `modelo_${clave}_v1.pkl`,
      ruta_relativa: `app/modelos/${clave}.pkl`,
      sha256: shaHex,
      tamano_bytes: 12048,
      fecha_modificacion_iso: '2026-11-20T12:00:00Z',
    },
    nodos: [
      {
        id: objetivo,
        nombre_tecnico: objetivo,
        nombre_legible: esBloqueado ? 'Embolia pulmonar' : 'Cáncer de pulmón',
        categoria: 'objetivo',
        etiqueta_categoria: 'Objetivo',
        es_objetivo: true,
        estados: ['0', '1'],
        cardinalidad: 2,
        padres: [],
        hijos: ['grupo_edad', 'sexo'],
        dimensiones_cpd: 1,
      },
      {
        id: 'grupo_edad',
        nombre_tecnico: 'grupo_edad',
        nombre_legible: 'Grupo de edad',
        categoria: 'demografica',
        etiqueta_categoria: 'Demográfica',
        es_objetivo: false,
        estados: ['0-11', '30-44', '60-74', '75+'],
        cardinalidad: 4,
        padres: [objetivo],
        hijos: [],
        dimensiones_cpd: 2,
      },
      {
        id: 'sexo',
        nombre_tecnico: 'sexo',
        nombre_legible: 'Sexo',
        categoria: 'demografica',
        etiqueta_categoria: 'Demográfica',
        es_objetivo: false,
        estados: ['F', 'M'],
        cardinalidad: 2,
        padres: [objetivo],
        hijos: [],
        dimensiones_cpd: 2,
      },
    ],
    aristas: [
      {
        id: `${objetivo}__grupo_edad`,
        origen: objetivo,
        destino: 'grupo_edad',
        origen_legible: clave,
        destino_legible: 'Grupo de edad',
      },
      {
        id: `${objetivo}__sexo`,
        origen: objetivo,
        destino: 'sexo',
        origen_legible: clave,
        destino_legible: 'Sexo',
      },
    ],
    variables_evidencia: ['grupo_edad', 'sexo'],
    advertencias: [],
    limitaciones: ['Modelo basado únicamente en edad, sexo y mes de prestaciones SUSALUD.'],
    detalle_clinico: null,
    metricas_epidemiologicas: {
      roc_auc: esBloqueado ? 0.880273 : 0.838486,
      pr_auc: esBloqueado ? 0.001057 : 0.003895,
      brier_score: 0.000767,
      log_loss: 0.0061,
      ece: 0.00012,
      prevalencia_base: 0.000769,
      ratio_pr_sobre_prevalencia: 5.07,
      n_pacientes_test: 145677,
      positivos_test: 112,
      umbral_operativo: null,
      estado_umbral: esBloqueado ? 'BLOQUEADO' : 'PENDIENTE_REVISION',
    },
    nota_probabilistica: 'Dependencias estadísticas en población SUSALUD.',
  };
}

describe('Explorador de modelos probabilísticos rediseñado (admin)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    document.body.classList.remove('sidebar-scroll-locked');
    TestBed.resetTestingModule();
  });

  it('01. adminGuard bloquea especialista y permite acceso al administrador', async () => {
    const authEsp = {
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
      providers: [provideRouter([]), { provide: AuthService, useValue: authEsp }],
    });
    const resEsp = await TestBed.runInInjectionContext(() =>
      adminGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    );
    const outEsp = isObservable(resEsp) ? await firstValueFrom(resEsp) : resEsp;
    expect(outEsp instanceof UrlTree).toBe(true);
    expect((outEsp as UrlTree).toString()).toBe('/dashboard');

    TestBed.resetTestingModule();
    const authAdmin = {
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
      providers: [provideRouter([]), { provide: AuthService, useValue: authAdmin }],
    });
    const resAdmin = await TestBed.runInInjectionContext(() =>
      adminGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    );
    const outAdmin = isObservable(resAdmin) ? await firstValueFrom(resAdmin) : resAdmin;
    expect(outAdmin).toBe(true);
  });

  it('02. sidebar muestra Modelos probabilísticos solo para administrador', () => {
    const authEsp = {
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
      providers: [provideRouter([]), { provide: AuthService, useValue: authEsp }],
    });
    const fix = TestBed.createComponent(SidebarComponent);
    fix.detectChanges();
    expect((fix.nativeElement as HTMLElement).textContent).not.toContain('Modelos probabilísticos');
  });

  describe('Pantalla AdminModelos e integración progresiva HTTP', () => {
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

    function iniciarPantalla() {
      const fixture = TestBed.createComponent(AdminModelos);
      fixture.detectChanges();

      expect((fixture.nativeElement as HTMLElement).textContent).toContain(
        'Cargando catálogo de modelos probabilísticos…',
      );

      httpMock.expectOne(`${BASE_API}/catalogo`).flush(crearCatalogoCompletoMock());
      fixture.detectChanges();

      httpMock
        .expectOne(`${BASE_API}/catalogo/clinico/neumonia`)
        .flush(crearDetalleCatalogoMock('clinico', 'neumonia'));
      fixture.detectChanges();
      return fixture;
    }

    it('03. navegador muestra 16 modelos agrupados 4/4/5/2/1, selecciona el primero, no muestra SHA ni Validado aislado', () => {
      const fixture = iniciarPantalla();
      const el = fixture.nativeElement as HTMLElement;

      expect(el.querySelectorAll('.modelo-card').length).toBe(16);
      expect(el.querySelector('[data-grupo="clinico"] summary')?.textContent).toContain('Clínicos (4)');
      expect(el.querySelector('[data-grupo="epidemiologico"] summary')?.textContent).toContain(
        'Epidemiológicos (4)',
      );
      expect(el.querySelector('[data-grupo="experimental"] summary')?.textContent).toContain(
        'Experimentales (5)',
      );
      expect(el.querySelector('[data-grupo="bloqueado"] summary')?.textContent).toContain(
        'Bloqueados (2)',
      );
      expect(el.querySelector('[data-grupo="conceptual"] summary')?.textContent).toContain(
        'Conceptuales (1)',
      );

      const activo = el.querySelector('.modelo-card[data-clave="neumonia"]');
      expect(activo?.getAttribute('aria-current')).toBe('true');

      const navTexto = el.querySelector('.navegador-panel')?.textContent ?? '';
      expect(navTexto).toContain('Estructura válida');
      expect(navTexto).not.toContain('Validado');
      expect(navTexto).not.toContain('aaaa');
      expect(navTexto).not.toContain('Advertencia interna repetida');
    });

    it('04. pestaña inicial es Resumen, responde 5 preguntas y explicación de métricas', () => {
      const fixture = iniciarPantalla();
      const el = fixture.nativeElement as HTMLElement;

      const tabResumen = el.querySelector('#tab-resumen')!;
      expect(tabResumen.getAttribute('role')).toBe('tab');
      expect(tabResumen.getAttribute('aria-selected')).toBe('true');
      expect(el.querySelector('#panel-resumen')?.getAttribute('role')).toBe('tabpanel');

      const resumenTexto = el.querySelector('#panel-resumen')?.textContent ?? '';
      expect(resumenTexto).toContain('Qué estima');
      expect(resumenTexto).toContain('Entradas principales');
      expect(resumenTexto).toContain('Estado');
      expect(resumenTexto).toContain('Limitación principal');
      expect(resumenTexto).toContain('¿Cómo interpretar estas métricas?');
      expect(resumenTexto).not.toContain('b'.repeat(64));

      const cabeceraTexto = el.querySelector('.modelo-cabecera')?.textContent ?? '';
      expect(cabeceraTexto).toContain('Neumonía');
      expect(cabeceraTexto).toContain('Estructura válida');
      expect(cabeceraTexto).not.toContain('Validado');

      expect(el.querySelector('.aviso-solo-lectura')?.textContent).not.toContain('Supabase');
      expect(el.querySelector('.aviso-contextual')?.textContent).toContain('no sustituyen el criterio médico');
    });

    it('05. buscador filtra localmente por nombre sin llamadas HTTP y filtro cambia de grupo', () => {
      const fixture = iniciarPantalla();
      const el = fixture.nativeElement as HTMLElement;
      const inputBuscar = el.querySelector('#buscar-modelo-input') as HTMLInputElement;

      inputBuscar.value = 'cáncer';
      inputBuscar.dispatchEvent(new Event('input'));
      fixture.detectChanges();

      const cardsFiltradas = el.querySelectorAll('.modelo-card');
      expect(cardsFiltradas.length).toBe(1);
      expect(cardsFiltradas[0].textContent).toContain('Cáncer de pulmón');

      inputBuscar.value = 'zzzz_inexistente';
      inputBuscar.dispatchEvent(new Event('input'));
      fixture.detectChanges();
      expect(el.querySelector('.selector-vacio')?.textContent).toContain(
        'No se encontraron modelos con ese criterio.',
      );

      (el.querySelector('.btn-limpiar-busqueda') as HTMLButtonElement).click();
      fixture.detectChanges();
      expect(el.querySelectorAll('.modelo-card').length).toBe(16);

      (el.querySelector('[data-filtro="epidemiologico"]') as HTMLButtonElement).click();
      fixture.detectChanges();
      httpMock
        .expectOne(`${BASE_API}/catalogo/epidemiologico/bronquitis_aguda`)
        .flush(crearDetalleCatalogoMock('epidemiologico', 'bronquitis_aguda'));
      fixture.detectChanges();

      expect(el.querySelectorAll('.modelo-card').length).toBe(4);
    });

    it('06. Estructura inicia con descripción textual cerrada, abre bajo demanda e Inspector + Ver tabla funcionan', async () => {
      const fixture = iniciarPantalla();
      fixture.componentInstance.cambiarTab('estructura');
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      expect(el.querySelector('.accesible-cuerpo')).toBeNull();
      expect(el.textContent).toContain('Descripción textual de la red');

      (el.querySelector('.btn-toggle-lista') as HTMLButtonElement).click();
      fixture.detectChanges();

      expect(el.querySelector('.accesible-cuerpo')).not.toBeNull();
      const btnSpo2 = Array.from(el.querySelectorAll<HTMLButtonElement>('.nodo-link')).find((b) =>
        b.textContent?.includes('spo2_cat'),
      );
      expect(btnSpo2).toBeDefined();
      btnSpo2!.click();
      fixture.detectChanges();

      const inspector = el.querySelector('.inspector-card')!;
      expect(inspector.textContent).toContain('1. Identidad');
      expect(inspector.textContent).toContain('Variable de entrada');
      expect(inspector.textContent).toContain('Cardinalidad');
      expect(inspector.textContent).toContain('Saturación de oxígeno');

      (el.querySelector('.btn-ver-cpd') as HTMLButtonElement).click();
      fixture.detectChanges();
      httpMock
        .expectOne(`${BASE_API}/catalogo/clinico/neumonia/cpds/spo2_cat`)
        .flush(crearCpdMock());
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();

      expect(fixture.componentInstance.tabActiva()).toBe('cpds');
      const cpdPanel = el.querySelector('#panel-cpds')!;
      expect(cpdPanel.textContent).toContain('Tabla de probabilidad condicional (CPD)');
      expect(cpdPanel.textContent).toContain('Columnas 1–2 de 2');
      expect(cpdPanel.textContent).toContain('0.7000');
    });

    it('07. Información técnica contiene SHA completo, métricas íntegras y botón Comprobar modelos valida bajo demanda', async () => {
      const fixture = iniciarPantalla();
      fixture.componentInstance.cambiarTab('ficha');
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      const fichaTxt = el.querySelector('#panel-ficha')?.textContent ?? '';
      expect(fichaTxt).toContain('b'.repeat(64));
      expect(fichaTxt).toContain('0.8620');
      expect(fichaTxt).toContain('Copiar SHA');
      expect(fichaTxt).toContain('Copiar identificador');
      expect(fichaTxt).toContain('Descargar metadatos');

      (el.querySelector('.btn-revalidar') as HTMLButtonElement).click();
      fixture.detectChanges();
      httpMock.expectOne(`${BASE_API}/validacion`).flush(crearValidacionMock());
      fixture.detectChanges();

      expect(el.querySelector('.estado-validacion-banner')?.textContent).toContain(
        '4 modelos clínicos disponibles',
      );
    });

    it('08. epidemiológico cancer_pulmon muestra fuente SUSALUD, umbral pendiente y simulación sin señal clínica', async () => {
      const fixture = iniciarPantalla();
      (fixture.nativeElement.querySelector('[data-clave="cancer_pulmon"]') as HTMLElement).click();
      fixture.detectChanges();

      httpMock
        .expectOne(`${BASE_API}/catalogo/epidemiologico/cancer_pulmon`)
        .flush(crearDetalleCatalogoMock('epidemiologico', 'cancer_pulmon'));
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      expect(el.querySelector('#panel-resumen')?.textContent).toContain('Fuente: SUSALUD TEDEF 2025');
      expect(el.querySelector('#panel-resumen')?.textContent).toContain('PENDIENTE_REVISION');
      expect(el.querySelector('#panel-resumen')?.textContent).toContain('0.8385');
      expect(el.querySelector('#panel-resumen')?.textContent).toContain('0.00390');

      fixture.componentInstance.cambiarTab('simulador');
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();
      fixture.componentInstance.ejecutarSimulacion({ grupo_edad: '60-74', sexo: 'M' });

      const reqSim = httpMock.expectOne(
        `${BASE_API}/catalogo/epidemiologico/cancer_pulmon/simular`,
      );
      const respSim: RespuestaSimulacionCatalogoAdmin = {
        tipo_categoria: 'epidemiologico',
        modelo_id: 'cancer_pulmon',
        nombre_legible: 'Cáncer de pulmón',
        nombre_modelo: 'modelo_epi_cancer_pulmon_v1',
        objetivo: 'dx_cancer_pulmon',
        probabilidad_presencia: 0.0091,
        probabilidad_ausencia: 0.9909,
        probabilidad_porcentaje: 0.91,
        prevalencia_referencia: 0.0029,
        ratio_sobre_prevalencia: 3.14,
        evidencias_utilizadas: { grupo_edad: '60-74', sexo: 'M' },
        evidencias_descartadas: {},
        avisos_simulacion: ['No constituye diagnóstico'],
        duracion_ms: 8.2,
      };
      reqSim.flush(respSim);
      fixture.detectChanges();

      const txtSim = el.querySelector('#panel-simulador')?.textContent ?? '';
      expect(txtSim).toContain('Simulación administrativa');
      expect(txtSim).toContain('0.910%');
      expect(txtSim).not.toContain('Señal probabilística positiva');
    });

    it('09. bloqueado (embolia_pulmonar) oculta Simulación y conceptual (paro_respiratorio) oculta Estructura, CPD y Simulación', () => {
      const fixture = iniciarPantalla();
      (fixture.nativeElement.querySelector('[data-clave="embolia_pulmonar"]') as HTMLElement).click();
      fixture.detectChanges();

      httpMock
        .expectOne(`${BASE_API}/catalogo/bloqueado/embolia_pulmonar`)
        .flush(crearDetalleCatalogoMock('bloqueado', 'embolia_pulmonar'));
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      expect(el.querySelector('#tab-estructura')).not.toBeNull();
      expect(el.querySelector('#tab-cpds')).not.toBeNull();
      expect(el.querySelector('#tab-simulador')).toBeNull();
      expect(el.querySelector('.aviso-contextual')?.textContent).toContain(
        'No disponible para simulación',
      );

      (fixture.nativeElement.querySelector('[data-clave="paro_respiratorio"]') as HTMLElement).click();
      fixture.detectChanges();

      httpMock
        .expectOne(`${BASE_API}/catalogo/conceptual/paro_respiratorio`)
        .flush(crearDetalleCatalogoMock('conceptual', 'paro_respiratorio'));
      fixture.detectChanges();

      expect(el.querySelector('#tab-resumen')).not.toBeNull();
      expect(el.querySelector('#tab-ficha')).not.toBeNull();
      expect(el.querySelector('#tab-estructura')).toBeNull();
      expect(el.querySelector('#tab-cpds')).toBeNull();
      expect(el.querySelector('#tab-simulador')).toBeNull();

      const txtRes = el.querySelector('#panel-resumen')?.textContent ?? '';
      expect(txtRes).toContain('2 pacientes reales');
      expect(txtRes).toContain('Sin archivo PKL');
      expect(txtRes).toContain('spo2_cat');
    });

    it('10. error HTTP en catálogo muestra estado de error controlado', () => {
      const fixture = TestBed.createComponent(AdminModelos);
      fixture.detectChanges();

      httpMock
        .expectOne(`${BASE_API}/catalogo`)
        .flush(
          { detail: 'Servicio temporalmente no disponible' },
          { status: 503, statusText: 'Service Unavailable' },
        );
      fixture.detectChanges();

      const alerta = (fixture.nativeElement as HTMLElement).querySelector('.caja-error');
      expect(alerta?.textContent).toContain('Servicio temporalmente no disponible');
    });

    it('11. simulación clínica llama endpoint clínico y actualiza grafo sin modificar contrato', () => {
      const fixture = iniciarPantalla();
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
        duracion_ms: 11.4,
        avisos_simulacion: ['Simulación técnica'],
      };

      fixture.componentInstance.ejecutarSimulacion({ spo2_cat: '85-89' });
      const req = httpMock.expectOne(`${BASE_API}/neumonia/simular`);
      req.flush(respSim);
      fixture.detectChanges();

      expect((fixture.nativeElement as HTMLElement).textContent).toContain('68.00%');
      fixture.componentInstance.irAlGrafoDesdeSimulador();
      fixture.detectChanges();

      (fixture.nativeElement.querySelector('.btn-toggle-lista') as HTMLButtonElement).click();
      fixture.detectChanges();
      expect((fixture.nativeElement as HTMLElement).textContent).toContain('Evidencia usada: 85-89');
    });

    it('14. aprovechamiento de ancho, inspector bajo demanda, cierre y ocultamiento independiente del navegador', () => {
      const fixture = iniciarPantalla();
      fixture.componentInstance.cambiarTab('estructura');
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      expect(el.querySelector('.explorador-page')).not.toBeNull();
      expect(el.querySelector('.columna-detalle')).not.toBeNull();
      expect(el.querySelector('.cy-canvas.red-compacta')).not.toBeNull();

      // Inspector cerrado por defecto en Estructura: no reserva columna
      const grid = el.querySelector('.estructura-grid')!;
      expect(grid.classList.contains('inspector-cerrado')).toBe(true);
      expect(grid.classList.contains('inspector-visible')).toBe(false);
      expect(el.querySelector('.inspector-card')).toBeNull();

      // Seleccionar un nodo abre el inspector
      fixture.componentInstance.seleccionarNodo('spo2_cat');
      fixture.detectChanges();
      expect(grid.classList.contains('inspector-visible')).toBe(true);
      expect(el.querySelector('.inspector-card')).not.toBeNull();

      // Botón cerrar del inspector libera inmediatamente su columna
      (el.querySelector('.btn-cerrar-inspector') as HTMLButtonElement).click();
      fixture.detectChanges();
      expect(grid.classList.contains('inspector-cerrado')).toBe(true);
      expect(el.querySelector('.inspector-card')).toBeNull();

      // Ocultar modelos libera la columna del navegador interno independientemente del enfoque
      const btnNav = el.querySelector('.btn-toggle-navegador') as HTMLButtonElement;
      expect(btnNav.textContent).toContain('Ocultar modelos');
      btnNav.click();
      fixture.detectChanges();
      expect(el.querySelector('.explorador-workspace')?.classList.contains('navegador-oculto')).toBe(
        true,
      );
      expect(el.querySelector('.columna-navegador')).toBeNull();
      expect(el.querySelector('.btn-toggle-navegador')?.textContent).toContain('Mostrar modelos');

      (el.querySelector('.btn-toggle-navegador') as HTMLButtonElement).click();
      fixture.detectChanges();
      expect(el.querySelector('.columna-navegador')).not.toBeNull();
    });

    it('15. modo enfoque (Expandir grafo) oculta navegador/cabecera, abre inspector superpuesto bajo demanda y cierra con Escape', () => {
      const fixture = iniciarPantalla();
      fixture.componentInstance.cambiarTab('estructura');
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      (el.querySelector('.btn-enfoque-grafo') as HTMLButtonElement).click();
      fixture.detectChanges();

      expect(fixture.componentInstance.modoEnfoqueGrafo()).toBe(true);
      expect(el.querySelector('.explorador-header')).toBeNull();
      expect(el.querySelector('.columna-navegador')).toBeNull();
      expect(el.querySelector('.explorador-workspace')?.classList.contains('modo-enfoque')).toBe(
        true,
      );
      expect(el.querySelector('.cy-canvas.modo-enfoque')).not.toBeNull();
      expect(el.querySelector('.inspector-card')).toBeNull();
      expect(el.querySelector('.btn-salir-enfoque')).not.toBeNull();

      // Abrir inspector en modo enfoque usa panel superpuesto
      fixture.componentInstance.seleccionarNodo('tos_cat');
      fixture.detectChanges();
      expect(el.querySelector('.inspector-overlay-panel')).not.toBeNull();
      expect(el.querySelector('.inspector-card.superpuesto')).not.toBeNull();

      // Primer Escape cierra inspector; segundo Escape sale de enfoque
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
      fixture.detectChanges();
      expect(el.querySelector('.inspector-card')).toBeNull();
      expect(fixture.componentInstance.modoEnfoqueGrafo()).toBe(true);

      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
      fixture.detectChanges();
      expect(fixture.componentInstance.modoEnfoqueGrafo()).toBe(false);
      expect(el.querySelector('.explorador-header')).not.toBeNull();
    });
  });

  it('12. funciona integrado en MainLayoutComponent con sidebar contraído y reajusta Cytoscape al contraer/expandir', async () => {
    vi.useFakeTimers();
    const authAdmin = {
      miCuenta: () =>
        of<Cuenta>({
          id_usuario: 1,
          email: 'admin@prosys.pe',
          estado: 'aprobado',
          rol: 'admin',
          nombres: 'Admin',
          apellidos: 'ProSys',
        }),
      cambiarPassword: () => of({ mensaje: 'ok' }),
      cerrarSesion: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [MainLayoutComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([
          { path: 'admin/modelos-probabilisticos', component: AdminModelos },
          { path: 'admin', component: DummyRoute },
        ]),
        { provide: AuthService, useValue: authAdmin },
      ],
    }).compileComponents();

    const httpMock = TestBed.inject(HttpTestingController);
    const router = TestBed.inject(Router);
    const layoutFixture = TestBed.createComponent(MainLayoutComponent);
    layoutFixture.componentInstance.sincronizarViewport(1920);
    layoutFixture.detectChanges();

    await router.navigateByUrl('/admin/modelos-probabilisticos');
    layoutFixture.detectChanges();
    httpMock.expectOne(`${BASE_API}/catalogo`).flush(crearCatalogoCompletoMock());
    layoutFixture.detectChanges();
    httpMock
      .expectOne(`${BASE_API}/catalogo/clinico/neumonia`)
      .flush(crearDetalleCatalogoMock('clinico', 'neumonia'));
    layoutFixture.detectChanges();

    const adminDebug = layoutFixture.debugElement.query((d) => d.componentInstance instanceof AdminModelos);
    const adminComp = adminDebug.componentInstance as AdminModelos;
    adminComp.cambiarTab('estructura');
    layoutFixture.detectChanges();

    const grafoDebug = layoutFixture.debugElement.query(
      (d) => d.componentInstance instanceof GrafoBayesianoComponent,
    );
    const cyInst = (grafoDebug.componentInstance as unknown as { cy: { resize: () => void; fit: () => void } }).cy;
    const resizeSpy = vi.spyOn(cyInst, 'resize');
    const fitSpy = vi.spyOn(cyInst, 'fit');

    layoutFixture.componentInstance.collapseSidebar();
    layoutFixture.detectChanges();
    expect(
      (layoutFixture.nativeElement as HTMLElement)
        .querySelector('.main-layout')
        ?.classList.contains('sidebar-collapsed'),
    ).toBe(true);

    vi.advanceTimersByTime(32);
    expect(resizeSpy).toHaveBeenCalledTimes(1);
    expect(fitSpy).toHaveBeenCalledTimes(1);

    layoutFixture.componentInstance.expandSidebar();
    layoutFixture.detectChanges();
    vi.advanceTimersByTime(32);
    expect(resizeSpy).toHaveBeenCalledTimes(2);
    expect(fitSpy).toHaveBeenCalledTimes(2);

    httpMock.verify();
    vi.useRealTimers();
  });

  it('13. destrucción de GrafoBayesianoComponent limpia Cytoscape, coalesce ResizeObserver y desconecta observer', () => {
    vi.useFakeTimers();
    let observedCallback: ResizeObserverCallback | null = null;
    const observeSpy = vi.fn();
    const disconnectSpy = vi.fn();
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(cb: ResizeObserverCallback) {
          observedCallback = cb;
        }
        observe = observeSpy;
        unobserve = vi.fn();
        disconnect = disconnectSpy;
      },
    );

    const fixture = TestBed.createComponent(GrafoBayesianoComponent);
    fixture.componentRef.setInput('detalle', crearDetalleMock('neumonia'));
    fixture.detectChanges();

    const rootEl = fixture.nativeElement as HTMLElement;
    expect(rootEl.querySelector('.accesible-cuerpo')).toBeNull();
    (rootEl.querySelector('.btn-toggle-lista') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(rootEl.querySelector('.accesible-cuerpo')?.textContent).toContain('Saturación de oxígeno');
    expect(observeSpy).toHaveBeenCalledTimes(1);

    const cyPrivado = (
      fixture.componentInstance as unknown as {
        cy: { destroy: () => void; resize: () => void; fit: () => void } | null;
      }
    ).cy!;
    const resizeSpy = vi.spyOn(cyPrivado, 'resize');
    const fitSpy = vi.spyOn(cyPrivado, 'fit');
    const destroySpy = vi.spyOn(cyPrivado, 'destroy');

    // Dos cambios seguidos en el mismo frame se coalescen en una sola llamada
    observedCallback!([{ contentRect: { width: 1100, height: 380 } } as ResizeObserverEntry], {} as ResizeObserver);
    observedCallback!([{ contentRect: { width: 1480, height: 380 } } as ResizeObserverEntry], {} as ResizeObserver);
    vi.advanceTimersByTime(32);
    expect(resizeSpy).toHaveBeenCalledTimes(1);
    expect(fitSpy).toHaveBeenCalledTimes(1);

    // Tamaño repetido idéntico no dispara reajustes adicionales
    observedCallback!([{ contentRect: { width: 1480, height: 380 } } as ResizeObserverEntry], {} as ResizeObserver);
    vi.advanceTimersByTime(32);
    expect(resizeSpy).toHaveBeenCalledTimes(1);

    fixture.destroy();
    expect(disconnectSpy).toHaveBeenCalledTimes(1);
    expect(destroySpy).toHaveBeenCalledTimes(1);
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('16. estilos CSS garantizan width 100%, sin max-width restrictivo y min-width 0', () => {
    TestBed.configureTestingModule({
      imports: [AdminModelos],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const meta = (AdminModelos as unknown as { ɵcmp?: { styles?: string[] } }).ɵcmp;
    const cssCompacto = (meta?.styles ?? []).join('\n').replace(/\s+/g, '');
    expect(cssCompacto).toContain('width:100%');
    expect(cssCompacto).toContain('max-width:none');
    expect(cssCompacto).toContain('min-width:0');
    expect(cssCompacto).not.toContain('1520px');
    expect(cssCompacto).toContain('clamp(240px,18vw,300px)');
    expect(cssCompacto).toContain('minmax(600px,1fr)');
  });

  it('17. @defer en Estructura controla estados placeholder, loading (role=status), error (role=alert) y complete', async () => {
    await TestBed.configureTestingModule({
      imports: [AdminModelos],
      providers: [provideHttpClient(), provideHttpClientTesting()],
      deferBlockBehavior: DeferBlockBehavior.Manual,
    }).compileComponents();

    const httpMock = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(AdminModelos);
    fixture.detectChanges();

    httpMock.expectOne(`${BASE_API}/catalogo`).flush(crearCatalogoCompletoMock());
    fixture.detectChanges();
    httpMock
      .expectOne(`${BASE_API}/catalogo/clinico/neumonia`)
      .flush(crearDetalleCatalogoMock('clinico', 'neumonia'));
    fixture.detectChanges();

    // En la pestaña inicial (Resumen) todavía no existe el bloque diferido del grafo
    expect((await fixture.getDeferBlocks()).length).toBe(0);

    // Al abrir Estructura se monta el bloque @defer del grafo
    fixture.componentInstance.cambiarTab('estructura');
    fixture.detectChanges();

    const deferBlocks = await fixture.getDeferBlocks();
    expect(deferBlocks.length).toBeGreaterThanOrEqual(1);
    const grafoDefer = deferBlocks[0];
    const el = fixture.nativeElement as HTMLElement;

    // 1. Placeholder con altura reservada
    await grafoDefer.render(DeferBlockState.Placeholder);
    fixture.detectChanges();
    expect(el.querySelector('.defer-placeholder-grafo')).not.toBeNull();
    expect(el.textContent).toContain('Preparando visualización de la red bayesiana');

    // 2. Loading accesible (role="status")
    await grafoDefer.render(DeferBlockState.Loading);
    fixture.detectChanges();
    const loadingEl = el.querySelector('.defer-placeholder-grafo[role="status"]');
    expect(loadingEl).not.toBeNull();
    expect(loadingEl?.textContent).toContain('Cargando visualización de la red');

    // 3. Complete renderiza el grafo bayesiano
    await grafoDefer.render(DeferBlockState.Complete);
    fixture.detectChanges();
    expect(el.querySelector('app-grafo-bayesiano')).not.toBeNull();

    // 4. Error accesible (role="alert")
    await grafoDefer.render(DeferBlockState.Error);
    fixture.detectChanges();
    const errorEl = el.querySelector('.grafo-caja .caja-error[role="alert"]');
    expect(errorEl).not.toBeNull();
    expect(errorEl?.textContent).toContain('No se pudo cargar la visualización de la red bayesiana');

    httpMock.verify();
  });

  it('18. modelo sintetico_experimental muestra origen SINTETICO, banner permanente y metadatos técnicos administrativos', async () => {
    await TestBed.configureTestingModule({
      imports: [AdminModelos],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    const httpMock = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(AdminModelos);
    fixture.detectChanges();

    const cat = [
      ...crearCatalogoCompletoMock(),
      {
        tipo_categoria: 'sintetico_experimental' as TipoModeloCatalogoAdmin,
        etiqueta_categoria: 'EXPERIMENTAL EN MEJORA',
        clave: 'tuberculosis_pulmonar_sint',
        nombre: 'Tuberculosis pulmonar (Sintético)',
        nombre_modelo: 'modelo_tuberculosis_pulmonar_sintetico_v1',
        version: '1.0.0',
        estado: 'EXPERIMENTAL_EN_MEJORA',
        origen_datos: 'SINTETICO',
        uso_clinico_validado: false,
        validacion_clinica: false,
        metricas_sinteticas: true,
        version_generador: '1.0.0',
        cantidad_registros_sinteticos: 20000,
        banner_sintetico: 'Entrenado con datos sintéticos. Las métricas no representan rendimiento clínico real.',
        objetivo: 'dx_tuberculosis_pulmonar',
        nodos: 12,
        aristas: 14,
        roc_auc: 0.91,
        pr_auc: 0.72,
        umbral: 0.45,
        validado: true,
        tiene_pkl: true,
        permite_cpd: true,
        permite_simulacion: true,
        solo_administrador: true,
        sha256_pkl: 'c'.repeat(64),
        advertencias: [],
      },
    ];
    httpMock.expectOne(`${BASE_API}/catalogo`).flush(cat);
    fixture.detectChanges();
    httpMock
      .expectOne(`${BASE_API}/catalogo/clinico/neumonia`)
      .flush(crearDetalleCatalogoMock('clinico', 'neumonia'));
    fixture.detectChanges();

    fixture.componentInstance.seleccionarModelo('tuberculosis_pulmonar_sint');
    fixture.detectChanges();

    const detSint: DetalleCatalogoModeloAdmin = {
      tipo_categoria: 'sintetico_experimental',
      clave: 'tuberculosis_pulmonar_sint',
      nombre_legible: 'Tuberculosis pulmonar (Sintético)',
      nombre_modelo: 'modelo_tuberculosis_pulmonar_sintetico_v1',
      version: '1.0.0',
      estado: 'EXPERIMENTAL_EN_MEJORA',
      origen_datos: 'SINTETICO',
      uso_clinico: false,
      uso_clinico_validado: false,
      ranking_clinico: false,
      validacion_clinica: false,
      metricas_sinteticas: true,
      version_generador: '1.0.0',
      cantidad_registros_sinteticos: 20000,
      banner_sintetico: 'Entrenado con datos sintéticos. Las métricas no representan rendimiento clínico real.',
      tipo_modelo: 'DiscreteBayesianNetwork',
      estructura: 'HillClimbSearch',
      objetivo: 'dx_tuberculosis_pulmonar',
      objetivo_legible: 'Tuberculosis pulmonar',
      tiene_pkl: true,
      permite_cpd: true,
      permite_simulacion: true,
      validado: true,
      numero_nodos: 2,
      numero_aristas: 1,
      numero_cpds: 2,
      archivo_pkl: {
        nombre_archivo: 'modelo_tuberculosis_pulmonar_sintetico_v1.pkl',
        ruta_relativa: 'app/modelos_bayesianos_sinteticos/tuberculosis_pulmonar/modelo_tuberculosis_pulmonar_sintetico_v1.pkl',
        sha256: 'c'.repeat(64),
        tamano_bytes: 10240,
        fecha_modificacion_iso: '2026-11-22T00:00:00Z',
      },
      nodos: [],
      aristas: [],
      variables_evidencia: ['grupo_edad'],
      advertencias: [],
      limitaciones: ['Entrenado exclusivamente con datos sintéticos.'],
      metricas_sinteticas_detalle: {
        test: { roc_auc: 0.91, pr_auc: 0.72, brier_score: 0.08, log_loss: 0.25, accuracy: 0.89, sensibilidad: 0.82, especificidad: 0.91, precision: 0.65, f1: 0.72, n_registros: 4000, positivos: 640 },
        umbral_experimental: 0.45,
      },
      nota_probabilistica: 'Dependencias probabilísticas sobre cohorte sintética.',
    };
    httpMock
      .expectOne(`${BASE_API}/catalogo/sintetico_experimental/tuberculosis_pulmonar_sint`)
      .flush(detSint);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Entrenado con datos sintéticos. Las métricas no representan rendimiento clínico real.');
    expect(el.textContent).toContain('SINTETICO');
    expect(el.textContent).toContain('20000');

    httpMock.verify();
  });
});
