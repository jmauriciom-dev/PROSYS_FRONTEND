import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { routes } from '../../app.routes';
import { PROTECTED_ROUTES } from '../../layout/protected.routes';
import { API_CONFIG } from '../../core/config/api';
import {
  ModeloEpidemiologicoResumen,
  RespuestaInferenciaEpidemiologica,
} from '../../core/models/epidemiologia';
import { Epidemiologia } from './epidemiologia';

const BASE_EPI = `${API_CONFIG.baseUrl}/epidemiologia`;

function crearModelosEpiMock(): ModeloEpidemiologicoResumen[] {
  const baseMetrica = {
    roc_auc: 0.71,
    pr_auc: 0.05,
    brier_score: 0.03,
    log_loss: 0.14,
    ece: 0.001,
    prevalencia_base: 0.025,
    ratio_pr_sobre_prevalencia: 2.0,
    n_pacientes_test: 145677,
    positivos_test: 3600,
  };
  const estadosAceptados = {
    grupo_edad: ['0-11', '12-17', '18-29', '30-44', '45-59', '60-74', '75+', 'DESCONOCIDO'],
    sexo: ['F', 'M'],
    mes: ['09', '10', '11', '12'],
  };
  return [
    {
      modelo_id: 'bronquitis_aguda',
      nombre: 'Bronquitis aguda',
      nombre_modelo: 'modelo_epi_bronquitis_aguda_v1',
      tipo_modelo: 'EPIDEMIOLOGICO_EXPERIMENTAL',
      estado: 'VALIDO_EPIDEMIOLOGICO_MODERADO',
      objetivo: 'dx_bronquitis_aguda',
      regla_cie10: 'J20',
      fuente: 'SUSALUD TEDEF sep-dic 2025',
      uso_clinico: false,
      variables_entrada: ['grupo_edad', 'sexo', 'mes'],
      estados_aceptados: estadosAceptados,
      prevalencia_referencia: 0.0355,
      umbral_operativo: 0.04,
      estado_umbral: 'YOUDEN_EXPERIMENTAL',
      metricas: { ...baseMetrica, roc_auc: 0.6596, pr_auc: 0.0681 },
      sha256_pkl: '1'.repeat(64),
      limitaciones: ['Modelo poblacional basado solo en edad, sexo y mes.'],
      advertencia: 'No constituye diagnóstico clínico.',
    },
    {
      modelo_id: 'laringitis_aguda',
      nombre: 'Laringitis aguda',
      nombre_modelo: 'modelo_epi_laringitis_aguda_v1',
      tipo_modelo: 'EPIDEMIOLOGICO_EXPERIMENTAL',
      estado: 'VALIDO_EPIDEMIOLOGICO_MODERADO',
      objetivo: 'dx_laringitis_aguda',
      regla_cie10: 'J04.0',
      fuente: 'SUSALUD TEDEF sep-dic 2025',
      uso_clinico: false,
      variables_entrada: ['grupo_edad', 'sexo', 'mes'],
      estados_aceptados: estadosAceptados,
      prevalencia_referencia: 0.0252,
      umbral_operativo: 0.025,
      estado_umbral: 'YOUDEN_EXPERIMENTAL',
      metricas: { ...baseMetrica, roc_auc: 0.6463, pr_auc: 0.0439 },
      sha256_pkl: '2'.repeat(64),
      limitaciones: ['Modelo poblacional basado solo en edad, sexo y mes.'],
      advertencia: 'No constituye diagnóstico clínico.',
    },
    {
      modelo_id: 'covid_19',
      nombre: 'COVID-19',
      nombre_modelo: 'modelo_epi_covid_19_v1',
      tipo_modelo: 'EPIDEMIOLOGICO_EXPERIMENTAL',
      estado: 'VALIDO_EPIDEMIOLOGICO_MODERADO',
      objetivo: 'dx_covid_19',
      regla_cie10: 'U07.1',
      fuente: 'SUSALUD TEDEF sep-dic 2025',
      uso_clinico: false,
      variables_entrada: ['grupo_edad', 'sexo', 'mes'],
      estados_aceptados: estadosAceptados,
      prevalencia_referencia: 0.0147,
      umbral_operativo: 0.015,
      estado_umbral: 'YOUDEN_EXPERIMENTAL',
      metricas: { ...baseMetrica, roc_auc: 0.649, pr_auc: 0.0266 },
      sha256_pkl: '3'.repeat(64),
      limitaciones: ['Modelo poblacional basado solo en edad, sexo y mes.'],
      advertencia: 'No constituye diagnóstico clínico.',
    },
    {
      modelo_id: 'cancer_pulmon',
      nombre: 'Cáncer de pulmón',
      nombre_modelo: 'modelo_epi_cancer_pulmon_v1',
      tipo_modelo: 'EPIDEMIOLOGICO_EXPERIMENTAL',
      estado: 'VALIDO_EPIDEMIOLOGICO_PENDIENTE_UMBRAL',
      objetivo: 'dx_cancer_pulmon',
      regla_cie10: 'C34',
      fuente: 'SUSALUD TEDEF sep-dic 2025',
      uso_clinico: false,
      variables_entrada: ['grupo_edad', 'sexo', 'mes'],
      estados_aceptados: estadosAceptados,
      prevalencia_referencia: 0.0029,
      umbral_operativo: null,
      estado_umbral: 'PENDIENTE_REVISION',
      metricas: { ...baseMetrica, roc_auc: 0.8588, pr_auc: 0.0156 },
      sha256_pkl: '4'.repeat(64),
      limitaciones: ['Umbral operativo pendiente de revisión técnica.'],
      advertencia: 'No constituye diagnóstico clínico.',
    },
  ];
}

describe('Módulo independiente de Epidemiología SUSALUD (/epidemiologia)', () => {
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Epidemiologia],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    TestBed.resetTestingModule();
  });

  it('01. ruta /epidemiologia existe protegida solo por authGuard y separada de consulta', () => {
    const protectedAreaRoute = routes.find((r) => typeof r.loadChildren === 'function');
    const layoutRoute = PROTECTED_ROUTES.find((r) =>
      r.children?.some((c) => c.path === 'epidemiologia'),
    );
    const epiRoute = layoutRoute?.children?.find((c) => c.path === 'epidemiologia');
    expect(protectedAreaRoute?.canActivate?.length).toBeGreaterThan(0);
    expect(epiRoute).toBeDefined();
    expect(typeof epiRoute?.loadComponent).toBe('function');
    expect(epiRoute?.canActivate).toBeUndefined();
  });

  it('02. carga 4 tarjetas y formulario contiene únicamente grupo_edad, sexo y mes sin datos de paciente', () => {
    const fixture = TestBed.createComponent(Epidemiologia);
    fixture.detectChanges();

    httpMock.expectOne(`${BASE_EPI}/modelos`).flush(crearModelosEpiMock());
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('.epi-card').length).toBe(4);
    expect(el.querySelector('#epi-grupo-edad')).not.toBeNull();
    expect(el.querySelector('#epi-sexo')).not.toBeNull();
    expect(el.querySelector('#epi-mes')).not.toBeNull();
    expect(el.querySelectorAll('input').length).toBe(0);

    const texto = el.textContent ?? '';
    expect(texto).toContain('Bronquitis aguda');
    expect(texto).toContain('Laringitis aguda');
    expect(texto).toContain('COVID-19');
    expect(texto).toContain('Cáncer de pulmón');
    expect(texto).toContain('Estos modelos utilizan únicamente edad, sexo y mes de prestación.');
    expect(texto).toContain(
      'Los resultados representan asociaciones epidemiológicas del conjunto SUSALUD analizado.',
    );
    expect(texto).toContain('No constituyen diagnóstico ni reemplazan la evaluación profesional.');
  });

  it('03. calcular inferencia usa /epidemiologia/inferir, respeta PENDIENTE_REVISION en cancer_pulmon y evita lenguaje clínico', () => {
    const fixture = TestBed.createComponent(Epidemiologia);
    fixture.detectChanges();
    httpMock.expectOne(`${BASE_EPI}/modelos`).flush(crearModelosEpiMock());
    fixture.detectChanges();

    fixture.componentInstance.formulario.setValue({
      grupo_edad: '60-74',
      sexo: 'M',
      mes: '11',
    });
    fixture.componentInstance.calcularAsociacion();

    const req = httpMock.expectOne(`${BASE_EPI}/inferir`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ grupo_edad: '60-74', sexo: 'M', mes: '11' });

    const modelos = crearModelosEpiMock();
    const respuesta: RespuestaInferenciaEpidemiologica = {
      tipo_resultado: 'ASOCIACION_EPIDEMIOLOGICA_POBLACIONAL',
      fuente: 'SUSALUD TEDEF sep-dic 2025',
      advertencia_general: 'No constituye diagnóstico.',
      modelos: modelos.map((m) => ({
        modelo_id: m.modelo_id,
        nombre: m.nombre,
        tipo_modelo: m.tipo_modelo,
        probabilidad: m.modelo_id === 'cancer_pulmon' ? 0.0089 : 0.052,
        probabilidad_porcentaje: m.modelo_id === 'cancer_pulmon' ? 0.89 : 5.2,
        prevalencia_referencia: m.prevalencia_referencia,
        ratio_sobre_prevalencia: m.modelo_id === 'cancer_pulmon' ? 3.07 : 1.46,
        estado: m.estado,
        umbral_operativo: m.umbral_operativo,
        estado_umbral: m.estado_umbral,
        supera_umbral_experimental: m.modelo_id === 'cancer_pulmon' ? null : true,
        etiqueta_umbral:
          m.modelo_id === 'cancer_pulmon' ? null : 'Supera el umbral experimental',
        evidencias_utilizadas: { grupo_edad: '60-74', sexo: 'M', mes: '11' },
        evidencias_descartadas: [],
        metricas: m.metricas,
        limitaciones: m.limitaciones,
        advertencias: [m.advertencia],
      })),
    };

    req.flush(respuesta);
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    const cardCancer = root.querySelector('[data-modelo="cancer_pulmon"]') as HTMLElement;
    expect(cardCancer.textContent).toContain('PENDIENTE_REVISION');
    expect(cardCancer.textContent).not.toContain('Supera el umbral experimental');
    expect(cardCancer.textContent).not.toContain('Positivo');

    const cardBronquitis = root.querySelector('[data-modelo="bronquitis_aguda"]') as HTMLElement;
    expect(cardBronquitis.textContent).toContain('5.200%');
    expect(cardBronquitis.textContent).toContain('Supera el umbral experimental');

    const htmlLower = (root.textContent ?? '').toLowerCase();
    expect(htmlLower).not.toContain('diagnóstico confirmado');
    expect(htmlLower).not.toContain('enfermedad detectada');
    expect(htmlLower).not.toContain('condición principal detectada');
    expect(htmlLower).not.toContain('riesgo clínico');
  });
});
