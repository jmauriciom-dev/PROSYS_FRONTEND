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
  DetalleCatalogoModeloAdmin,
  DetalleEstructuraModeloAdmin,
  RespuestaSimulacionCatalogoAdmin,
  ResumenCatalogoModeloAdmin,
  TipoModeloCatalogoAdmin,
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

  it('04. sidebar oculta el enlace Modelos probabilísticos para especialista y muestra Epidemiología', () => {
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
    expect(html).toContain('Análisis epidemiológico');
    const enlaceEpi = (fixture.nativeElement as HTMLElement).querySelector(
      'a[href="/epidemiologia"]',
    );
    expect(enlaceEpi).not.toBeNull();
  });

  function crearCatalogoMock(): ResumenCatalogoModeloAdmin[] {
    const baseClinico = crearResumenesMock();
    const itemsClinicos: ResumenCatalogoModeloAdmin[] = baseClinico.map((r) => ({
      tipo_categoria: 'clinico',
      etiqueta_categoria: 'Clínico',
      clave: r.clave,
      nombre: r.nombre,
      nombre_modelo: r.nombre_modelo,
      version: r.version,
      estado: r.estado,
      objetivo: r.objetivo,
      nodos: r.nodos,
      aristas: r.aristas,
      roc_auc: r.roc_auc,
      pr_auc: null,
      umbral: r.umbral,
      validado: r.validado,
      tiene_pkl: true,
      permite_cpd: true,
      permite_simulacion: true,
      solo_administrador: true,
      sha256_pkl: 'a'.repeat(64),
      advertencias: r.advertencias,
    }));

    return [
      ...itemsClinicos,
      {
        tipo_categoria: 'epidemiologico',
        etiqueta_categoria: 'Epidemiológico',
        clave: 'cancer_pulmon',
        nombre: 'Cáncer de pulmón',
        nombre_modelo: 'modelo_epi_cancer_pulmon_v1',
        version: '1.0.0',
        estado: 'VALIDO_EPIDEMIOLOGICO_PENDIENTE_UMBRAL',
        objetivo: 'dx_cancer_pulmon',
        nodos: 4,
        aristas: 4,
        roc_auc: 0.8588,
        pr_auc: 0.0156,
        umbral: null,
        validado: true,
        tiene_pkl: true,
        permite_cpd: true,
        permite_simulacion: true,
        solo_administrador: true,
        sha256_pkl: '4'.repeat(64),
        advertencias: [],
      },
      {
        tipo_categoria: 'experimental',
        etiqueta_categoria: 'Experimental',
        clave: 'fibrosis_pulmonar',
        nombre: 'Fibrosis pulmonar',
        nombre_modelo: 'modelo_exp_fibrosis_pulmonar_v1',
        version: '1.0.0',
        estado: 'VALIDO_EPIDEMIOLOGICO_BAJA_SEPARABILIDAD',
        objetivo: 'dx_fibrosis_pulmonar',
        nodos: 4,
        aristas: 4,
        roc_auc: 0.72,
        pr_auc: 0.008,
        umbral: 0.005,
        validado: true,
        tiene_pkl: true,
        permite_cpd: true,
        permite_simulacion: true,
        solo_administrador: true,
        sha256_pkl: '5'.repeat(64),
        advertencias: ['Uso únicamente exploratorio administrativo.'],
      },
      {
        tipo_categoria: 'bloqueado',
        etiqueta_categoria: 'Bloqueado',
        clave: 'embolia_pulmonar',
        nombre: 'Embolia pulmonar',
        nombre_modelo: 'modelo_exp_embolia_pulmonar_v1',
        version: '1.0.0',
        estado: 'EXPERIMENTAL_NO_APROBADO_BLOQUEADO',
        objetivo: 'dx_embolia_pulmonar',
        nodos: 4,
        aristas: 3,
        roc_auc: 0.65,
        pr_auc: 0.0011,
        umbral: null,
        validado: true,
        tiene_pkl: true,
        permite_cpd: true,
        permite_simulacion: false,
        solo_administrador: true,
        sha256_pkl: '6'.repeat(64),
        advertencias: ['Modelo bloqueado metodológicamente.'],
      },
      {
        tipo_categoria: 'conceptual',
        etiqueta_categoria: 'Conceptual',
        clave: 'paro_respiratorio',
        nombre: 'Paro respiratorio',
        nombre_modelo: 'diseno_conceptual_paro_respiratorio_v0',
        version: '0.1.0-conceptual',
        estado: 'BLOQUEADO_SIN_DATOS_CLINICOS',
        objetivo: 'dx_paro_respiratorio',
        nodos: 5,
        aristas: 4,
        roc_auc: null,
        pr_auc: null,
        umbral: null,
        validado: false,
        tiene_pkl: false,
        permite_cpd: false,
        permite_simulacion: false,
        solo_administrador: true,
        sha256_pkl: null,
        advertencias: ['Diseño conceptual sin PKL.'],
      },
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
        estado: 'BLOQUEADO_SIN_DATOS_CLINICOS',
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
    const objetivo = esBloqueado ? 'dx_embolia_pulmonar' : 'dx_cancer_pulmon';
    return {
      tipo_categoria: tipo,
      clave,
      nombre_legible: esBloqueado ? 'Embolia pulmonar' : 'Cáncer de pulmón',
      nombre_modelo: `modelo_${tipo}_${clave}_v1`,
      version: '1.0.0',
      estado: esBloqueado
        ? 'EXPERIMENTAL_NO_APROBADO_BLOQUEADO'
        : 'VALIDO_EPIDEMIOLOGICO_PENDIENTE_UMBRAL',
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
        sha256: 'e'.repeat(64),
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
      advertencias: esBloqueado ? ['Modelo bloqueado por baja capacidad predictiva.'] : [],
      limitaciones: ['Modelo basado en prestaciones SUSALUD.'],
      detalle_clinico: null,
      metricas_epidemiologicas: {
        roc_auc: esBloqueado ? 0.65 : 0.8588,
        pr_auc: esBloqueado ? 0.0011 : 0.0156,
        brier_score: 0.0029,
        log_loss: 0.019,
        ece: 0.0002,
        prevalencia_base: 0.0029,
        ratio_pr_sobre_prevalencia: 5.38,
        n_pacientes_test: 145677,
        positivos_test: 422,
        umbral_operativo: null,
        estado_umbral: esBloqueado ? 'BLOQUEADO' : 'PENDIENTE_REVISION',
      },
      nota_probabilistica: 'Dependencias estadísticas en población SUSALUD.',
    };
  }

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

      httpMock.expectOne(`${BASE_API}/catalogo`).flush(crearCatalogoMock());
      httpMock.expectOne(`${BASE_API}/validacion`).flush(crearValidacionMock());
      httpMock
        .expectOne(`${BASE_API}/catalogo/clinico/neumonia`)
        .flush(crearDetalleCatalogoMock('clinico', 'neumonia'));

      fixture.detectChanges();
      return fixture;
    }

    it('05. selector renderiza todo el catálogo y muestra filtros por categoría', () => {
      const fixture = responderCargaInicial();
      const tarjetas = (fixture.nativeElement as HTMLElement).querySelectorAll('.modelo-card');
      expect(tarjetas.length).toBe(8);
      const texto = (fixture.nativeElement as HTMLElement).textContent ?? '';
      expect(texto).toContain('Neumonía');
      expect(texto).toContain('Insuficiencia respiratoria');
      expect(texto).toContain('EPOC');
      expect(texto).toContain('Asma');
      expect(texto).toContain('Cáncer de pulmón');
      expect(texto).toContain('Embolia pulmonar');
      expect(texto).toContain('Paro respiratorio');
    });

    it('06. cambiar de modelo solicita detalle del catálogo y actualiza la vista', () => {
      const fixture = responderCargaInicial();
      const botones = (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLButtonElement>(
        '.modelo-card',
      );
      const botonEpoc = Array.from(botones).find((b) => b.textContent?.includes('EPOC'));
      expect(botonEpoc).toBeDefined();
      botonEpoc!.click();
      fixture.detectChanges();

      httpMock
        .expectOne(`${BASE_API}/catalogo/clinico/epoc`)
        .flush(crearDetalleCatalogoMock('clinico', 'epoc'));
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

      httpMock
        .expectOne(`${BASE_API}/catalogo/clinico/neumonia/cpds/dx_neumonia`)
        .flush(crearCpdMock());
      fixture.detectChanges();

      const tablaTexto = (fixture.nativeElement as HTMLElement).textContent ?? '';
      expect(tablaTexto).toContain('dx_neumonia=0');
      expect(tablaTexto).toContain('dx_neumonia=1');
      expect(tablaTexto).toContain('0.7000');
    });

    it('09. simulador clínico genera controles dinámicos desde estados reales excluyendo variable objetivo', () => {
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

    it('10. ejecutar simulación clínica llama al backend, muestra resultados y actualiza estado en el grafo', () => {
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
        .expectOne(`${BASE_API}/validacion`)
        .flush(null, { status: 503, statusText: 'Service Unavailable' });
      httpMock
        .expectOne(`${BASE_API}/catalogo`)
        .flush(
          { detail: 'Servicio temporalmente no disponible' },
          { status: 503, statusText: 'Service Unavailable' },
        );

      fixture.detectChanges();
      const alerta = (fixture.nativeElement as HTMLElement).querySelector('.caja-error');
      expect(alerta).not.toBeNull();
      expect(alerta?.textContent).toContain('Servicio temporalmente no disponible');
    });

    it('13. filtrar por categoría muestra únicamente los modelos correspondientes y carga su detalle', () => {
      const fixture = responderCargaInicial();
      const btnEpi = (fixture.nativeElement as HTMLElement).querySelector(
        '[data-filtro="epidemiologico"]',
      ) as HTMLButtonElement;
      expect(btnEpi).not.toBeNull();
      btnEpi.click();
      fixture.detectChanges();

      httpMock
        .expectOne(`${BASE_API}/catalogo/epidemiologico/cancer_pulmon`)
        .flush(crearDetalleCatalogoMock('epidemiologico', 'cancer_pulmon'));
      fixture.detectChanges();

      const tarjetas = (fixture.nativeElement as HTMLElement).querySelectorAll('.modelo-card');
      expect(tarjetas.length).toBe(1);
      expect(tarjetas[0].textContent).toContain('Cáncer de pulmón');

      fixture.componentInstance.cambiarTab('simulador');
      fixture.detectChanges();
      fixture.componentInstance.ejecutarSimulacion({ grupo_edad: '60-74', sexo: 'M' });

      const reqSim = httpMock.expectOne(`${BASE_API}/catalogo/epidemiologico/cancer_pulmon/simular`);
      expect(reqSim.request.method).toBe('POST');
      const respCat: RespuestaSimulacionCatalogoAdmin = {
        tipo_categoria: 'epidemiologico',
        modelo_id: 'cancer_pulmon',
        nombre_legible: 'Cáncer de pulmón',
        nombre_modelo: 'modelo_epidemiologico_cancer_pulmon_v1',
        objetivo: 'dx_cancer_pulmon',
        probabilidad_presencia: 0.0091,
        probabilidad_ausencia: 0.9909,
        probabilidad_porcentaje: 0.91,
        prevalencia_referencia: 0.0029,
        ratio_sobre_prevalencia: 3.14,
        evidencias_utilizadas: { grupo_edad: '60-74', sexo: 'M' },
        evidencias_descartadas: {},
        avisos_simulacion: ['Simulación experimental en memoria', 'No constituye diagnóstico'],
        duracion_ms: 8.2,
      };
      reqSim.flush(respCat);
      fixture.detectChanges();

      const texto = (fixture.nativeElement as HTMLElement).textContent ?? '';
      expect(texto).toContain('0.910%');
      expect(texto).toContain('3.14x');
      expect(texto).not.toContain('Señal probabilística positiva');
    });

    it('14. modelo bloqueado (embolia_pulmonar) inspecciona PKL/CPD pero oculta simulador', () => {
      const fixture = responderCargaInicial();
      const btnBloq = (fixture.nativeElement as HTMLElement).querySelector(
        '[data-filtro="bloqueado"]',
      ) as HTMLButtonElement;
      btnBloq.click();
      fixture.detectChanges();

      httpMock
        .expectOne(`${BASE_API}/catalogo/bloqueado/embolia_pulmonar`)
        .flush(crearDetalleCatalogoMock('bloqueado', 'embolia_pulmonar'));
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      expect(el.textContent).toContain('Modelo bloqueado metodológicamente');
      const tabs = Array.from(el.querySelectorAll('.tab-btn')).map((b) => b.textContent?.trim());
      expect(tabs).toContain('Estructura y grafo');
      expect(tabs).toContain('Tablas CPD');
      expect(tabs).toContain('Ficha técnica');
      expect(tabs.some((t) => t?.includes('Simulador'))).toBe(false);
    });

    it('15. modelo conceptual (paro_respiratorio) oculta CPD y simulador y muestra 2 pacientes reales y variables requeridas', () => {
      const fixture = responderCargaInicial();
      const btnConc = (fixture.nativeElement as HTMLElement).querySelector(
        '[data-filtro="conceptual"]',
      ) as HTMLButtonElement;
      btnConc.click();
      fixture.detectChanges();

      httpMock
        .expectOne(`${BASE_API}/catalogo/conceptual/paro_respiratorio`)
        .flush(crearDetalleCatalogoMock('conceptual', 'paro_respiratorio'));
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      expect(el.querySelector('.panel-conceptual')).not.toBeNull();
      expect(el.querySelectorAll('.tab-btn').length).toBe(0);

      const texto = el.textContent ?? '';
      expect(texto).toContain('2 pacientes reales');
      expect(texto).toContain('Sin archivo PKL');
      expect(texto).toContain('Sin tablas CPD');
      expect(texto).toContain('Sin simulador');
      expect(texto).toContain('spo2_cat');
      expect(texto).toContain('rr_cat');
      expect(texto).toContain('fc_cat');
      expect(texto).toContain('nivel_conciencia_cat');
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
