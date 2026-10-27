import {
  Injectable,
  signal,
} from '@angular/core';


export type EstadoPaciente =
  | 'recuperacion'
  | 'recuperado'
  | 'cita';


export type SexoPaciente =
  | 'M'
  | 'F';


export const ESTADOS: {
  valor: EstadoPaciente;
  texto: string;
}[] = [
  {
    valor: 'recuperacion',
    texto: 'En recuperación',
  },
  {
    valor: 'recuperado',
    texto: 'Recuperado',
  },
  {
    valor: 'cita',
    texto: 'Cita pendiente',
  },
];


export const SEXOS: {
  valor: SexoPaciente;
  texto: string;
}[] = [
  {
    valor: 'M',
    texto: 'Masculino',
  },
  {
    valor: 'F',
    texto: 'Femenino',
  },
];


export const TEXTO_ESTADO:
  Record<EstadoPaciente, string> = {
    recuperacion: 'En recuperación',
    recuperado: 'Recuperado',
    cita: 'Cita pendiente',
  };


export const TEXTO_SEXO:
  Record<SexoPaciente, string> = {
    M: 'Masculino',
    F: 'Femenino',
  };


export interface Paciente {
  id: number;
  nombres: string;
  apellidos: string;
  dni: string;

  fechaNacimiento: string;

  /**
   * Valor categórico utilizado por el
   * modelo bayesiano de EPOC.
   */
  sexo: SexoPaciente;

  estado: EstadoPaciente;

  ultimaConsulta: string | null;

  /**
   * Imagen en base64 almacenada
   * temporalmente en memoria.
   */
  foto: string | null;
}


export type NuevoPaciente =
  Omit<Paciente, 'id'>;


// =====================================================
// FUNCIONES AUXILIARES PARA FECHAS
// =====================================================

export function hoyISO(): string {
  const fecha = new Date();

  const anio = fecha.getFullYear();

  const mes = String(
    fecha.getMonth() + 1,
  ).padStart(2, '0');

  const dia = String(
    fecha.getDate(),
  ).padStart(2, '0');

  return `${anio}-${mes}-${dia}`;
}


export function calcularEdad(
  fechaNacimiento: string,
): number {
  const [
    anioNacimiento,
    mesNacimiento,
    diaNacimiento,
  ] = fechaNacimiento
    .split('-')
    .map(Number);

  const hoy = new Date();

  let edad = (
    hoy.getFullYear()
    - anioNacimiento
  );

  const mesActual = hoy.getMonth() + 1;

  const aunNoCumplioAnios = (
    mesActual < mesNacimiento
    || (
      mesActual === mesNacimiento
      && hoy.getDate() < diaNacimiento
    )
  );

  if (aunNoCumplioAnios) {
    edad -= 1;
  }

  return edad;
}


export function formatoFecha(
  iso: string | null,
): string {
  if (!iso) {
    return '—';
  }

  const [
    anio,
    mes,
    dia,
  ] = iso.split('-');

  return `${dia}/${mes}/${anio}`;
}


// =====================================================
// IMAGEN TEMPORAL DEL PACIENTE DE DEMOSTRACIÓN
// =====================================================

const FOTO_DEMO = (
  `data:image/svg+xml;charset=UTF-8,${
    encodeURIComponent(`
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 160 160"
      >
        <rect
          width="160"
          height="160"
          fill="#dbe9f6"
        />

        <circle
          cx="80"
          cy="62"
          r="30"
          fill="#7fa8cf"
        />

        <path
          d="M28 148c5-32 26-49 52-49s47 17 52 49"
          fill="#7fa8cf"
        />
      </svg>
    `)
  }`
);


// =====================================================
// SERVICIO TEMPORAL DE PACIENTES
// =====================================================

/**
 * Los pacientes todavía se almacenan
 * temporalmente en memoria.
 *
 * Más adelante este servicio se conectará
 * con el backend FastAPI.
 */
@Injectable({
  providedIn: 'root',
})
export class PacientesService {
  private lista = signal<Paciente[]>([
    {
      id: 1,
      nombres: 'María',
      apellidos: 'González',
      dni: '12345678',
      fechaNacimiento: '1992-06-15',
      sexo: 'F',
      estado: 'recuperado',
      ultimaConsulta: '2026-09-28',
      foto: FOTO_DEMO,
    },
  ]);

  readonly pacientes = (
    this.lista.asReadonly()
  );

  private siguienteId = 2;


  existeDni(dni: string): boolean {
    return this.lista().some(
      (paciente) => paciente.dni === dni,
    );
  }


  agregar(datos: NuevoPaciente): void {
    this.lista.update(
      (pacientes) => [
        {
          id: this.siguienteId++,
          ...datos,
        },
        ...pacientes,
      ],
    );
  }
}
