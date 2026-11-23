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
import { PROTECTED_ROUTES } from '../../layout/protected.routes';
import { AdminModelos } from './admin-modelos';
import { GrafoBayesianoComponent } from './components/grafo-bayesiano/grafo-bayesiano';
import {
  calcularDimensionesNodo,
  calcularPosicionesAgrupado,
  calcularPosicionesJerarquico,
  calcularPosicionesRadial,
  formatearEtiquetaNodo,
} from './components/grafo-bayesiano/grafo-layouts';

@Component({ standalone: true, template: '<p>Dummy</p>' })
class DummyRoute {}

const BASE_API = `${API_CONFIG.baseUrl}/admin/modelos-probabilisticos`;

function crearResumenesClinicosMock(): ResumenModeloAdmin[] {
  return [
    {
      clave: 'neumonia',
      nombre: 'Neumonía',
      nombre_modelo: 'modelo_neumonia_bayesiano_v1',
      version: '1.0.0',
      estado: 'CANDIDATO',
      objetivo: 'dx_neumonia',
      nodos: 8,
      aristas: 7,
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
      nodos: 8,
      aristas: 7,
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
      nodos: 7,
      aristas: 6,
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
      nodos: 6,
      aristas: 5,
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
    modelos: crearResumenesClinicosMock().map((m) => ({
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

function crearDetalleClinicoMock(clave: 'neumonia' | 'epoc'): DetalleEstructuraModeloAdmin {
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
    numero_nodos: 5,
    numero_aristas: 4,
    numero_cpds: 5,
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
        hijos: ['grupo_edad', 'spo2_cat', 'rr_cat', 'ant_neumonia'],
        dimensiones_cpd: 1,
      },
      {
        id: 'grupo_edad',
        nombre_tecnico: 'grupo_edad',
        nombre_legible: 'Grupo de edad',
        categoria: 'demografica',
        etiqueta_categoria: 'Demográfica',
        es_objetivo: false,
        estados: ['18-44', '45-64', '65+'],
        cardinalidad: 3,
        padres: [obj],
        hijos: [],
        dimensiones_cpd: 2,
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
        id: 'rr_cat',
        nombre_tecnico: 'rr_cat',
        nombre_legible: 'Frecuencia respiratoria',
        categoria: 'signo_vital',
        etiqueta_categoria: 'Signo vital',
        es_objetivo: false,
        estados: ['<=20', '21-24', '>=25', 'DESCONOCIDO'],
        cardinalidad: 4,
        padres: [obj],
        hijos: [],
        dimensiones_cpd: 2,
      },
      {
        id: 'ant_neumonia',
        nombre_tecnico: 'ant_neumonia',
        nombre_legible: 'Antecedente de neumonía',
        categoria: 'antecedente',
        etiqueta_categoria: 'Antecedente',
        es_objetivo: false,
        estados: ['NO', 'SI'],
        cardinalidad: 2,
        padres: [obj],
        hijos: [],
        dimensiones_cpd: 2,
      },
    ],
    aristas: [
      { id: `${obj}__grupo_edad`, origen: obj, destino: 'grupo_edad', origen_legible: objLegible, destino_legible: 'Grupo de edad' },
      { id: `${obj}__spo2_cat`, origen: obj, destino: 'spo2_cat', origen_legible: objLegible, destino_legible: 'Saturación de oxígeno' },
      { id: `${obj}__rr_cat`, origen: obj, destino: 'rr_cat', origen_legible: objLegible, destino_legible: 'Frecuencia respiratoria' },
      { id: `${obj}__ant_neumonia`, origen: obj, destino: 'ant_neumonia', origen_legible: objLegible, destino_legible: 'Antecedente de neumonía' },
    ],
    variables_evidencia: ['grupo_edad', 'spo2_cat', 'rr_cat', 'ant_neumonia'],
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
      { etiqueta: 'dx_neumonia=0', condicion: { dx_neumonia: '0' }, probabilidades: [0.02, 0.05, 0.13, 0.7, 0.1] },
      { etiqueta: 'dx_neumonia=1', condicion: { dx_neumonia: '1' }, probabilidades: [0.15, 0.25, 0.35, 0.2, 0.05] },
    ],
  };
}

/** Catálogo real actual de 16 modelos: 4 clínicos + 12 sintéticos en mejora. */
function crearCatalogoReal16Mock(): ResumenCatalogoModeloAdmin[] {
  const sint = (
    clave: string,
    nombre: string,
    nodos = 13,
    aristas = 23,
    roc = 0.91,
    pr = 0.72,
  ): ResumenCatalogoModeloAdmin => ({
    tipo_categoria: 'sintetico_experimental',
    etiqueta_categoria: 'EXPERIMENTAL EN MEJORA',
    clave,
    nombre: `${nombre} (Sintético)`,
    nombre_modelo: `modelo_${clave}_sintetico_v1`,
    version: '1.0.0',
    estado: 'EXPERIMENTAL_EN_MEJORA',
    origen_datos: 'SINTETICO',
    uso_clinico_validado: false,
    validacion_clinica: false,
    metricas_sinteticas: true,
    version_generador: '1.0.0',
    cantidad_registros_sinteticos: 20000,
    banner_sintetico: 'Entrenado con datos sintéticos. Las métricas no representan rendimiento clínico real.',
    objetivo: `dx_${clave}`,
    nodos,
    aristas,
    roc_auc: roc,
    pr_auc: pr,
    umbral: 0.45,
    validado: true,
    tiene_pkl: true,
    permite_cpd: true,
    permite_simulacion: true,
    solo_administrador: true,
    sha256_pkl: 'c'.repeat(64),
    advertencias: [],
  });

  const clinicos: ResumenCatalogoModeloAdmin[] = crearResumenesClinicosMock().map((r) => ({
    tipo_categoria: 'clinico',
    etiqueta_categoria: 'clinico',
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
    validado: true,
    tiene_pkl: true,
    permite_cpd: true,
    permite_simulacion: true,
    solo_administrador: true,
    sha256_pkl: 'a'.repeat(64),
    advertencias: [],
  }));

  const sinteticos: ResumenCatalogoModeloAdmin[] = [
    sint('bronquitis_aguda', 'Bronquitis aguda', 13, 23),
    sint('laringitis_aguda', 'Laringitis aguda', 10, 17),
    sint('covid_19', 'COVID-19', 13, 23),
    sint('cancer_pulmon', 'Cáncer de pulmón', 13, 23),
    sint('fibrosis_pulmonar', 'Fibrosis pulmonar', 12, 21),
    sint('influenza', 'Influenza', 13, 23),
    sint('bronquiectasias', 'Bronquiectasias', 11, 19),
    sint('tuberculosis_pulmonar', 'Tuberculosis pulmonar', 12, 21),
    sint('derrame_pleural', 'Derrame pleural', 12, 15),
    sint('embolia_pulmonar', 'Embolia pulmonar', 15, 27),
    sint('sdra', 'SDRA', 13, 23),
    sint('paro_respiratorio', 'Paro respiratorio', 11, 19),
  ];

  return [...clinicos, ...sinteticos];
}

function crearDetalleCatalogoMock(
  tipo: TipoModeloCatalogoAdmin,
  clave: string,
): DetalleCatalogoModeloAdmin {
  if (tipo === 'clinico') {
    const det = crearDetalleClinicoMock(clave === 'epoc' ? 'epoc' : 'neumonia');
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

  const nombre =
    clave === 'embolia_pulmonar'
      ? 'Embolia pulmonar (Sintético)'
      : clave === 'sdra'
        ? 'SDRA (Sintético)'
        : clave === 'bronquitis_aguda'
          ? 'Bronquitis aguda (Sintético)'
          : 'Tuberculosis pulmonar (Sintético)';
  const obj = `dx_${clave}`;

  return {
    tipo_categoria: 'sintetico_experimental',
    clave,
    nombre_legible: nombre,
    nombre_modelo: `modelo_${clave}_sintetico_v1`,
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
    estructura: 'TAN (Tree-Augmented Naive Bayes)',
    estimador: 'BayesianEstimator',
    semilla_utilizada: 42,
    fecha_entrenamiento: '2026-11-22T00:00:00Z',
    objetivo: obj,
    objetivo_legible: `${nombre.replace(' (Sintético)', '')} (objetivo)`,
    tiene_pkl: true,
    permite_cpd: true,
    permite_simulacion: true,
    validado: true,
    numero_nodos: 8,
    numero_aristas: 13,
    numero_cpds: 8,
    archivo_pkl: {
      nombre_archivo: `modelo_${clave}_sintetico_v1.pkl`,
      ruta_relativa: `app/modelos_bayesianos_sinteticos/${clave}/modelo_${clave}_sintetico_v1.pkl`,
      sha256: 'c'.repeat(64),
      tamano_bytes: 18432,
      fecha_modificacion_iso: '2026-11-22T00:00:00Z',
    },
    nodos: [
      { id: obj, nombre_tecnico: obj, nombre_legible: `${nombre.replace(' (Sintético)', '')} (objetivo)`, categoria: 'objetivo', etiqueta_categoria: 'Objetivo', es_objetivo: true, estados: ['0', '1'], cardinalidad: 2, padres: [], hijos: ['grupo_edad', 'rr_cat', 'spo2_cat', 'fiebre_cat', 'tabaquismo_cat', 'dolor_cat', 'prueba_cat'], dimensiones_cpd: 1 },
      { id: 'grupo_edad', nombre_tecnico: 'grupo_edad', nombre_legible: 'Grupo de edad', categoria: 'demografica', etiqueta_categoria: 'Demográfica', es_objetivo: false, estados: ['18-44', '45-64', '65+'], cardinalidad: 3, padres: [obj], hijos: ['rr_cat', 'tabaquismo_cat'], dimensiones_cpd: 2 },
      { id: 'rr_cat', nombre_tecnico: 'rr_cat', nombre_legible: 'Frecuencia respiratoria', categoria: 'signo_vital', etiqueta_categoria: 'Signo vital', es_objetivo: false, estados: ['<=20', '21-24', '>=25'], cardinalidad: 3, padres: [obj, 'grupo_edad'], hijos: ['spo2_cat'], dimensiones_cpd: 3 },
      { id: 'spo2_cat', nombre_tecnico: 'spo2_cat', nombre_legible: 'Saturación de oxígeno', categoria: 'signo_vital', etiqueta_categoria: 'Signo vital', es_objetivo: false, estados: ['<=91', '92-95', '>=96'], cardinalidad: 3, padres: [obj, 'rr_cat'], hijos: [], dimensiones_cpd: 3 },
      { id: 'fiebre_cat', nombre_tecnico: 'fiebre_cat', nombre_legible: 'Fiebre', categoria: 'sintoma', etiqueta_categoria: 'Síntoma', es_objetivo: false, estados: ['NO', 'SI'], cardinalidad: 2, padres: [obj, 'tabaquismo_cat'], hijos: ['dolor_cat'], dimensiones_cpd: 3 },
      { id: 'tabaquismo_cat', nombre_tecnico: 'tabaquismo_cat', nombre_legible: 'Antecedente de neumonía', categoria: 'antecedente', etiqueta_categoria: 'Antecedente', es_objetivo: false, estados: ['NO', 'SI'], cardinalidad: 2, padres: [obj, 'grupo_edad'], hijos: ['fiebre_cat'], dimensiones_cpd: 3 },
      { id: 'dolor_cat', nombre_tecnico: 'dolor_cat', nombre_legible: 'Dolor torácico', categoria: 'sintoma', etiqueta_categoria: 'Síntoma', es_objetivo: false, estados: ['NO', 'SI'], cardinalidad: 2, padres: [obj, 'fiebre_cat'], hijos: [], dimensiones_cpd: 3 },
      { id: 'prueba_cat', nombre_tecnico: 'prueba_cat', nombre_legible: 'Radiografía de tórax', categoria: 'otra', etiqueta_categoria: 'Otra', es_objetivo: false, estados: ['NORMAL', 'ANORMAL'], cardinalidad: 2, padres: [obj, 'spo2_cat'], hijos: [], dimensiones_cpd: 3 },
    ],
    aristas: [
      { id: `${obj}__grupo_edad`, origen: obj, destino: 'grupo_edad', origen_legible: nombre, destino_legible: 'Grupo de edad' },
      { id: `${obj}__rr_cat`, origen: obj, destino: 'rr_cat', origen_legible: nombre, destino_legible: 'Frecuencia respiratoria' },
      { id: `${obj}__spo2_cat`, origen: obj, destino: 'spo2_cat', origen_legible: nombre, destino_legible: 'Saturación de oxígeno' },
      { id: `${obj}__fiebre_cat`, origen: obj, destino: 'fiebre_cat', origen_legible: nombre, destino_legible: 'Fiebre' },
      { id: `${obj}__tabaquismo_cat`, origen: obj, destino: 'tabaquismo_cat', origen_legible: nombre, destino_legible: 'Antecedente de neumonía' },
      { id: `${obj}__dolor_cat`, origen: obj, destino: 'dolor_cat', origen_legible: nombre, destino_legible: 'Dolor torácico' },
      { id: `${obj}__prueba_cat`, origen: obj, destino: 'prueba_cat', origen_legible: nombre, destino_legible: 'Radiografía de tórax' },
      { id: 'grupo_edad__rr_cat', origen: 'grupo_edad', destino: 'rr_cat', origen_legible: 'Grupo de edad', destino_legible: 'Frecuencia respiratoria' },
      { id: 'grupo_edad__tabaquismo_cat', origen: 'grupo_edad', destino: 'tabaquismo_cat', origen_legible: 'Grupo de edad', destino_legible: 'Antecedente de neumonía' },
      { id: 'rr_cat__spo2_cat', origen: 'rr_cat', destino: 'spo2_cat', origen_legible: 'Frecuencia respiratoria', destino_legible: 'Saturación de oxígeno' },
      { id: 'tabaquismo_cat__fiebre_cat', origen: 'tabaquismo_cat', destino: 'fiebre_cat', origen_legible: 'Antecedente de neumonía', destino_legible: 'Fiebre' },
      { id: 'fiebre_cat__dolor_cat', origen: 'fiebre_cat', destino: 'dolor_cat', origen_legible: 'Fiebre', destino_legible: 'Dolor torácico' },
      { id: 'spo2_cat__prueba_cat', origen: 'spo2_cat', destino: 'prueba_cat', origen_legible: 'Saturación de oxígeno', destino_legible: 'Radiografía de tórax' },
    ],
    variables_evidencia: ['grupo_edad', 'rr_cat', 'spo2_cat', 'fiebre_cat', 'tabaquismo_cat', 'dolor_cat', 'prueba_cat'],
    advertencias: [],
    limitaciones: ['Entrenado exclusivamente con datos sintéticos.'],
    metricas_sinteticas_detalle: {
      test: {
        roc_auc: 0.9123,
        pr_auc: 0.72456,
        brier_score: 0.0812,
        log_loss: 0.251,
        accuracy: 0.89,
        sensibilidad: 0.82,
        especificidad: 0.91,
        precision: 0.65,
        f1: 0.72,
        n_registros: 4000,
        positivos: 640,
      },
      umbral_experimental: 0.45,
    },
    nota_probabilistica: 'Dependencias probabilísticas sobre cohorte sintética.',
  };
}

describe('Explorador de modelos probabilísticos rediseñado (admin)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    document.body.classList.remove('sidebar-scroll-locked');
    TestBed.resetTestingModule();
  });

  it('01. seguridad: adminGuard y sidebar restringen el módulo exclusivamente a administradores', async () => {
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
    TestBed.configureTestingModule({
      imports: [SidebarComponent],
      providers: [provideRouter([]), { provide: AuthService, useValue: authEsp }],
    });
    const fix = TestBed.createComponent(SidebarComponent);
    fix.detectChanges();
    expect((fix.nativeElement as HTMLElement).textContent).not.toContain('Modelos probabilísticos');

    // Verificar carga lazy en PROTECTED_ROUTES
    const rutaAdminModelos = PROTECTED_ROUTES[0]?.children?.find(
      (r) => r.path === 'admin/modelos-probabilisticos',
    );
    expect(rutaAdminModelos).toBeDefined();
    expect(typeof rutaAdminModelos?.loadComponent).toBe('function');
    expect(rutaAdminModelos?.component).toBeUndefined();
  });

  describe('Pantalla AdminModelos e integración HTTP (16 modelos: 4 clínicos + 12 sintéticos)', () => {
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

      httpMock.expectOne(`${BASE_API}/catalogo`).flush(crearCatalogoReal16Mock());
      fixture.detectChanges();

      httpMock
        .expectOne(`${BASE_API}/catalogo/clinico/neumonia`)
        .flush(crearDetalleCatalogoMock('clinico', 'neumonia'));
      fixture.detectChanges();
      return fixture;
    }

    it('02. los 16 modelos (4 clínicos y 12 sintéticos) están disponibles y los filtros vacíos NO se muestran', () => {
      const fixture = iniciarPantalla();
      const el = fixture.nativeElement as HTMLElement;

      expect(el.querySelectorAll('.modelo-card').length).toBe(16);
      expect(el.querySelector('[data-grupo="clinico"] summary')?.textContent).toContain('Clínicos');
      expect(el.querySelector('[data-grupo="clinico"] summary')?.textContent).toContain('4');
      expect(el.querySelector('[data-grupo="sintetico_experimental"] summary')?.textContent).toContain(
        'Sintéticos en mejora',
      );
      expect(el.querySelector('[data-grupo="sintetico_experimental"] summary')?.textContent).toContain('12');

      // Filtros vacíos (epidemiologico, experimental, bloqueado, conceptual) NO deben renderizarse
      const filtros = Array.from(el.querySelectorAll<HTMLButtonElement>('.filtro-btn')).map((b) =>
        b.getAttribute('data-filtro'),
      );
      expect(filtros).toEqual(['todos', 'clinico', 'sintetico_experimental']);
      expect(el.querySelector('[data-filtro="epidemiologico"]')).toBeNull();
      expect(el.querySelector('[data-filtro="experimental"]')).toBeNull();
      expect(el.querySelector('[data-filtro="bloqueado"]')).toBeNull();
      expect(el.querySelector('[data-filtro="conceptual"]')).toBeNull();

      // No repite "Estructura válida" en cada tarjeta del navegador
      const navTexto = el.querySelector('.navegador-panel')?.textContent ?? '';
      expect(navTexto).not.toContain('Estructura válida');
      expect(navTexto).not.toContain('aaaa');
    });

    it('03. selección de modelo actualiza la red, el nodo objetivo se diferencia y el nodo seleccionado resalta vecinos', async () => {
      const fixture = iniciarPantalla();
      fixture.componentInstance.cambiarTab('estructura');
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();

      const getCyActual = () => {
        const grafoDebug = fixture.debugElement.query(
          (d) => d.componentInstance instanceof GrafoBayesianoComponent,
        );
        const grafoComp = grafoDebug.componentInstance as GrafoBayesianoComponent;
        return (grafoComp as unknown as {
          cy: {
            nodes: () => { length: number; filter: (s: string) => { length: number; data: (k: string) => unknown; hasClass: (c: string) => boolean } };
            edges: () => { filter: (s: string) => { length: number } };
            getElementById: (id: string) => { hasClass: (c: string) => boolean; data: (k: string) => unknown };
          };
        }).cy;
      };

      // Nodo objetivo diferenciado con etiqueta RESULTADO y categoría objetivo
      const cyInicial = getCyActual();
      const nodoObj = cyInicial.getElementById('dx_neumonia');
      expect(nodoObj.data('categoria')).toBe('objetivo');
      expect(String(nodoObj.data('label'))).toContain('RESULTADO');
      expect(String(nodoObj.data('label'))).toContain('Neumonía');

      // Seleccionar un nodo abre inspector y resalta vecinos + arista entrante/saliente
      fixture.componentInstance.seleccionarNodo('spo2_cat');
      fixture.detectChanges();
      expect(cyInicial.getElementById('spo2_cat').hasClass('seleccionado')).toBe(true);
      expect(cyInicial.getElementById('dx_neumonia').hasClass('vecino')).toBe(true);
      expect(cyInicial.getElementById('grupo_edad').hasClass('atenuado')).toBe(true);
      expect(cyInicial.edges().filter('.arista-entrante').length).toBe(1);

      // Cambiar a otro modelo (Embolia pulmonar sintética) actualiza la red completa
      (fixture.nativeElement.querySelector('[data-clave="embolia_pulmonar"]') as HTMLButtonElement).click();
      fixture.detectChanges();
      httpMock
        .expectOne(`${BASE_API}/catalogo/sintetico_experimental/embolia_pulmonar`)
        .flush(crearDetalleCatalogoMock('sintetico_experimental', 'embolia_pulmonar'));
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();

      const cyNuevo = getCyActual();
      expect(cyNuevo.nodes().length).toBe(8);
      expect(cyNuevo.getElementById('dx_embolia_pulmonar').data('categoria')).toBe('objetivo');
      expect(String(cyNuevo.getElementById('dx_embolia_pulmonar').data('label'))).toContain('Embolia pulmonar');
    });

    it('04. inspector abre bajo demanda, cierra con botón/Escape y navega a Tablas CPD', async () => {
      const fixture = iniciarPantalla();
      fixture.componentInstance.cambiarTab('estructura');
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      expect(el.querySelector('.inspector-card')).toBeNull();

      // Abrir vía descripción textual accesible (alternativa textual)
      expect(el.querySelector('.accesible-panel')).toBeNull();
      (el.querySelector('.btn-toggle-lista') as HTMLButtonElement).click();
      fixture.detectChanges();
      expect(el.querySelector('.accesible-panel')).not.toBeNull();

      const btnSpo2 = Array.from(el.querySelectorAll<HTMLButtonElement>('.nodo-link')).find((b) =>
        b.textContent?.includes('spo2_cat'),
      );
      expect(btnSpo2).toBeDefined();
      btnSpo2!.click();
      fixture.detectChanges();

      const inspector = el.querySelector('.inspector-card')!;
      expect(inspector).not.toBeNull();
      expect(inspector.textContent).toContain('Saturación de oxígeno');
      expect(inspector.textContent).toContain('Estados posibles');

      // Cerrar con botón
      (el.querySelector('.btn-cerrar-inspector') as HTMLButtonElement).click();
      fixture.detectChanges();
      expect(el.querySelector('.inspector-card')).toBeNull();

      // Reabrir y navegar a Tabla CPD
      fixture.componentInstance.seleccionarNodo('spo2_cat');
      fixture.detectChanges();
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
      expect(cpdPanel.textContent).toContain('0.7000');
    });

    it('05. modo de enfoque y cambio de organización (layout) funcionan correctamente', async () => {
      const fixture = iniciarPantalla();
      fixture.componentInstance.cambiarTab('estructura');
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      const grafoComp = fixture.debugElement.query(
        (d) => d.componentInstance instanceof GrafoBayesianoComponent,
      ).componentInstance as GrafoBayesianoComponent;

      // Cambio de layout mediante menú Organizar
      const btnOrganizar = Array.from(el.querySelectorAll<HTMLButtonElement>('.hud-btn')).find((b) =>
        b.textContent?.includes('Organizar'),
      );
      expect(btnOrganizar).toBeDefined();
      btnOrganizar!.click();
      fixture.detectChanges();

      (el.querySelector('[data-layout="jerarquico"]') as HTMLButtonElement).click();
      fixture.detectChanges();
      expect(grafoComp.layoutActual()).toBe('jerarquico');

      // Ningún nodo queda fuera del contenedor
      expect(grafoComp.obtenerEstadoLimitesNodos().todosDentro).toBe(true);

      // Activar modo de enfoque
      (el.querySelector('.btn-enfoque-grafo') as HTMLButtonElement).click();
      fixture.detectChanges();
      expect(fixture.componentInstance.modoEnfoqueGrafo()).toBe(true);
      expect(el.querySelector('.explorador-header')).toBeNull();
      expect(el.querySelector('.columna-navegador')).toBeNull();
      expect(el.querySelector('.btn-salir-enfoque')).not.toBeNull();

      // Abrir inspector en enfoque, primer Escape cierra inspector, segundo Escape sale de enfoque
      fixture.componentInstance.seleccionarNodo('rr_cat');
      fixture.detectChanges();
      expect(el.querySelector('.inspector-card')).not.toBeNull();

      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
      fixture.detectChanges();
      expect(el.querySelector('.inspector-card')).toBeNull();
      expect(fixture.componentInstance.modoEnfoqueGrafo()).toBe(true);

      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
      fixture.detectChanges();
      expect(fixture.componentInstance.modoEnfoqueGrafo()).toBe(false);
      expect(el.querySelector('.explorador-header')).not.toBeNull();
    });

    it('06. modelos sintéticos muestran estado "Experimental en mejora", métricas íntegras y simulación no diagnóstica', async () => {
      const fixture = iniciarPantalla();
      (fixture.nativeElement.querySelector('[data-clave="sdra"]') as HTMLButtonElement).click();
      fixture.detectChanges();
      httpMock
        .expectOne(`${BASE_API}/catalogo/sintetico_experimental/sdra`)
        .flush(crearDetalleCatalogoMock('sintetico_experimental', 'sdra'));
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      expect(el.textContent).toContain('Experimental en mejora');
      expect(el.textContent).toContain('Entrenado con datos sintéticos. Las métricas no representan rendimiento clínico real.');
      // Métricas exactas sin alterar (ROC-AUC 0.9123, PR-AUC 0.72456)
      expect(el.querySelector('#panel-resumen')?.textContent).toContain('0.9123');
      expect(el.querySelector('#panel-resumen')?.textContent).toContain('0.72456');

      // Simulación administrativa (sin lenguaje diagnóstico)
      fixture.componentInstance.cambiarTab('simulador');
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();

      fixture.componentInstance.ejecutarSimulacion({ grupo_edad: '65+' });
      const respSim: RespuestaSimulacionCatalogoAdmin = {
        tipo_categoria: 'sintetico_experimental',
        modelo_id: 'sdra',
        nombre_legible: 'SDRA (Sintético)',
        nombre_modelo: 'modelo_sdra_sintetico_v1',
        objetivo: 'dx_sdra',
        probabilidad_presencia: 0.412,
        probabilidad_ausencia: 0.588,
        probabilidad_porcentaje: 41.2,
        prevalencia_referencia: 0.16,
        ratio_sobre_prevalencia: 2.58,
        evidencias_utilizadas: { grupo_edad: '65+' },
        evidencias_descartadas: {},
        avisos_simulacion: ['Modelo sintético experimental sin validez clínica'],
        duracion_ms: 6.4,
      };
      httpMock.expectOne(`${BASE_API}/catalogo/sintetico_experimental/sdra/simular`).flush(respSim);
      fixture.detectChanges();

      const simTxt = el.querySelector('#panel-simulador')?.textContent ?? '';
      expect(simTxt).toContain('Simulación administrativa');
      expect(simTxt).toContain('41.200%');
      expect(simTxt).toContain('Experimental en mejora (no clínico)');
      expect(simTxt).not.toContain('Señal probabilística positiva');

      // Información técnica conserva SHA completo, origen SINTETICO y 20,000 registros
      fixture.componentInstance.cambiarTab('ficha');
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();

      const fichaTxt = el.querySelector('#panel-ficha')?.textContent ?? '';
      expect(fichaTxt).toContain('c'.repeat(64));
      expect(fichaTxt).toContain('SINTETICO');
      expect(fichaTxt).toContain('0.9123');
      expect(fichaTxt).toContain('0.0812');
    });

    it('07. simulación clínica, información técnica y comprobación de modelos conservan contratos y métricas íntegras', async () => {
      const fixture = iniciarPantalla();
      const el = fixture.nativeElement as HTMLElement;

      // Métrica exacta de Neumonía en Resumen
      expect(el.querySelector('#panel-resumen')?.textContent).toContain('0.8620');

      // Simulación clínica
      fixture.componentInstance.cambiarTab('simulador');
      fixture.detectChanges();
      await fixture.whenStable();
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
      httpMock.expectOne(`${BASE_API}/neumonia/simular`).flush(respSim);
      fixture.detectChanges();
      expect(el.querySelector('#panel-simulador')?.textContent).toContain('68.00%');

      // Información técnica + Comprobar modelos
      fixture.componentInstance.cambiarTab('ficha');
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();
      const fichaTxt = el.querySelector('#panel-ficha')?.textContent ?? '';
      expect(fichaTxt).toContain('b'.repeat(64));
      expect(fichaTxt).toContain('0.8620');
      expect(fichaTxt).toContain('0.1400');

      (el.querySelector('.btn-revalidar') as HTMLButtonElement).click();
      fixture.detectChanges();
      httpMock.expectOne(`${BASE_API}/validacion`).flush(crearValidacionMock());
      fixture.detectChanges();
      expect(el.querySelector('.estado-validacion-banner')?.textContent).toContain(
        '4 modelos clínicos disponibles',
      );
    });
  });

  it('08. algoritmos de layout garantizan cero solapamientos y dimensiones adaptadas a nombres largos', () => {
    const detSint = crearDetalleCatalogoMock('sintetico_experimental', 'embolia_pulmonar');
    const modelo: DetalleEstructuraModeloAdmin = {
      clave: detSint.clave,
      nombre_legible: detSint.nombre_legible,
      nombre_modelo: detSint.nombre_modelo,
      enfermedad: detSint.clave,
      version: detSint.version,
      estado: detSint.estado,
      tipo_modelo: detSint.tipo_modelo,
      estructura: detSint.estructura,
      estimador: detSint.estimador ?? null,
      prior: null,
      equivalent_sample_size: null,
      semilla_utilizada: 42,
      proporcion_prueba: null,
      fecha_entrenamiento: null,
      objetivo: detSint.objetivo,
      objetivo_legible: detSint.objetivo_legible,
      numero_nodos: detSint.numero_nodos,
      numero_aristas: detSint.numero_aristas,
      numero_cpds: detSint.numero_cpds,
      validado: true,
      archivo_pkl: detSint.archivo_pkl!,
      metricas: {
        roc_auc: 0.91,
        brier_score: 0.08,
        log_loss: 0.25,
        accuracy: 0.89,
        sensibilidad_recall: 0.82,
        especificidad: 0.91,
        precision: 0.65,
        f1_score: 0.72,
        indice_youden: null,
        umbral_evaluacion: 0.45,
        umbral_experimental: 0.45,
        criterio_seleccion_umbral: 'test',
        casos_entrenamiento: 20000,
        casos_prueba: 4000,
        pacientes_entrenamiento: 20000,
        pacientes_prueba: 4000,
        positivos_entrenamiento: null,
        positivos_prueba: 640,
        matriz_confusion: null,
      },
      nodos: detSint.nodos,
      aristas: detSint.aristas,
      variables_evidencia: detSint.variables_evidencia,
      advertencias: [],
      limitaciones: [],
      nota_probabilistica: '',
    };

    const dims = new Map(
      modelo.nodos.map((n) => {
        const lbl = formatearEtiquetaNodo(n, null, new Set());
        return [n.id, calcularDimensionesNodo(n, lbl)] as const;
      }),
    );

    // Verificar que nombres largos no se truncan y reciben ancho suficiente
    expect(dims.get('rr_cat')!.width).toBeGreaterThanOrEqual(200);
    expect(dims.get('tabaquismo_cat')!.width).toBeGreaterThanOrEqual(200);

    for (const calc of [calcularPosicionesAgrupado, calcularPosicionesRadial, calcularPosicionesJerarquico]) {
      const pos = calc(modelo, dims);
      expect(pos.size).toBe(modelo.nodos.length);
      const ids = Array.from(pos.keys());
      for (let i = 0; i < ids.length; i++) {
        for (let j = i + 1; j < ids.length; j++) {
          const pA = pos.get(ids[i])!;
          const pB = pos.get(ids[j])!;
          const dA = dims.get(ids[i])!;
          const dB = dims.get(ids[j])!;
          const solapaX = Math.abs(pA.x - pB.x) < (dA.width + dB.width) / 2;
          const solapaY = Math.abs(pA.y - pB.y) < (dA.height + dB.height) / 2;
          expect(solapaX && solapaY).toBe(false);
        }
      }
    }
  });

  it('09. ResizeObserver reajusta Cytoscape, coalesce cambios y limpia recursos al destruir', () => {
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
    fixture.componentRef.setInput('detalle', crearDetalleClinicoMock('neumonia'));
    fixture.detectChanges();

    expect(observeSpy).toHaveBeenCalledTimes(1);

    const cyPrivado = (
      fixture.componentInstance as unknown as {
        cy: { destroy: () => void; resize: () => void; fit: () => void };
      }
    ).cy;
    const resizeSpy = vi.spyOn(cyPrivado, 'resize');
    const fitSpy = vi.spyOn(cyPrivado, 'fit');
    const destroySpy = vi.spyOn(cyPrivado, 'destroy');

    observedCallback!([{ contentRect: { width: 1100, height: 480 } } as ResizeObserverEntry], {} as ResizeObserver);
    observedCallback!([{ contentRect: { width: 1480, height: 480 } } as ResizeObserverEntry], {} as ResizeObserver);
    vi.advanceTimersByTime(32);
    expect(resizeSpy).toHaveBeenCalledTimes(1);
    expect(fitSpy).toHaveBeenCalledTimes(1);

    observedCallback!([{ contentRect: { width: 1480, height: 480 } } as ResizeObserverEntry], {} as ResizeObserver);
    vi.advanceTimersByTime(32);
    expect(resizeSpy).toHaveBeenCalledTimes(1);

    fixture.destroy();
    expect(disconnectSpy).toHaveBeenCalledTimes(1);
    expect(destroySpy).toHaveBeenCalledTimes(1);
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('10. integración con MainLayoutComponent reajusta Cytoscape al contraer/expandir sidebar y evita scroll horizontal', async () => {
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
    httpMock.expectOne(`${BASE_API}/catalogo`).flush(crearCatalogoReal16Mock());
    layoutFixture.detectChanges();
    httpMock
      .expectOne(`${BASE_API}/catalogo/clinico/neumonia`)
      .flush(crearDetalleCatalogoMock('clinico', 'neumonia'));
    layoutFixture.detectChanges();

    const adminComp = layoutFixture.debugElement.query(
      (d) => d.componentInstance instanceof AdminModelos,
    ).componentInstance as AdminModelos;
    adminComp.cambiarTab('estructura');
    layoutFixture.detectChanges();

    const grafoComp = layoutFixture.debugElement.query(
      (d) => d.componentInstance instanceof GrafoBayesianoComponent,
    ).componentInstance as GrafoBayesianoComponent;
    const cyInst = (grafoComp as unknown as { cy: { resize: () => void; fit: () => void } }).cy;
    const resizeSpy = vi.spyOn(cyInst, 'resize');
    const fitSpy = vi.spyOn(cyInst, 'fit');

    layoutFixture.componentInstance.collapseSidebar();
    layoutFixture.detectChanges();
    vi.advanceTimersByTime(32);
    expect(resizeSpy).toHaveBeenCalledTimes(1);
    expect(fitSpy).toHaveBeenCalledTimes(1);

    layoutFixture.componentInstance.expandSidebar();
    layoutFixture.detectChanges();
    vi.advanceTimersByTime(32);
    expect(resizeSpy).toHaveBeenCalledTimes(2);
    expect(fitSpy).toHaveBeenCalledTimes(2);

    // Verificar estilos responsive sin max-width restrictivo ni desbordamiento horizontal
    const meta = (AdminModelos as unknown as { ɵcmp?: { styles?: string[] } }).ɵcmp;
    const cssCompacto = (meta?.styles ?? []).join('\n').replace(/\s+/g, '');
    expect(cssCompacto).toContain('width:100%');
    expect(cssCompacto).toContain('max-width:none');
    expect(cssCompacto).toContain('min-width:0');

    httpMock.verify();
    vi.useRealTimers();
  });

  it('11. @defer en Estructura mantiene Cytoscape fuera del bundle inicial y controla placeholder/loading/complete/error', async () => {
    await TestBed.configureTestingModule({
      imports: [AdminModelos],
      providers: [provideHttpClient(), provideHttpClientTesting()],
      deferBlockBehavior: DeferBlockBehavior.Manual,
    }).compileComponents();

    const httpMock = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(AdminModelos);
    fixture.detectChanges();

    httpMock.expectOne(`${BASE_API}/catalogo`).flush(crearCatalogoReal16Mock());
    fixture.detectChanges();
    httpMock
      .expectOne(`${BASE_API}/catalogo/clinico/neumonia`)
      .flush(crearDetalleCatalogoMock('clinico', 'neumonia'));
    fixture.detectChanges();

    // En la pestaña inicial (Resumen) no existe el bloque diferido del grafo (Cytoscape diferido)
    expect((await fixture.getDeferBlocks()).length).toBe(0);

    fixture.componentInstance.cambiarTab('estructura');
    fixture.detectChanges();

    const deferBlocks = await fixture.getDeferBlocks();
    expect(deferBlocks.length).toBeGreaterThanOrEqual(1);
    const grafoDefer = deferBlocks[0];
    const el = fixture.nativeElement as HTMLElement;

    await grafoDefer.render(DeferBlockState.Placeholder);
    fixture.detectChanges();
    expect(el.querySelector('.defer-placeholder-grafo')).not.toBeNull();

    await grafoDefer.render(DeferBlockState.Loading);
    fixture.detectChanges();
    expect(el.querySelector('.defer-placeholder-grafo[role="status"]')).not.toBeNull();

    await grafoDefer.render(DeferBlockState.Complete);
    fixture.detectChanges();
    expect(el.querySelector('app-grafo-bayesiano')).not.toBeNull();

    await grafoDefer.render(DeferBlockState.Error);
    fixture.detectChanges();
    expect(el.querySelector('.grafo-caja .caja-error[role="alert"]')).not.toBeNull();

    httpMock.verify();
  });
});
