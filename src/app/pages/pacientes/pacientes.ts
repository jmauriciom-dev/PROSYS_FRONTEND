import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { PacienteForm } from './paciente-form/paciente-form';
import {
  ESTADOS, EstadoPaciente, NuevoPaciente, Paciente, PacientesService, TEXTO_ESTADO,
  calcularEdad, formatoFecha,
} from './pacientes.service';

// Quita tildes y pasa a minúsculas para que "Perez" encuentre "Pérez"
function normalizar(texto: string): string {
  return texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

@Component({
  selector: 'app-pacientes',
  imports: [PacienteForm],
  templateUrl: './pacientes.html',
  styleUrl: './pacientes.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:click)': 'clicFuera($event)', '(document:keydown.escape)': 'panelFiltros.set(false)' },
})
export class Pacientes {
readonly servicio = inject(
  PacientesService,
);

readonly mensaje = signal('');

readonly guardandoPaciente = signal(false);
  readonly errorGuardado = signal('');
  readonly detallePaciente = signal<number | null>(null);
  readonly eliminandoPaciente = signal<number | null>(null);
  readonly errorEliminacion = signal('');
  readonly pacienteEnEdicion = signal<Paciente | null>(null);

  estados = ESTADOS;
  todos = this.servicio.pacientes;
  readonly pacienteDetalle = computed(
    () => this.todos().find((paciente) => paciente.id === this.detallePaciente()),
  );

  constructor() {
  this.servicio.cargarPacientes();
}
  // Estado de la pantalla
  busqueda = signal('');
  estadosFiltro = signal<EstadoPaciente[]>([]); // vacío = sin filtrar por estado
  desde = signal('');
  hasta = signal('');
  panelFiltros = signal(false);
  modalAbierto = signal(false);

  filtrosActivos = computed(
    () => this.estadosFiltro().length + (this.desde() ? 1 : 0) + (this.hasta() ? 1 : 0),
  );

  filtrados = computed(() => {
    const terminos = normalizar(this.busqueda()).split(/\s+/).filter(Boolean);
    const estados = this.estadosFiltro();
    const desde = this.desde();
    const hasta = this.hasta();

    return this.todos().filter((p) => {
      if (estados.length && !estados.includes(p.estado)) return false;
      if (desde && (!p.ultimaConsulta || p.ultimaConsulta < desde)) return false;
      if (hasta && (!p.ultimaConsulta || p.ultimaConsulta > hasta)) return false;

      if (terminos.length) {
        const texto = normalizar(
          [p.nombres, p.apellidos, p.dni, TEXTO_ESTADO[p.estado], calcularEdad(p.fechaNacimiento), formatoFecha(p.ultimaConsulta)].join(' '),
        );
        return terminos.every((t) => texto.includes(t));
      }
      return true;
    });
  });

  // ----- Filtros -----
  alternarEstado(valor: EstadoPaciente, marcado: boolean) {
    this.estadosFiltro.update((l) => (marcado ? [...l, valor] : l.filter((e) => e !== valor)));
  }

  limpiarFiltros() {
    this.estadosFiltro.set([]);
    this.desde.set('');
    this.hasta.set('');
  }

  limpiarTodo() {
    this.busqueda.set('');
    this.limpiarFiltros();
  }

  // Cierra el panel de filtros al hacer clic fuera de él
  clicFuera(evento: MouseEvent) {
    if (!(evento.target as HTMLElement).closest('.filtros-wrap')) this.panelFiltros.set(false);
  }

  abrirFormulario(paciente: Paciente | null = null): void {
    this.pacienteEnEdicion.set(paciente);
    this.errorGuardado.set('');
    this.mensaje.set('');
    this.modalAbierto.set(true);
  }

  cerrarFormulario(): void {
    if (!this.guardandoPaciente()) {
      this.modalAbierto.set(false);
      this.pacienteEnEdicion.set(null);
    }
  }

  guardarPaciente(datos: NuevoPaciente): void {
    if (this.guardandoPaciente()) return;

    const paciente = this.pacienteEnEdicion();
    this.guardandoPaciente.set(true);
    this.errorGuardado.set('');

    const solicitud = paciente
      ? this.servicio.actualizar(paciente, datos)
      : this.servicio.agregar(datos);

    solicitud.subscribe({
      next: () => {
        this.guardandoPaciente.set(false);
        this.cerrarFormulario();
        this.mensaje.set(paciente
          ? 'Paciente actualizado correctamente.'
          : 'Paciente registrado correctamente.');
      },
      error: (error: Error) => {
        this.guardandoPaciente.set(false);
        this.errorGuardado.set(error.message);
      },
    });
  }

  verPaciente(id: number, dialogo: HTMLDialogElement): void {
    this.detallePaciente.set(id);
    dialogo.showModal();
  }

  eliminarPaciente(paciente: Paciente): void {
    if (this.eliminandoPaciente() !== null) return;

    const confirmar = window.confirm(
      '¿Eliminar a ' + paciente.nombres + ' ' + paciente.apellidos + '? Esta acción no se puede deshacer.',
    );
    if (!confirmar) return;

    this.mensaje.set('');
    this.errorEliminacion.set('');
    this.eliminandoPaciente.set(paciente.id);
    this.servicio.eliminar(paciente.id).subscribe({
      next: () => {
        if (this.detallePaciente() === paciente.id) this.detallePaciente.set(null);
        this.eliminandoPaciente.set(null);
        this.mensaje.set('Paciente eliminado correctamente.');
      },
      error: (error: Error) => {
        this.eliminandoPaciente.set(null);
        this.errorEliminacion.set(error.message);
      },
    });
  }


  // ----- Datos para la tabla -----
  edad = (p: Paciente) => calcularEdad(p.fechaNacimiento);
  fecha = formatoFecha;
  textoEstado = (e: EstadoPaciente) => TEXTO_ESTADO[e];
  iniciales = (p: Paciente) => (p.nombres.charAt(0) + p.apellidos.charAt(0)).toUpperCase();
}
