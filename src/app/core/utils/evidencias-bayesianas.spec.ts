import {
  categorizarEdad,
  categorizarFrecuenciaCardiaca,
  categorizarFrecuenciaRespiratoria,
  categorizarSaturacion,
  categorizarTemperatura,
  prepararEvidenciasBayesianas,
} from './evidencias-bayesianas';

describe('evidencias-bayesianas', () => {
  it('categoriza edad correctamente según grupos del modelo', () => {
    expect(categorizarEdad(17)).toBe('DESCONOCIDO');
    expect(categorizarEdad(18)).toBe('18-39');
    expect(categorizarEdad(39)).toBe('18-39');
    expect(categorizarEdad(40)).toBe('40-64');
    expect(categorizarEdad(64)).toBe('40-64');
    expect(categorizarEdad(65)).toBe('65+');
    expect(categorizarEdad(Number.NaN)).toBe('DESCONOCIDO');
  });

  it('categoriza SpO2 correctamente', () => {
    expect(categorizarSaturacion(null)).toBe('DESCONOCIDO');
    expect(categorizarSaturacion(89)).toBe('<=91');
    expect(categorizarSaturacion(91)).toBe('<=91');
    expect(categorizarSaturacion(92)).toBe('92-93');
    expect(categorizarSaturacion(94)).toBe('94-95');
    expect(categorizarSaturacion(98)).toBe('>=96');
  });

  it('categoriza frecuencia respiratoria correctamente', () => {
    expect(categorizarFrecuenciaRespiratoria(null)).toBe('DESCONOCIDO');
    expect(categorizarFrecuenciaRespiratoria(10)).toBe('DESCONOCIDO');
    expect(categorizarFrecuenciaRespiratoria(18)).toBe('12-20');
    expect(categorizarFrecuenciaRespiratoria(22)).toBe('21-24');
    expect(categorizarFrecuenciaRespiratoria(27)).toBe('>=25');
  });

  it('categoriza frecuencia cardíaca correctamente', () => {
    expect(categorizarFrecuenciaCardiaca(null)).toBe('DESCONOCIDO');
    expect(categorizarFrecuenciaCardiaca(50)).toBe('DESCONOCIDO');
    expect(categorizarFrecuenciaCardiaca(80)).toBe('51-90');
    expect(categorizarFrecuenciaCardiaca(100)).toBe('91-110');
    expect(categorizarFrecuenciaCardiaca(125)).toBe('111-130');
    expect(categorizarFrecuenciaCardiaca(135)).toBe('>=131');
  });

  it('categoriza temperatura manteniendo compatibilidad y conserva referencia > 38.0', () => {
    expect(categorizarTemperatura(35.5)).toBe('35.1-36.0');
    expect(categorizarTemperatura(37.2)).toBe('36.1-38.0');
    expect(categorizarTemperatura(38.5)).toBe('DESCONOCIDO');

    const evidenciasFebriles = prepararEvidenciasBayesianas({
      edad: 35,
      sexo: 'F',
      temperatura: 38.6,
      frecuenciaRespiratoria: 22,
      saturacion: 96,
      frecuenciaCardiaca: 95,
      disnea: false,
      fiebre: true,
      dolorToracico: false,
      antNeumonia: 'DESCONOCIDO',
      antInsuficienciaRespiratoria: 'DESCONOCIDO',
      antEpoc: 'DESCONOCIDO',
      antAsma: 'DESCONOCIDO',
    });

    expect(evidenciasFebriles['temperatura_cat']).toBe('DESCONOCIDO');
    expect(evidenciasFebriles['temperatura_original_c']).toBe(38.6);
    expect(evidenciasFebriles['ant_asma']).toBeUndefined();
  });

  it('prepara todas las evidencias para el caso clínico de prueba', () => {
    const evidencias = prepararEvidenciasBayesianas({
      edad: 30,
      sexo: 'M',
      temperatura: 37.2,
      frecuenciaRespiratoria: 27,
      saturacion: 89,
      frecuenciaCardiaca: 100,
      disnea: true,
      fiebre: true,
      dolorToracico: false,
      antNeumonia: 'NO',
      antInsuficienciaRespiratoria: 'NO',
      antEpoc: 'SI',
      antAsma: 'NO',
    });

    expect(evidencias).toEqual({
      grupo_edad: '18-39',
      sexo_cat: 'M',
      disnea_cat: 'SI',
      fiebre_cat: 'SI',
      dolor_toracico_cat: 'NO',
      temperatura_cat: '36.1-38.0',
      rr_cat: '>=25',
      spo2_cat: '<=91',
      fc_cat: '91-110',
      hipoxia_motivo_cat: 'SI',
      ant_neumonia: 'NO',
      ant_insuficiencia_respiratoria: 'NO',
      ant_epoc: 'SI',
      ant_asma: 'NO',
    });
  });

  it('omite los síntomas no evaluados sin confundirlos con síntomas ausentes', () => {
    const evidencias = prepararEvidenciasBayesianas({
      edad: 30,
      sexo: 'F',
      temperatura: 37,
      frecuenciaRespiratoria: 20,
      saturacion: 98,
      frecuenciaCardiaca: 80,
      disnea: null,
      fiebre: false,
      dolorToracico: null,
      antNeumonia: 'DESCONOCIDO',
      antInsuficienciaRespiratoria: 'DESCONOCIDO',
      antEpoc: 'DESCONOCIDO',
      antAsma: 'DESCONOCIDO',
    });

    expect(evidencias['disnea_cat']).toBeUndefined();
    expect(evidencias['dolor_toracico_cat']).toBeUndefined();
    expect(evidencias['fiebre_cat']).toBe('NO');
  });
});
