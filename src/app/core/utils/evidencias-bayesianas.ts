import type {
  EvidenciasBayesianas,
} from '../models/diagnostico';


export type ValorBinario =
  | 'SI'
  | 'NO'
  | 'DESCONOCIDO';


export interface DatosPreparacionEvidencias {
  edad: number;
  sexo: 'M' | 'F';

  temperatura: number | null;
  frecuenciaRespiratoria: number | null;
  saturacion: number | null;
  frecuenciaCardiaca: number | null;

  disnea: boolean | null;
  fiebre: boolean | null;
  dolorToracico: boolean | null;

  antNeumonia: ValorBinario;

  antInsuficienciaRespiratoria:
    ValorBinario;

  antEpoc: ValorBinario;
  antAsma: ValorBinario;
}


export function categorizarEdad(
  edad: number,
): string {
  if (
    !Number.isFinite(edad)
    || edad < 18
  ) {
    return 'DESCONOCIDO';
  }

  if (edad <= 39) {
    return '18-39';
  }

  if (edad <= 64) {
    return '40-64';
  }

  return '65+';
}


/**
 * Discretiza la temperatura corporal según los intervalos aprendidos
 * por el modelo de neumonía v1.0.0 ('35.1-36.0' y '36.1-38.0').
 *
 * Nota técnica: las temperaturas febriles > 38.0 °C se convierten en
 * 'DESCONOCIDO' para mantener compatibilidad con las CPT actuales.
 * Incorporar una categoría '>38.0' requiere reentrenamiento posterior del PKL.
 */
export function categorizarTemperatura(
  temperatura: number | null,
): string {
  if (
    temperatura === null
    || !Number.isFinite(temperatura)
  ) {
    return 'DESCONOCIDO';
  }

  if (
    temperatura >= 35.1
    && temperatura <= 36.0
  ) {
    return '35.1-36.0';
  }

  if (
    temperatura >= 36.1
    && temperatura <= 38.0
  ) {
    return '36.1-38.0';
  }

  return 'DESCONOCIDO';
}


export function categorizarFrecuenciaRespiratoria(
  frecuencia: number | null,
): string {
  if (
    frecuencia === null
    || !Number.isFinite(frecuencia)
    || frecuencia < 12
  ) {
    return 'DESCONOCIDO';
  }

  if (frecuencia <= 20) {
    return '12-20';
  }

  if (frecuencia <= 24) {
    return '21-24';
  }

  return '>=25';
}


export function categorizarSaturacion(
  saturacion: number | null,
): string {
  if (
    saturacion === null
    || !Number.isFinite(saturacion)
  ) {
    return 'DESCONOCIDO';
  }

  if (saturacion <= 91) {
    return '<=91';
  }

  if (saturacion <= 93) {
    return '92-93';
  }

  if (saturacion <= 95) {
    return '94-95';
  }

  return '>=96';
}


export function categorizarFrecuenciaCardiaca(
  frecuencia: number | null,
): string {
  if (
    frecuencia === null
    || !Number.isFinite(frecuencia)
    || frecuencia <= 50
  ) {
    return 'DESCONOCIDO';
  }

  if (frecuencia <= 90) {
    return '51-90';
  }

  if (frecuencia <= 110) {
    return '91-110';
  }

  if (frecuencia <= 130) {
    return '111-130';
  }

  return '>=131';
}


export function convertirBooleano(
  valor: boolean,
): 'SI' | 'NO' {
  return valor
    ? 'SI'
    : 'NO';
}


function agregarAntecedente(
  evidencias: EvidenciasBayesianas,
  variable: string,
  valor: ValorBinario,
): void {
  if (
    valor === 'SI'
    || valor === 'NO'
  ) {
    evidencias[variable] = valor;
  }
}


export function prepararEvidenciasBayesianas(
  datos: DatosPreparacionEvidencias,
): EvidenciasBayesianas {
  const evidencias: EvidenciasBayesianas = {
    grupo_edad: categorizarEdad(
      datos.edad,
    ),

    sexo_cat: datos.sexo,

    temperatura_cat:
      categorizarTemperatura(
        datos.temperatura,
      ),

    rr_cat:
      categorizarFrecuenciaRespiratoria(
        datos.frecuenciaRespiratoria,
      ),

    spo2_cat: categorizarSaturacion(
      datos.saturacion,
    ),

    fc_cat:
      categorizarFrecuenciaCardiaca(
        datos.frecuenciaCardiaca,
      ),
  };

  if (datos.disnea !== null) {
    evidencias['disnea_cat'] = convertirBooleano(datos.disnea);
  }
  if (datos.fiebre !== null) {
    evidencias['fiebre_cat'] = convertirBooleano(datos.fiebre);
  }
  if (datos.dolorToracico !== null) {
    evidencias['dolor_toracico_cat'] = convertirBooleano(datos.dolorToracico);
  }

  if (
    datos.temperatura !== null
    && Number.isFinite(datos.temperatura)
    && datos.temperatura > 38.0
  ) {
    evidencias['temperatura_original_c'] = datos.temperatura;
  }

  if (
    datos.saturacion !== null
    && Number.isFinite(
      datos.saturacion,
    )
  ) {
    evidencias['hipoxia_motivo_cat'] = (
      datos.saturacion <= 91
        ? 'SI'
        : 'NO'
    );
  }

  agregarAntecedente(
    evidencias,
    'ant_neumonia',
    datos.antNeumonia,
  );

  agregarAntecedente(
    evidencias,
    'ant_insuficiencia_respiratoria',
    datos.antInsuficienciaRespiratoria,
  );

  agregarAntecedente(
    evidencias,
    'ant_epoc',
    datos.antEpoc,
  );

  agregarAntecedente(
    evidencias,
    'ant_asma',
    datos.antAsma,
  );

  return evidencias;
}
