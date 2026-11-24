import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { Diagnostico } from './diagnostico';
import { ResultadoDiagnosticoService } from '../../core/services/resultado-diagnostico.service';
import type { ResultadoDiagnosticoGuardado } from '../../core/models/consulta';
import type { ResultadoExperimentalConsulta } from '../../core/models/diagnostico';
import { ClusterService } from '../../core/services/cluster.service';
import type { SolicitudClusterPrevio } from '../../core/models/consulta';
import { of } from 'rxjs';

function crearEvaluacionMock(): ResultadoDiagnosticoGuardado {
  const mkExp = (
    id: string,
    nombre: string,
    comp: number,
    prob: number | null,
    nivel: ResultadoExperimentalConsulta['nivel_completitud'],
    interpretable: boolean,
  ): ResultadoExperimentalConsulta => ({
    modelo_id: id,
    nombre,
    probabilidad: prob !== null ? prob / 100 : null,
    probabilidad_porcentaje: prob,
    estado: 'EXPERIMENTAL_EN_MEJORA',
    evidencias_utilizadas: { grupo_edad: '60-74' },
    evidencias_faltantes: ['spo2_cat'],
    evidencias_descartadas: [],
    completitud_evidencias: comp,
    completitud_porcentaje: Math.round(comp * 100),
    nivel_completitud: nivel,
    resultado_interpretable: interpretable,
    advertencias:
      nivel === 'informacion_insuficiente'
        ? ['Información insuficiente para interpretar este modelo.']
        : [],
    explicacion_breve: 'Evaluación experimental complementaria.',
  });

  return {
    paciente: {
      id: 1,
      dni: '12345678',
      nombres: 'Mario',
      apellidos: 'Quispe',
      fechaNacimiento: '1965-04-12',
      sexo: 'M',
      celular: '999999999',
      estado: 'recuperacion',
      ultimaConsulta: null,
      foto: null,
    },
    datosConsulta: {
      signosVitales: {
        sistolica: 120,
        diastolica: 80,
        glucosa: 95,
        temperatura: 37.5,
        saturacion: 96,
        frecuencia: 82,
        frecuenciaRespiratoria: 18,
      },
      antecedentes: {
        respiratorios: {
          neumonia: 'NO',
          insuficienciaRespiratoria: 'NO',
          epoc: 'NO',
          asma: 'NO',
        },
        alergias: [],
        cronicas: [],
        medicacion: [],
      },
      sintomas: { sintomas: [] },
      enfermedades: { enfermedades: [] },
    },
    evidenciasEnviadas: { grupo_edad: '40-64', sexo_cat: 'M' },
    respuesta: {
      sistema: 'ProSys Respiratorio',
      version: '1.0.0',
      tipo_resultado: 'Probabilidades independientes multi-etiqueta',
      cantidad_modelos_evaluados: 4,
      advertencia: 'Apoyo experimental.',
      ranking_probabilistico: [
        { enfermedad: 'neumonia', probabilidad_porcentaje: 68.5, senal_probabilistica_positiva: true },
        { enfermedad: 'epoc', probabilidad_porcentaje: 24.1, senal_probabilistica_positiva: false },
        {
          enfermedad: 'insuficiencia_respiratoria',
          probabilidad_porcentaje: 18.0,
          senal_probabilistica_positiva: false,
        },
        { enfermedad: 'asma', probabilidad_porcentaje: 11.2, senal_probabilistica_positiva: false },
      ],
      resultados: {
        neumonia: {
          enfermedad: 'neumonia',
          nombre_modelo: 'modelo_neumonia_v1',
          version: '1.0.0',
          estado_modelo: 'CANDIDATO',
          objetivo: 'dx_neumonia',
          probabilidades: { ausencia: 0.315, presencia: 0.685 },
          probabilidad_porcentaje: 68.5,
          umbral_experimental: 0.5,
          senal_probabilistica_positiva: true,
          cantidad_evidencias_utilizadas: 2,
          evidencias_utilizadas: { grupo_edad: '40-64' },
          evidencias_descartadas: [],
          metricas_referencia: { roc_auc: 0.86, brier_score: 0.14, casos_prueba: 300, positivos_reales: 90 },
        },
      },
    },
    experimentalesEnMejora: [
      mkExp('bronquitis_aguda', 'Bronquitis aguda', 0.55, 62.0, 'incompleto', false),
      mkExp('tuberculosis_pulmonar', 'Tuberculosis pulmonar', 0.91, 84.3, 'interpretable', true),
      mkExp('sdra', 'SDRA', 0.25, null, 'informacion_insuficiente', false),
    ],
    cobertura: {
      clinicos_ejecutados: 4,
      experimentales_ejecutados: 12,
      total_modelos_ejecutados: 16,
    },
    advertenciaEspecialista:
      'Resultados experimentales en mejora. Deben ser interpretados por el profesional junto con las evidencias clínicas disponibles.',
    fechaEvaluacion: '2026-11-22T18:00:00Z',
  };
}

describe('Diagnostico (vista especialista separada)', () => {
  it('compara la consulta actual con el cluster sin enviar síntomas no evaluados', async () => {
    let solicitud: SolicitudClusterPrevio | undefined;
    await TestBed.configureTestingModule({
      imports: [Diagnostico],
      providers: [
        provideRouter([]),
        {
          provide: ClusterService,
          useValue: {
            previsualizar: (valor: SolicitudClusterPrevio) => {
              solicitud = valor;
              return of({
                id_paciente: valor.id_paciente,
                id_cluster: 3,
                tamano_cluster: 7,
                pacientes_con_diagnostico: 6,
                distancia_al_medoid: 0.21,
                confianza: 'normal',
                diagnosticos_frecuentes: [{ diagnostico: 'asma', pacientes: 4, porcentaje: 66.7 }],
              });
            },
          },
        },
      ],
    }).compileComponents();

    const resultadoService = TestBed.inject(ResultadoDiagnosticoService);
    const evaluacion = crearEvaluacionMock();
    evaluacion.datosConsulta.sintomas.sintomas.push({
      id: 99, nombre: 'No evaluado', categoria: 'Respiratorio',
      presente: null, intensidad: '', duracionDias: null,
    });
    resultadoService.guardar(evaluacion);
    const fixture = TestBed.createComponent(Diagnostico);
    fixture.detectChanges();

    expect(solicitud?.datos_consulta.sintomas.some(s => s.nombre === 'No evaluado')).toBe(false);
    expect(fixture.nativeElement.textContent).toContain('Pacientes similares');
    expect(fixture.nativeElement.textContent).toContain('4 de 6');
    expect(resultadoService.obtener()?.perfilCluster?.id_cluster).toBe(3);
    resultadoService.limpiar();
  });

  it('muestra Evaluación clínica (4 modelos) y Modelos en mejora ordenados, filtrables y sin metadatos técnicos', async () => {
    await TestBed.configureTestingModule({
      imports: [Diagnostico],
      providers: [provideRouter([])],
    }).compileComponents();

    const resultadoService = TestBed.inject(ResultadoDiagnosticoService);
    resultadoService.guardar(crearEvaluacionMock());

    const fixture = TestBed.createComponent(Diagnostico);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Evaluación clínica');
    expect(el.textContent).toContain('Modelos en mejora');
    expect(el.textContent).toContain('16 totales evaluados');

    // La condición principal sigue siendo clínica (Neumonía)
    expect(el.querySelector('.kpi-titulo')?.textContent).toContain('Neumonía');

    // Cambiamos a la pestaña Modelos en mejora
    fixture.componentInstance.seleccionarPestana('experimentales');
    fixture.detectChanges();

    expect(resultadoService.obtener()?.consultoModelosExperimentales).toBe(true);
    expect(el.textContent).toContain('Modelos experimentales en mejora');
    expect(el.textContent).toContain(
      'Resultados experimentales en mejora. Deben ser interpretados por el profesional junto con las evidencias clínicas disponibles.',
    );

    // Ordenados primero por completitud: TB (91%) > Bronquitis (55%) > SDRA (25%)
    const nombres = Array.from(el.querySelectorAll('.exp-card h3')).map((h) => h.textContent?.trim());
    expect(nombres).toEqual(['Tuberculosis pulmonar', 'Bronquitis aguda', 'SDRA']);
    expect(el.textContent).toContain('Información insuficiente para interpretar este modelo.');

    // No se exponen SHA, version_generador, CPD ni rutas PKL al especialista
    expect(el.textContent).not.toContain('sha256');
    expect(el.textContent).not.toContain('version_generador');
    expect(el.textContent).not.toContain('.pkl');

    // Filtro por interpretables
    fixture.componentInstance.filtroExperimental.set('interpretables');
    fixture.detectChanges();
    const filtrados = Array.from(el.querySelectorAll('.exp-card h3')).map((h) => h.textContent?.trim());
    expect(filtrados).toEqual(['Tuberculosis pulmonar']);

    // Ver detalles despliega evidencias y registra el modelo revisado
    fixture.componentInstance.alternarDetallesExperimental('tuberculosis_pulmonar');
    fixture.detectChanges();
    expect(el.querySelector('.exp-detalles')?.textContent).toContain('Grupo de edad');
    expect(resultadoService.obtener()?.modelosExperimentalesRevisados).toContain('tuberculosis_pulmonar');

    resultadoService.limpiar();
  });
});
