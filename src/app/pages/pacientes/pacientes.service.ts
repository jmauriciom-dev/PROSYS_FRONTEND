import {
  HttpClient,
  HttpErrorResponse,
} from '@angular/common/http';

import {
  inject,
  Injectable,
  signal,
} from '@angular/core';

import {
  Observable,
  catchError,
  map,
  of,
  tap,
  throwError,
} from 'rxjs';

import {
  API_CONFIG,
} from '../../core/config/api';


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


export interface PacienteApi {
  id_paciente: number;
  nombres: string;
  apellidos: string;
  num_dni: string;
  sexo: SexoPaciente;
  celular: string | null;
  fecha_nacim: string;
  ultima_consulta?: string | null;
}


export interface CrearPacienteApi {
  nombres: string;
  apellidos: string;
  num_dni: string;
  sexo: SexoPaciente;
  celular: string | null;
  fecha_nacim: string;
}


export interface Paciente {
  id: number;
  nombres: string;
  apellidos: string;
  dni: string;
  fechaNacimiento: string;
  sexo: SexoPaciente;
  celular: string | null;

  /*
   * Estos campos todavía no existen
   * en la tabla paciente.
   *
   * Se conservan temporalmente para no
   * romper la interfaz actual.
   */
  estado: EstadoPaciente;
  ultimaConsulta: string | null;
  foto: string | null;
}


export interface NuevoPaciente {
  nombres: string;
  apellidos: string;
  dni: string;
  fechaNacimiento: string;
  sexo: SexoPaciente;
  celular: string | null;
  estado: EstadoPaciente;
  ultimaConsulta: string | null;
  foto: string | null;
}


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
    anio,
    mes,
    dia,
  ] = fechaNacimiento
    .split('-')
    .map(Number);

  const hoy = new Date();

  let edad = hoy.getFullYear() - anio;

  const mesActual = hoy.getMonth() + 1;

  if (
    mesActual < mes
    || (
      mesActual === mes
      && hoy.getDate() < dia
    )
  ) {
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
  ] = iso.slice(0, 10).split('-');

  return `${dia}/${mes}/${anio}`;
}


@Injectable({
  providedIn: 'root',
})
export class PacientesService {
  private readonly http = inject(
    HttpClient,
  );

  private readonly endpoint = (
    `${API_CONFIG.baseUrl}/pacientes/`
  );

  private readonly lista = signal<
    Paciente[]
  >([]);

  readonly pacientes = (
    this.lista.asReadonly()
  );

  readonly cargando = signal(false);

  readonly error = signal('');


  cargarPacientes(): void {
    if (this.cargando()) {
      return;
    }

    this.cargando.set(true);
    this.error.set('');

    this.http
      .get<PacienteApi[]>(
        this.endpoint,
      )
      .pipe(
        map(
          (pacientesApi) => {
            return pacientesApi.map(
              (pacienteApi) => {
                return this.convertirDesdeApi(
                  pacienteApi,
                );
              },
            );
          },
        ),
      )
      .subscribe({
        next: (pacientes) => {
          this.lista.set(pacientes);
          this.cargando.set(false);
        },

        error: (
          error: HttpErrorResponse,
        ) => {
          this.cargando.set(false);

          this.error.set(
            this.obtenerMensajeError(
              error,
            ),
          );
        },
      });
  }


  agregar(
    datos: NuevoPaciente,
  ): Observable<Paciente> {
    const solicitud = this.convertirParaApi(datos);

    return this.http
      .post<PacienteApi>(
        this.endpoint,
        solicitud,
      )
      .pipe(
        map(
          (pacienteApi) => {
            return this.convertirDesdeApi(
              pacienteApi,
            );
          },
        ),

        tap(
          (paciente) => {
            this.lista.update(
              (pacientes) => [
                paciente,
                ...pacientes,
              ],
            );
          },
        ),

        catchError(
          (error: HttpErrorResponse) => {
            return throwError(
              () => new Error(
                this.obtenerMensajeError(
                  error,
                ),
              ),
            );
          },
        ),
      );
  }


  actualizar(original: Paciente, datos: NuevoPaciente): Observable<Paciente> {
    const anterior = this.convertirParaApi(original);
    const actual = this.convertirParaApi(datos);
    const cambios = Object.fromEntries(
      (Object.keys(actual) as (keyof CrearPacienteApi)[])
        .filter((campo) => actual[campo] !== anterior[campo])
        .map((campo) => [campo, actual[campo]]),
    );

    if (Object.keys(cambios).length === 0) {
      return of(original);
    }

    return this.http.put<PacienteApi>(`${this.endpoint}${original.id}`, cambios).pipe(
      map((respuesta) => ({
        ...original,
        ...this.convertirDesdeApi(respuesta),
        estado: original.estado,
        ultimaConsulta: original.ultimaConsulta,
        foto: original.foto,
      })),
      tap((actualizado) => this.lista.update(
        (pacientes) => pacientes.map((p) => p.id === actualizado.id ? actualizado : p),
      )),
      catchError((error: HttpErrorResponse) =>
        throwError(() => new Error(this.obtenerMensajeError(error))),
      ),
    );
  }

  private convertirParaApi(datos: NuevoPaciente): CrearPacienteApi {
    return {
      nombres: datos.nombres.trim(),
      apellidos: datos.apellidos.trim(),
      num_dni: datos.dni.trim(),
      sexo: datos.sexo,
      celular: datos.celular?.trim() || null,
      fecha_nacim: datos.fechaNacimiento,
    };
  }

  eliminar(
    idPaciente: number,
  ): Observable<void> {
    return this.http
      .delete<void>(
        `${this.endpoint}${idPaciente}`,
      )
      .pipe(
        tap(
          () => {
            this.lista.update(
              (pacientes) => {
                return pacientes.filter(
                  (paciente) => {
                    return (
                      paciente.id
                      !== idPaciente
                    );
                  },
                );
              },
            );
          },
        ),

        catchError(
          (error: HttpErrorResponse) => {
            return throwError(
              () => new Error(
                this.obtenerMensajeError(
                  error,
                ),
              ),
            );
          },
        ),
      );
  }


  existeDni(dni: string, excluirId?: number): boolean {
    return this.lista().some(
      (paciente) => {
        return paciente.dni === dni && paciente.id !== excluirId;
      },
    );
  }


  private convertirDesdeApi(
    paciente: PacienteApi,
  ): Paciente {
    return {
      id: paciente.id_paciente,
      nombres: paciente.nombres.trim(),
      apellidos: paciente.apellidos.trim(),
      dni: paciente.num_dni.trim(),
      fechaNacimiento:
        paciente.fecha_nacim,
      sexo: paciente.sexo,
      celular: paciente.celular,

      /*
       * ultimaConsulta proviene del backend cuando
       * existen consultas reales en Supabase.
       * estado y foto permanecen locales hasta su
       * implementación en base de datos.
       */
      estado: 'recuperacion',
      ultimaConsulta: paciente.ultima_consulta ?? null,
      foto: null,
    };
  }


  private obtenerMensajeError(
    error: HttpErrorResponse,
  ): string {
    if (error.status === 0) {
      return (
        'No fue posible comunicarse '
        + 'con el servidor.'
      );
    }

    if (error.status === 401) {
      return (
        'La sesión venció o no se inició '
        + 'sesión correctamente.'
      );
    }

    if (error.status === 409) {
      return (
        typeof error.error?.detail
          === 'string'
          ? error.error.detail
          : 'El DNI ya está registrado.'
      );
    }

    if (
      typeof error.error?.detail
      === 'string'
    ) {
      return error.error.detail;
    }

    return (
      `No fue posible completar la operación `
      + `(error ${error.status}).`
    );
  }
}
