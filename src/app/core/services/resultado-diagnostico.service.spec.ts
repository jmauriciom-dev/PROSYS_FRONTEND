import { TestBed } from '@angular/core/testing';

import type { ResultadoDiagnosticoGuardado } from '../models/consulta';
import { ResultadoDiagnosticoService } from './resultado-diagnostico.service';

const CLAVE_RESULTADO = 'prosys_resultado_diagnostico';

function crearGuardadoPrueba(): ResultadoDiagnosticoGuardado {
  return {
    paciente: {
      id: 1,
      nombres: 'Juan',
      apellidos: 'Pérez',
      dni: '12345678',
      fechaNacimiento: '1994-05-10',
      sexo: 'M',
      celular: '987654321',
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
        alergias: [{ agente: 'Penicilina', tipo: 'medicamento', severidad: 'moderada' }],
        cronicas: [{ nombre: 'Hipertensión', anio: 2020 }],
        medicacion: [{ nombre: 'Losartán 50 mg' }],
      },
      sintomas: {
        sintomas: [
          {
            id: 3,
            nombre: 'Disnea',
            categoria: 'Respiratorio',
            presente: true,
            intensidad: 'Severo',
            duracionDias: 3,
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
      seccionesGuardadas: {
        signosVitales: true,
        antecedentes: true,
        sintomas: true,
        enfermedades: true,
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
      advertencia: 'Solo apoyo experimental',
    },
    fechaEvaluacion: '2026-11-21T20:00:00.000Z',
  };
}

describe('ResultadoDiagnosticoService', () => {
  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({});
  });

  afterEach(() => {
    sessionStorage.clear();
  });

  it('guarda y transporta todos los datos clínicos en señal y sessionStorage', () => {
    const servicio = TestBed.inject(ResultadoDiagnosticoService);
    const payload = crearGuardadoPrueba();

    servicio.guardar(payload);

    expect(servicio.obtener()?.datosConsulta.signosVitales.sistolica).toBe(120);
    expect(servicio.obtener()?.datosConsulta.antecedentes.alergias.length).toBe(1);
    expect(servicio.obtener()?.evidenciasEnviadas['spo2_cat']).toBe('<=91');

    const crudo = sessionStorage.getItem(CLAVE_RESULTADO);
    expect(crudo).not.toBeNull();
    expect(JSON.parse(crudo!).datosConsulta.sintomas.sintomas[0].duracionDias).toBe(3);
  });

  it('restaura el objeto completo desde sessionStorage al inicializar', () => {
    const payload = crearGuardadoPrueba();
    sessionStorage.setItem(CLAVE_RESULTADO, JSON.stringify(payload));

    const servicio = TestBed.inject(ResultadoDiagnosticoService);

    expect(servicio.resultado()?.paciente.dni).toBe('12345678');
    expect(servicio.resultado()?.datosConsulta.enfermedades.enfermedades[0].codigo).toBe('J44');
  });

  it('maneja JSON corrupto en sessionStorage sin fallar', () => {
    sessionStorage.setItem(CLAVE_RESULTADO, '{json-invalido');

    const servicio = TestBed.inject(ResultadoDiagnosticoService);
    expect(servicio.obtener()).toBeNull();
  });

  it('limpia la señal y sessionStorage al ejecutar limpiar()', () => {
    const servicio = TestBed.inject(ResultadoDiagnosticoService);
    servicio.guardar(crearGuardadoPrueba());

    servicio.limpiar();

    expect(servicio.obtener()).toBeNull();
    expect(sessionStorage.getItem(CLAVE_RESULTADO)).toBeNull();
  });
});
