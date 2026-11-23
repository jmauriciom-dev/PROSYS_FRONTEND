import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';

type IdParte =
  | 'nariz'
  | 'laringe'
  | 'traquea'
  | 'bronquios'
  | 'bronquiolos'
  | 'alveolos'
  | 'pulmones'
  | 'diafragma';

interface ParteRespiratoria {
  id: IdParte;
  nombre: string;
  numero: string;
  sistema: string;
  funcion: string;
  recorrido: string;
}

const PARTES: readonly ParteRespiratoria[] = [
  {
    id: 'nariz',
    nombre: 'Nariz y cavidad nasal',
    numero: '01',
    sistema: 'Entrada de aire',
    funcion:
      'Permiten la entrada del aire y ayudan a calentarlo, humedecerlo y filtrar partículas.',
    recorrido: 'El aire pasa hacia la faringe y después continúa hacia la laringe.',
  },
  {
    id: 'laringe',
    nombre: 'Laringe',
    numero: '02',
    sistema: 'Vía aérea superior',
    funcion: 'Conduce el aire hacia la tráquea. También contiene las cuerdas vocales.',
    recorrido: 'Se encuentra entre la faringe y la tráquea.',
  },
  {
    id: 'traquea',
    nombre: 'Tráquea',
    numero: '03',
    sistema: 'Vía de conducción',
    funcion: 'Transporta el aire desde la laringe hasta los dos bronquios principales.',
    recorrido: 'Sus anillos de cartílago ayudan a mantener abierta la vía aérea.',
  },
  {
    id: 'bronquios',
    nombre: 'Bronquios',
    numero: '04',
    sistema: 'Distribución del aire',
    funcion:
      'Llevan el aire desde la tráquea hacia cada pulmón y se ramifican en vías más pequeñas.',
    recorrido: 'Cada bronquio principal entra en un pulmón y se divide sucesivamente.',
  },
  {
    id: 'bronquiolos',
    nombre: 'Bronquiolos',
    numero: '05',
    sistema: 'Ramas finas',
    funcion: 'Son conductos pequeños que distribuyen el aire hacia los sacos alveolares.',
    recorrido: 'Nacen de las ramificaciones bronquiales dentro de los pulmones.',
  },
  {
    id: 'alveolos',
    nombre: 'Alvéolos',
    numero: '06',
    sistema: 'Intercambio gaseoso',
    funcion:
      'Son pequeños sacos donde el oxígeno pasa a la sangre y el dióxido de carbono sale de ella.',
    recorrido: 'Se encuentran al final de los bronquiolos y están rodeados de capilares.',
  },
  {
    id: 'pulmones',
    nombre: 'Pulmones',
    numero: '07',
    sistema: 'Órganos respiratorios',
    funcion:
      'Alojan las vías aéreas, los alvéolos y los vasos donde se realiza el intercambio gaseoso.',
    recorrido: 'El pulmón derecho tiene tres lóbulos y el izquierdo dos.',
  },
  {
    id: 'diafragma',
    nombre: 'Diafragma',
    numero: '08',
    sistema: 'Músculo respiratorio',
    funcion:
      'Es el principal músculo de la respiración; al contraerse desciende y facilita la entrada de aire.',
    recorrido: 'Se sitúa debajo de los pulmones y separa el tórax del abdomen.',
  },
];

// Coordenadas sobre la ilustración torácica de 1255 × 1255 px.
// La nariz se consulta desde la lista: no aparece en este recorte.
const PUNTOS: readonly { id: IdParte; nombre: string; x: number; y: number; clave: string }[] = [
  { id: 'laringe', nombre: 'Laringe', x: 625, y: 102, clave: 'laringe' },
  { id: 'traquea', nombre: 'Tráquea', x: 625, y: 350, clave: 'traquea' },
  { id: 'bronquios', nombre: 'Bronquios', x: 625, y: 605, clave: 'bronquios' },
  { id: 'bronquiolos', nombre: 'Bronquiolos', x: 875, y: 735, clave: 'bronquiolos' },
  { id: 'alveolos', nombre: 'Alvéolos (detalle microscópico)', x: 370, y: 870, clave: 'alveolos' },
  { id: 'pulmones', nombre: 'Pulmones', x: 350, y: 525, clave: 'pulmon-izquierdo' },
  { id: 'pulmones', nombre: 'Pulmones', x: 905, y: 525, clave: 'pulmon-derecho' },
  { id: 'diafragma', nombre: 'Diafragma (bajo los pulmones)', x: 625, y: 1135, clave: 'diafragma' },
];

@Component({
  selector: 'app-anatomia-respiratoria',
  templateUrl: './anatomia-respiratoria.html',
  styleUrl: './anatomia-respiratoria.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AnatomiaRespiratoria {
  protected readonly partes = PARTES;
  protected readonly puntos = PUNTOS;
  protected readonly idActivo = signal<IdParte>('pulmones');
  protected readonly seleccionada = computed(() =>
    PARTES.find((parte) => parte.id === this.idActivo())!,
  );

  protected seleccionar(id: IdParte): void {
    this.idActivo.set(id);
  }
}
