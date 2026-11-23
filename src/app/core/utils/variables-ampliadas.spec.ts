import { describe, expect, it } from 'vitest';

import {
  SECCIONES_VARIABLES_AMPLIADAS,
  calcularResumenCompletitudModelos,
  crearEstadoInicialVariablesAmpliadas,
  prepararPayloadEvidenciasAmpliadas,
} from './variables-ampliadas';
import { construirResumenParaPaciente } from './resumen-paciente';

describe('variables-ampliadas y reglas de completitud', () => {
  it('define las 6 secciones progresivas obligatorias e inicializa todo en no_evaluado', () => {
    expect(SECCIONES_VARIABLES_AMPLIADAS.map((s) => s.titulo)).toEqual([
      '1. Síntomas respiratorios',
      '2. Características y duración',
      '3. Antecedentes y factores de riesgo',
      '4. Examen respiratorio',
      '5. Pruebas auxiliares',
      '6. Variables críticas',
    ]);

    const inicial = crearEstadoInicialVariablesAmpliadas();
    const valores = Object.values(inicial);
    expect(valores.length).toBeGreaterThan(70);
    for (const v of valores) {
      expect(v.estado).toBe('no_evaluado');
      expect(v.valor).toBeNull();
    }
  });

  it('no convierte síntomas ausentes o no marcados en NO durante prepararPayloadEvidenciasAmpliadas', () => {
    const inicial = crearEstadoInicialVariablesAmpliadas();
    inicial['hemoptisis_cat'] = { estado: 'no_disponible', valor: null };
    inicial['sudoracion_nocturna_cat'] = { estado: 'no_evaluado', valor: null };

    const sintomas = [
      { id: 3, nombre: 'Disnea', categoria: 'Respiratorio', presente: false, intensidad: 'Leve', duracionDias: null },
      { id: 11, nombre: 'Fiebre', categoria: 'Sistemico', presente: true, intensidad: 'Moderada', duracionDias: 3 },
    ];

    const payload = prepararPayloadEvidenciasAmpliadas(inicial, sintomas);
    expect(payload['hemoptisis_cat']).toEqual({ estado: 'no_disponible', valor: null });
    expect(payload['sudoracion_nocturna_cat']).toEqual({ estado: 'no_evaluado', valor: null });
    expect(payload['disnea_cat']).toEqual({ estado: 'no_evaluado', valor: null });
    expect(payload['fiebre_cat']).toEqual({ estado: 'valor_registrado', valor: 'SI' });
  });

  it('calcula completitud >=80% interpretable, 50-79% incompleto y <50% insuficiente', () => {
    const vars = crearEstadoInicialVariablesAmpliadas();
    // Tuberculosis pulmonar requiere 11 variables; con edad son 1 de 11 (<50%)
    const resBajo = calcularResumenCompletitudModelos(vars, { edad: 45 });
    const tbBajo = resBajo.find((m) => m.modeloId === 'tuberculosis_pulmonar')!;
    expect(tbBajo.validas).toBe(1);
    expect(tbBajo.nivel).toBe('informacion_insuficiente');

    // Agregamos 5 más -> 6/11 (~55% -> incompleto)
    for (const k of [
      'tos_mayor_2_semanas_cat',
      'hemoptisis_cat',
      'fiebre_cat',
      'sudoracion_nocturna_cat',
      'perdida_peso_cat',
    ]) {
      vars[k] = { estado: 'valor_registrado', valor: 'SI' };
    }
    const resMed = calcularResumenCompletitudModelos(vars, { edad: 45 });
    expect(resMed.find((m) => m.modeloId === 'tuberculosis_pulmonar')!.nivel).toBe('incompleto');

    // Agregamos 3 más -> 9/11 (~82% -> interpretable)
    for (const k of ['contacto_tuberculosis_cat', 'inmunosupresion_cat', 'baciloscopia_cat']) {
      vars[k] = { estado: 'no_presente', valor: null };
    }
    vars['baciloscopia_cat'] = { estado: 'valor_registrado', valor: 'POSITIVA' };
    const resAlto = calcularResumenCompletitudModelos(vars, { edad: 45 });
    expect(resAlto.find((m) => m.modeloId === 'tuberculosis_pulmonar')!.nivel).toBe('interpretable');
  });

  it('construirResumenParaPaciente excluye métricas sintéticas y probabilidades experimentales', () => {
    const resumen = construirResumenParaPaciente({
      id_consulta: 42,
      fecha_hora: '2026-11-22T15:00:00Z',
      conclusion_profesional: {
        diagnostico_principal: 'neumonia',
        diagnosticos_secundarios: [],
        concordancia: 'coincide',
        prioridad: 'alta',
        observaciones: 'Paciente estable bajo tratamiento antibiótico.',
        recomendaciones: 'Control clínico en 48 horas.',
        consulto_resultados_experimentales: true,
        utilizo_resultados_experimentales: false,
        modelos_experimentales_consultados: ['tuberculosis_pulmonar'],
      },
    });

    const json = JSON.stringify(resumen);
    expect(resumen.diagnosticoAprobado).toBe('neumonia');
    expect(json).not.toContain('roc_auc');
    expect(json).not.toContain('EXPERIMENTAL_EN_MEJORA');
    expect(json).not.toContain('sha256');
    expect(json).not.toContain('tuberculosis_pulmonar');
  });
});
