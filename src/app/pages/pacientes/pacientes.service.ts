import { Injectable, signal } from '@angular/core';

export type EstadoPaciente = 'recuperacion' | 'recuperado' | 'cita';

export const ESTADOS: { valor: EstadoPaciente; texto: string }[] = [
  { valor: 'recuperacion', texto: 'En recuperación' },
  { valor: 'recuperado', texto: 'Recuperado' },
  { valor: 'cita', texto: 'Cita pendiente' },
];

export const TEXTO_ESTADO: Record<EstadoPaciente, string> = {
  recuperacion: 'En recuperación',
  recuperado: 'Recuperado',
  cita: 'Cita pendiente',
};

export interface Paciente {
  id: number;
  nombres: string;
  apellidos: string;
  dni: string;
  fechaNacimiento: string;        // 'AAAA-MM-DD'
  estado: EstadoPaciente;
  ultimaConsulta: string | null;  // 'AAAA-MM-DD'
  foto: string | null;            // imagen en base64 (solo en memoria)
}

export type NuevoPaciente = Omit<Paciente, 'id'>;

// ---- Funciones de apoyo para fechas ----
export function hoyISO(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function calcularEdad(fechaNacimiento: string): number {
  const [a, m, d] = fechaNacimiento.split('-').map(Number);
  const hoy = new Date();
  let edad = hoy.getFullYear() - a;
  const mes = hoy.getMonth() + 1;
  if (mes < m || (mes === m && hoy.getDate() < d)) edad--;
  return edad;
}

export function formatoFecha(iso: string | null): string {
  if (!iso) return '—';
  const [a, m, d] = iso.split('-');
  return `${d}/${m}/${a}`;
}

const FOTO_DEMO = `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160">
    <rect width="160" height="160" fill="#dbe9f6"/>
    <circle cx="80" cy="62" r="30" fill="#7fa8cf"/>
    <path d="M28 148c5-32 26-49 52-49s47 17 52 49" fill="#7fa8cf"/>
  </svg>
`)}`;

/**
 * Datos de pacientes en memoria. Incluye un registro de demostración y se pierde al recargar la página.
 * Cuando exista el backend, solo hay que cambiar los métodos de este servicio.
 */
@Injectable({ providedIn: 'root' })
export class PacientesService {
  private lista = signal<Paciente[]>([
    {
      id: 1,
      nombres: 'María',
      apellidos: 'González',
      dni: '12345678',
      fechaNacimiento: '1992-06-15',
      estado: 'recuperado',
      ultimaConsulta: '2026-09-28',
      foto: FOTO_DEMO,
    },
  ]);
  readonly pacientes = this.lista.asReadonly();
  private siguienteId = 2;

  existeDni(dni: string): boolean {
    return this.lista().some((p) => p.dni === dni);
  }

  agregar(datos: NuevoPaciente): void {
    this.lista.update((l) => [{ id: this.siguienteId++, ...datos }, ...l]);
  }
}
