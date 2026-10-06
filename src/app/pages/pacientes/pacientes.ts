import { Component, computed, inject, signal } from '@angular/core';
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
  host: { '(document:click)': 'clicFuera($event)', '(document:keydown.escape)': 'panelFiltros.set(false)' },
})
export class Pacientes {
  private servicio = inject(PacientesService);

  estados = ESTADOS;
  todos = this.servicio.pacientes;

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

  // ----- Nuevo paciente -----
  guardarPaciente(datos: NuevoPaciente) {
    this.servicio.agregar(datos);
    this.modalAbierto.set(false);
  }

  // ----- Datos para la tabla -----
  edad = (p: Paciente) => calcularEdad(p.fechaNacimiento);
  fecha = formatoFecha;
  textoEstado = (e: EstadoPaciente) => TEXTO_ESTADO[e];
  iniciales = (p: Paciente) => (p.nombres.charAt(0) + p.apellidos.charAt(0)).toUpperCase();
}
