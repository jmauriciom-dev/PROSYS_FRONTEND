import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';

import { API_CONFIG } from '../../core/config/api';
import type { ResultadoDiagnosticoGuardado } from '../../core/models/consulta';
import { ResultadoDiagnosticoService } from '../../core/services/resultado-diagnostico.service';
import { Diagnostico } from '../diagnostico/diagnostico';
import { DiagnosticoConclusion } from '../diagnostico-conclusion/diagnostico-conclusion';
import { Historial } from './historial';

function evaluacionMock(): ResultadoDiagnosticoGuardado {
  return {
    paciente: {
      id: 1,
      nombres: 'Carlos',
      apellidos: 'Quispe',
      dni: '87654321',
      fechaNacimiento: '1988-03-15',
      sexo: 'M',
      celular: '999888777',
      estado: 'recuperacion',
      ultimaConsulta: null,
      foto: null,
    },
    datosConsulta: {
      signosVitales: {
        sistolica: 120,
        diastolica: 80,
        glucosa: 95,
        temperatura: 37.2,
        saturacion: 89,
        frecuencia: 100,
        frecuenciaRespiratoria: 27,
      },
      antecedentes: {
        respiratorios: {
          neumonia: 'NO',
          insuficienciaRespiratoria: 'NO',
          epoc: 'SI',
          asma: 'NO',
        },
        alergias: [],
        cronicas: [],
        medicacion: [],
      },
      sintomas: {
        sintomas: [
          {
            id: 3,
            nombre: 'Disnea',
            categoria: 'Respiratorio',
            presente: true,
            intensidad: 'Severo',
            duracionDias: 2,
          },
          {
            id: 11,
            nombre: 'Fiebre',
            categoria: 'Sistemico',
            presente: true,
            intensidad: 'Moderado',
            duracionDias: 2,
          },
        ],
      },
      enfermedades: {
        enfermedades: [
          {
            id: 13,
            codigo: 'J44',
            nombre: 'EPOC',
            categoria: 'Cronica',
            seleccionada: true,
          },
        ],
      },
    },
    evidenciasEnviadas: {
      grupo_edad: '18-39',
      sexo_cat: 'M',
      spo2_cat: '<=91',
    },
    respuesta: {
      sistema: 'ProSys Respiratorio',
      version: '1.0.0',
      tipo_resultado: 'Probabilidades independientes multi-etiqueta',
      resultados: {},
      ranking_probabilistico: [
        {
          enfermedad: 'insuficiencia_respiratoria',
          probabilidad_porcentaje: 98.57,
          senal_probabilistica_positiva: true,
        },
      ],
      cantidad_modelos_evaluados: 4,
      advertencia: 'Uso académico',
    },
    fechaEvaluacion: '2026-11-21T20:30:00.000Z',
  };
}

describe('Historial y flujo Diagnóstico -> Conclusión', () => {
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    sessionStorage.clear();
    await TestBed.configureTestingModule({
      imports: [Historial, Diagnostico, DiagnosticoConclusion],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    sessionStorage.clear();
    httpMock.verify();
  });

  it('muestra estado cargando, vacío, error y datos en Historial', async () => {
    const fixture = TestBed.createComponent(Historial);
    const comp = fixture.componentInstance;
    fixture.detectChanges();

    expect(comp.cargando()).toBe(true);
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Cargando historial');

    const reqPac = httpMock.expectOne(`${API_CONFIG.baseUrl}/pacientes/`);
    reqPac.flush([]);

    const reqHistVacio = httpMock.expectOne((r) => r.url === `${API_CONFIG.baseUrl}/consultas`);
    reqHistVacio.flush({ total: 0, salto: 0, limite: 10, items: [] });
    fixture.detectChanges();

    expect(comp.cargando()).toBe(false);
    expect((fixture.nativeElement as HTMLElement).textContent).toContain(
      'Aún no hay consultas registradas',
    );

    // Simula error del backend
    comp.cargarHistorial();
    fixture.detectChanges();
    const reqErr = httpMock.expectOne((r) => r.url === `${API_CONFIG.baseUrl}/consultas`);
    reqErr.flush({ detail: 'Error temporal' }, { status: 500, statusText: 'Error' });
    fixture.detectChanges();
    expect(comp.error()).toBe('Error temporal');

    // Simula listado con resultados
    comp.cargarHistorial();
    fixture.detectChanges();
    const reqDatos = httpMock.expectOne((r) => r.url === `${API_CONFIG.baseUrl}/consultas`);
    reqDatos.flush({
      total: 1,
      salto: 0,
      limite: 10,
      items: [
        {
          id_consulta: 42,
          fecha_hora: '2026-11-21T20:30:00Z',
          id_paciente: 1,
          paciente_nombre: 'Carlos Quispe',
          paciente_dni: '87654321',
          diagnostico_principal: 'insuficiencia_respiratoria',
          condicion_principal_ranking: 'insuficiencia_respiratoria',
          probabilidad_principal: 98.57,
          prioridad: 'inmediata',
          concordancia: 'coincide',
        },
      ],
    });
    fixture.detectChanges();

    const html = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(html).toContain('Carlos Quispe');
    expect(html).toContain('98.57 %');
  });

  it('navega de Diagnóstico a Conclusión, envía ConsultaCompletaRequest y limpia tras HTTP 201', () => {
    const router = TestBed.inject(Router);
    const navSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    const resultadoService = TestBed.inject(ResultadoDiagnosticoService);
    resultadoService.guardar(evaluacionMock());

    const diagFixture = TestBed.createComponent(Diagnostico);
    diagFixture.componentInstance.continuarConclusion();
    expect(navSpy).toHaveBeenCalledWith(['/diagnostico/conclusion']);

    const conclFixture = TestBed.createComponent(DiagnosticoConclusion);
    const conclComp = conclFixture.componentInstance;
    conclComp.form.patchValue({
      diagnosticoPrincipal: 'insuficiencia_respiratoria',
      neumonia: true,
      epoc: true,
      concordancia: 'coincide',
      prioridad: 'inmediata',
      observaciones: 'Paciente con hipoxemia marcada y taquipnea.',
      recomendaciones: 'Oxigenoterapia inmediata y evaluación clínica.',
    });

    conclComp.guardarConclusion();

    const req = httpMock.expectOne(`${API_CONFIG.baseUrl}/consultas/completa`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body.id_paciente).toBe(1);
    expect(req.request.body.datos_consulta.signos_vitales.presion_sistolica).toBe(120);
    expect(req.request.body.conclusion_profesional.diagnosticos_secundarios).toEqual([
      'neumonia',
      'epoc',
    ]);

    req.flush(
      {
        id_consulta: 77,
        mensaje: 'Consulta guardada correctamente',
        fecha_hora: '2026-11-21T21:00:00Z',
        id_paciente: 1,
      },
      { status: 201, statusText: 'Created' },
    );

    expect(resultadoService.obtener()).toBeNull();
    expect(navSpy).toHaveBeenCalledWith(['/historial'], { queryParams: { nueva: 77 } });
  });

  it('conserva ResultadoDiagnosticoService si el guardado devuelve error HTTP', () => {
    const resultadoService = TestBed.inject(ResultadoDiagnosticoService);
    resultadoService.guardar(evaluacionMock());

    const conclFixture = TestBed.createComponent(DiagnosticoConclusion);
    const conclComp = conclFixture.componentInstance;
    conclComp.form.patchValue({
      diagnosticoPrincipal: 'insuficiencia_respiratoria',
      concordancia: 'coincide',
      prioridad: 'inmediata',
      observaciones: 'Observación clínica completa para prueba.',
      recomendaciones: 'Recomendación clínica completa para prueba.',
    });

    conclComp.guardarConclusion();

    const req = httpMock.expectOne(`${API_CONFIG.baseUrl}/consultas/completa`);
    req.flush({ detail: 'Error de base de datos' }, { status: 500, statusText: 'Error' });

    expect(conclComp.errorGuardado()).toBe('Error de base de datos');
    expect(resultadoService.obtener()).not.toBeNull();
  });
});
