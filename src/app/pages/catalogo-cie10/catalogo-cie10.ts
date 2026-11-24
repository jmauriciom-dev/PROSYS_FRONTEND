import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';

type Grupo = 'Infecciosas' | 'Crónicas' | 'Críticas' | 'Otras';
type EstadoModelo = 'integrado' | 'experimental';

interface Afeccion {
  id: string;
  nombre: string;
  codigo: string;
  codigoOms: string;
  grupo: Grupo;
  estado: EstadoModelo;
  zona: string;
  descripcion: string;
  manifestaciones: string[];
}

// Alcance de esta página: cuatro modelos principales y diez experimentales.
// Los códigos de intervalo representan familias; no sustituyen la codificación clínica detallada.
export const AFECCIONES_RESPIRATORIAS: readonly Afeccion[] = [
  { id: 'neumonia', nombre: 'Neumonía', codigo: 'J12–J18', codigoOms: 'J18', grupo: 'Infecciosas', estado: 'integrado', zona: 'Tejido pulmonar', descripcion: 'Infección que inflama el tejido de uno o ambos pulmones. La causa puede ser viral, bacteriana u otra.', manifestaciones: ['Tos', 'Fiebre', 'Dificultad para respirar'] },
  { id: 'insuficiencia-respiratoria', nombre: 'Insuficiencia respiratoria', codigo: 'J96', codigoOms: 'J96', grupo: 'Críticas', estado: 'integrado', zona: 'Función respiratoria', descripcion: 'Situación en la que el aparato respiratorio no logra mantener adecuadamente el intercambio de oxígeno y dióxido de carbono.', manifestaciones: ['Dificultad respiratoria', 'Oxigenación alterada', 'Cansancio intenso'] },
  { id: 'epoc', nombre: 'EPOC', codigo: 'J44', codigoOms: 'J44', grupo: 'Crónicas', estado: 'integrado', zona: 'Bronquios y pulmones', descripcion: 'Enfermedad pulmonar obstructiva crónica que dificulta el paso del aire y limita la respiración.', manifestaciones: ['Falta de aire', 'Tos persistente', 'Expectoración'] },
  { id: 'asma', nombre: 'Asma', codigo: 'J45', codigoOms: 'J45', grupo: 'Crónicas', estado: 'integrado', zona: 'Vías respiratorias', descripcion: 'Inflamación crónica de las vías respiratorias que puede causar episodios de estrechamiento y dificultad para respirar.', manifestaciones: ['Sibilancias', 'Tos', 'Opresión en el pecho'] },
  { id: 'bronquitis-aguda', nombre: 'Bronquitis aguda', codigo: 'J20', codigoOms: 'J20', grupo: 'Infecciosas', estado: 'experimental', zona: 'Bronquios', descripcion: 'Inflamación de los bronquios de aparición reciente, con frecuencia asociada a una infección respiratoria.', manifestaciones: ['Tos', 'Mucosidad', 'Molestia torácica'] },
  { id: 'influenza', nombre: 'Influenza', codigo: 'J09–J11', codigoOms: 'J10', grupo: 'Infecciosas', estado: 'experimental', zona: 'Vías respiratorias', descripcion: 'Infección causada por virus de la influenza que afecta el aparato respiratorio y puede variar en gravedad.', manifestaciones: ['Fiebre', 'Tos', 'Dolor muscular'] },
  { id: 'covid-19', nombre: 'COVID-19', codigo: 'U07.1', codigoOms: 'U07.1', grupo: 'Infecciosas', estado: 'experimental', zona: 'Aparato respiratorio', descripcion: 'Enfermedad causada por el virus SARS-CoV-2. Sus manifestaciones pueden ir de leves a graves.', manifestaciones: ['Tos', 'Fiebre', 'Dificultad respiratoria'] },
  { id: 'tuberculosis-pulmonar', nombre: 'Tuberculosis pulmonar', codigo: 'A15–A16', codigoOms: 'A15', grupo: 'Infecciosas', estado: 'experimental', zona: 'Pulmones', descripcion: 'Infección bacteriana que afecta principalmente los pulmones. La clasificación precisa depende de la confirmación del caso.', manifestaciones: ['Tos persistente', 'Fiebre', 'Pérdida de peso'] },
  { id: 'bronquiectasias', nombre: 'Bronquiectasias', codigo: 'J47', codigoOms: 'J47', grupo: 'Crónicas', estado: 'experimental', zona: 'Bronquios', descripcion: 'Dilatación permanente de los bronquios que puede favorecer acumulación de moco e infecciones repetidas.', manifestaciones: ['Tos crónica', 'Expectoración', 'Infecciones recurrentes'] },
  { id: 'derrame-pleural', nombre: 'Derrame pleural', codigo: 'J90', codigoOms: 'J90', grupo: 'Otras', estado: 'experimental', zona: 'Pleura', descripcion: 'Acumulación de líquido entre las capas de la pleura que rodean los pulmones.', manifestaciones: ['Falta de aire', 'Dolor torácico', 'Tos'] },
  { id: 'fibrosis-pulmonar', nombre: 'Fibrosis pulmonar', codigo: 'J84.1', codigoOms: 'J84.1', grupo: 'Crónicas', estado: 'experimental', zona: 'Tejido pulmonar', descripcion: 'Cicatrización del tejido pulmonar que dificulta la expansión de los pulmones y el intercambio de gases.', manifestaciones: ['Falta de aire progresiva', 'Tos seca', 'Fatiga'] },
  { id: 'embolia-pulmonar', nombre: 'Embolia pulmonar', codigo: 'I26', codigoOms: 'I26', grupo: 'Críticas', estado: 'experimental', zona: 'Vasos pulmonares', descripcion: 'Obstrucción de una arteria pulmonar, habitualmente por un coágulo que viaja desde otra parte del cuerpo.', manifestaciones: ['Falta de aire súbita', 'Dolor torácico', 'Pulso acelerado'] },
  { id: 'cancer-pulmon', nombre: 'Cáncer de pulmón', codigo: 'C34', codigoOms: 'C34', grupo: 'Otras', estado: 'experimental', zona: 'Pulmones', descripcion: 'Crecimiento anormal de células malignas en el pulmón o los bronquios.', manifestaciones: ['Tos persistente', 'Pérdida de peso', 'Dificultad respiratoria'] },
  { id: 'sdra', nombre: 'Síndrome de dificultad respiratoria aguda', codigo: 'J80', codigoOms: 'J80', grupo: 'Críticas', estado: 'experimental', zona: 'Alvéolos', descripcion: 'Lesión pulmonar grave de inicio rápido que altera el paso de oxígeno a la sangre.', manifestaciones: ['Dificultad respiratoria intensa', 'Oxigenación baja', 'Respiración rápida'] },
];

function normalizar(valor: string): string {
  return valor.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

@Component({
  selector: 'app-catalogo-cie10',
  imports: [NgTemplateOutlet],
  templateUrl: './catalogo-cie10.html',
  styleUrl: './catalogo-cie10.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CatalogoCie10 {
  protected readonly grupos: readonly ('Todas' | Grupo)[] = ['Todas', 'Infecciosas', 'Crónicas', 'Críticas', 'Otras'];
  protected readonly busqueda = signal('');
  protected readonly grupo = signal<'Todas' | Grupo>('Todas');
  protected readonly estado = signal<'todos' | EstadoModelo>('todos');
  protected readonly idSeleccionado = signal<string | null>(null);
  protected readonly idInlineOculto = signal<string | null>(null);
  protected readonly afecciones = AFECCIONES_RESPIRATORIAS;
  protected readonly integrados = AFECCIONES_RESPIRATORIAS.filter((afeccion) => afeccion.estado === 'integrado').length;
  protected readonly filtradas = computed(() => {
    const texto = normalizar(this.busqueda().trim());
    return this.afecciones.filter((afeccion) =>
      (this.grupo() === 'Todas' || afeccion.grupo === this.grupo())
      && (this.estado() === 'todos' || afeccion.estado === this.estado())
      && (!texto || normalizar(`${afeccion.nombre} ${afeccion.codigo} ${afeccion.zona}`).includes(texto)),
    );
  });
  protected readonly seleccionada = computed(() =>
    this.filtradas().find((afeccion) => afeccion.id === this.idSeleccionado()) ?? this.filtradas()[0] ?? null,
  );

  protected seleccionar(id: string): void {
    if (this.seleccionada()?.id === id) {
      this.idInlineOculto.update((oculto) => (oculto === id ? null : id));
      return;
    }
    this.idSeleccionado.set(id);
    this.idInlineOculto.set(null);
  }

  protected limpiar(): void {
    this.busqueda.set('');
    this.grupo.set('Todas');
    this.estado.set('todos');
    this.idSeleccionado.set(null);
    this.idInlineOculto.set(null);
  }

  protected enlaceOms(codigo: string): string {
    return `https://icd.who.int/browse10/2019/en/GetConcept?ConceptId=${encodeURIComponent(codigo)}`;
  }
}
