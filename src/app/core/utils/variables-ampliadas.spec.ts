import { describe, expect, it } from 'vitest';

import { CLAVES_ANTECEDENTES_AMPLIADOS } from '../../pages/registro-consulta/tabs/antecedentes/antecedentes';
import { CLAVES_EXAMEN_PRUEBAS } from '../../pages/registro-consulta/tabs/examen-pruebas/examen-pruebas';
import { CLAVES_SIGNOS_VITALES_AVANZADOS } from '../../pages/registro-consulta/tabs/signos-vitales/signos-vitales';
import { CLAVES_SINTOMAS_AMPLIADOS } from '../../pages/registro-consulta/tabs/sintomas/sintomas';
import { construirResumenParaPaciente } from './resumen-paciente';
import {
  CATALOGO_VARIABLES_AMPLIADAS,
  CLAVES_ORIGINALES_VARIABLES_AMPLIADAS,
  SECCIONES_VARIABLES_AMPLIADAS,
  calcularEstadisticasCompletitudConsulta,
  calcularRelacionPaO2FiO2,
  calcularResumenCompletitudModelos,
  calcularWellsGuiado,
  categorizarDimeroD,
  categorizarFiO2,
  categorizarPaO2,
  categorizarPaquetesAnio,
  categorizarPeep,
  categorizarRelacionPaO2FiO2,
  crearEstadoInicialVariablesAmpliadas,
  prepararPayloadEvidenciasAmpliadas,
} from './variables-ampliadas';

describe('variables-ampliadas, migración biyectiva y reglas de completitud', () => {
  it('conserva exactamente el mismo conjunto de 82 claves antes y después de la reorganización sin pérdidas ni duplicados', () => {
    const clavesAntes = new Set(CLAVES_ORIGINALES_VARIABLES_AMPLIADAS);
    const clavesCatalogoActual = CATALOGO_VARIABLES_AMPLIADAS.map((v) => v.clave);
    const setCatalogoActual = new Set(clavesCatalogoActual);

    expect(CLAVES_ORIGINALES_VARIABLES_AMPLIADAS.length).toBe(82);
    expect(clavesCatalogoActual.length).toBe(82);
    expect(setCatalogoActual.size).toBe(82);
    expect(setCatalogoActual).toEqual(clavesAntes);

    // Verifica partición exacta entre las 4 categorías con captura de evidencias
    const porPestana = [
      ...CLAVES_SIGNOS_VITALES_AVANZADOS,
      ...CLAVES_ANTECEDENTES_AMPLIADOS,
      ...CLAVES_SINTOMAS_AMPLIADOS,
      ...CLAVES_EXAMEN_PRUEBAS,
    ];
    expect(porPestana.length).toBe(82);
    expect(new Set(porPestana).size).toBe(82);
    expect(new Set(porPestana)).toEqual(clavesAntes);

    // Verifica claves críticas explícitas del contrato PKL
    for (const claveCritica of [
      'genexpert_cat',
      'baciloscopia_cat',
      'dimero_d_cat',
      'angiotomografia_cat',
      'tcar_cat',
      'relacion_pao2_fio2_cat',
      'peep_cat',
      'opacidades_bilaterales_cat',
    ]) {
      expect(setCatalogoActual.has(claveCritica)).toBe(true);
    }
  });

  it('ubica cada grupo clínico en su pestaña natural sin duplicación', () => {
    expect(CLAVES_SINTOMAS_AMPLIADOS).toEqual(
      expect.arrayContaining([
        'tos_cat',
        'tipo_tos_cat',
        'tos_seca_cat',
        'tos_persistente_cat',
        'tos_mayor_2_semanas_cat',
        'esputo_cat',
        'esputo_purulento_cat',
      ]),
    );
    expect(CLAVES_ANTECEDENTES_AMPLIADOS).toEqual(
      expect.arrayContaining(['tabaquismo_cat', 'paquetes_anio_cat']),
    );
    expect(CLAVES_SIGNOS_VITALES_AVANZADOS).toEqual(
      expect.arrayContaining([
        'pao2_cat',
        'fio2_cat',
        'relacion_pao2_fio2_cat',
        'peep_cat',
        'ventilacion_asistida_cat',
      ]),
    );
    expect(CLAVES_EXAMEN_PRUEBAS).toEqual(
      expect.arrayContaining([
        'genexpert_cat',
        'baciloscopia_cat',
        'dimero_d_cat',
        'angiotomografia_cat',
        'tcar_cat',
        'patron_espirometrico_cat',
        'capacidad_vital_cat',
        'prueba_covid_cat',
        'prueba_influenza_cat',
      ]),
    );
  });

  it('inicializa todas las variables en no_evaluado y mantiene compatibilidad con catálogo histórico', () => {
    expect(SECCIONES_VARIABLES_AMPLIADAS.length).toBe(6);

    const inicial = crearEstadoInicialVariablesAmpliadas();
    const valores = Object.values(inicial);
    expect(valores.length).toBe(82);
    for (const v of valores) {
      expect(v.estado).toBe('no_evaluado');
      expect(v.valor).toBeNull();
    }
  });

  it('no convierte no_evaluado, no_disponible ni prueba pendiente en NO o negativa', () => {
    const inicial = crearEstadoInicialVariablesAmpliadas();
    inicial['hemoptisis_cat'] = { estado: 'no_disponible', valor: null };
    inicial['sudoracion_nocturna_cat'] = { estado: 'no_evaluado', valor: null };
    inicial['prueba_covid_cat'] = {
      estado: 'pendiente',
      valor: null,
      detalle: { estadoEvaluacion: 'solicitado', resultadoClinico: 'PENDIENTE' },
    };

    const sintomas = [
      { id: 3, nombre: 'Disnea', categoria: 'Respiratorio', presente: false, intensidad: 'Leve', duracionDias: null },
      { id: 11, nombre: 'Fiebre', categoria: 'Sistemico', presente: true, intensidad: 'Moderada', duracionDias: 3 },
    ];

    const payload = prepararPayloadEvidenciasAmpliadas(inicial, sintomas);
    expect(payload['hemoptisis_cat']).toEqual({ estado: 'no_disponible', valor: null });
    expect(payload['sudoracion_nocturna_cat']).toEqual({ estado: 'no_evaluado', valor: null });
    expect(payload['prueba_covid_cat'].estado).toBe('pendiente');
    expect(payload['prueba_covid_cat'].valor).toBeNull();
    expect(payload['disnea_cat']).toEqual({ estado: 'no_evaluado', valor: null });
    expect(payload['fiebre_cat']).toEqual({ estado: 'valor_registrado', valor: 'SI' });
  });

  it('calcula completitud idéntica (>=80% interpretable, 50-79% incompleto, <50% insuficiente) y estadísticas globales', () => {
    const vars = crearEstadoInicialVariablesAmpliadas();
    const resBajo = calcularResumenCompletitudModelos(vars, { edad: 45 });
    const tbBajo = resBajo.find((m) => m.modeloId === 'tuberculosis_pulmonar')!;
    expect(tbBajo.validas).toBe(1);
    expect(tbBajo.nivel).toBe('informacion_insuficiente');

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

    for (const k of ['contacto_tuberculosis_cat', 'inmunosupresion_cat']) {
      vars[k] = { estado: 'no_presente', valor: null };
    }
    vars['baciloscopia_cat'] = { estado: 'valor_registrado', valor: 'POSITIVA' };
    vars['genexpert_cat'] = { estado: 'pendiente', valor: null };

    const stats = calcularEstadisticasCompletitudConsulta(vars, { edad: 45 });
    expect(stats.modelos.find((m) => m.modeloId === 'tuberculosis_pulmonar')!.nivel).toBe(
      'interpretable',
    );
    expect(stats.variablesRegistradas).toBe(7); // edad + 6 valor_registrado
    expect(stats.variablesEvaluadas).toBe(9); // edad + 6 valor_registrado + 2 no_presente
    expect(stats.pruebasPendientes).toBe(1);
    expect(stats.modelosInterpretables).toBeGreaterThanOrEqual(1);
  });

  it('discretiza PaO2, FiO2, PaO2/FiO2, PEEP, paquetes-año, dímero D y Wells guiado sin asumir faltantes como negativos', () => {
    expect(categorizarPaO2(58)).toBe('<=60');
    expect(categorizarPaO2(72)).toBe('61-80');
    expect(categorizarPaO2(92)).toBe('>80');

    expect(categorizarFiO2(28)).toBe('<=0.40');
    expect(categorizarFiO2(0.5)).toBe('0.41-0.60');
    expect(categorizarFiO2(80)).toBe('>0.60');

    const pafi = calcularRelacionPaO2FiO2(60, 50);
    expect(pafi).toBe(120);
    expect(categorizarRelacionPaO2FiO2(pafi!)).toBe('101-200');

    expect(categorizarPeep(0)).toBe('SIN_PEEP');
    expect(categorizarPeep(8)).toBe('5-10');
    expect(categorizarPaquetesAnio(25)).toBe('20-39');

    expect(categorizarDimeroD(680, 'ng_ml_feu')).toBe('ELEVADO');
    expect(categorizarDimeroD(0.32, 'mg_l_feu')).toBe('NORMAL');

    // Wells con datos faltantes NO se calcula asumiendo NO
    const incompleto = calcularWellsGuiado({
      signos_tvp: 'SI',
      alternativo_menos_probable: 'SI',
      fc_mayor_100: 'SIN_DATO',
    });
    expect(incompleto.completo).toBe(false);
    expect(incompleto.categoria).toBeNull();

    const completo = calcularWellsGuiado({
      signos_tvp: 'SI',
      alternativo_menos_probable: 'SI',
      fc_mayor_100: 'SI',
      inmovilizacion_cirugia: 'NO',
      antecedente_tev: 'NO',
      hemoptisis: 'NO',
      cancer_activo: 'NO',
    });
    expect(completo.completo).toBe(true);
    expect(completo.puntaje).toBe(7.5);
    expect(completo.categoria).toBe('ALTA');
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
