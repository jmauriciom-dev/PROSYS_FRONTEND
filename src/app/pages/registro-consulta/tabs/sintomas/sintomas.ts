import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormArray, ReactiveFormsModule, FormsModule } from '@angular/forms';

// Catálogo de síntomas: datos de prueba, validados con fuentes médicas
export const CATALOGO_SINTOMAS = [
  { id: 1, nombre: 'Tos seca', categoria: 'Respiratorio' },
  { id: 2, nombre: 'Tos con flema (productiva)', categoria: 'Respiratorio' },
  { id: 3, nombre: 'Disnea (dificultad para respirar)', categoria: 'Respiratorio' },
  { id: 4, nombre: 'Sibilancias (silbido al respirar)', categoria: 'Respiratorio' },
  { id: 5, nombre: 'Dolor torácico al respirar/toser', categoria: 'Respiratorio' },
  { id: 6, nombre: 'Congestión / goteo nasal', categoria: 'Respiratorio' },
  { id: 7, nombre: 'Dolor de garganta', categoria: 'Respiratorio' },
  { id: 8, nombre: 'Ronquera / afonía', categoria: 'Respiratorio' },
  { id: 9, nombre: 'Estornudos frecuentes', categoria: 'Respiratorio' },
  { id: 10, nombre: 'Respiración rápida (taquipnea)', categoria: 'Respiratorio' },
  { id: 11, nombre: 'Fiebre', categoria: 'Sistemico' },
  { id: 12, nombre: 'Escalofríos', categoria: 'Sistemico' },
  { id: 13, nombre: 'Fatiga / malestar general', categoria: 'Sistemico' },
  { id: 14, nombre: 'Dolor muscular (mialgia)', categoria: 'Sistemico' },
  { id: 15, nombre: 'Dolor de cabeza', categoria: 'Sistemico' },
  { id: 16, nombre: 'Pérdida de apetito', categoria: 'Sistemico' },
];

// Función que arma el FormGroup de esta pestaña — la llama el componente padre
export function crearFormSintomas(fb: FormBuilder) {
  return fb.group({
    sintomas: fb.array(
      CATALOGO_SINTOMAS.map(s => fb.group({
        id: [s.id],
        nombre: [s.nombre],
        categoria: [s.categoria],
        presente: fb.control<boolean | null>(null),
        intensidad: ['Leve'],
        duracionDias: fb.control<number | null>(null),
      }))
    ),
  });
}

@Component({
  selector: 'app-sintomas',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './sintomas.html',
  styleUrls: ['../tab-comun.css', './sintomas.css'],
})
export class Sintomas {
  form = input.required<FormGroup>();

  busqueda: string = '';
  categoriaActiva: string = 'Todos';

  get sintomasArray(): FormArray {
    return this.form().get('sintomas') as FormArray;
  }

  get indicesFiltrados(): number[] {
    const controles = this.sintomasArray.controls;
    return controles
      .map((_, index) => index)
      .filter(index => {
        const grupo = controles[index] as FormGroup;
        const nombre = grupo.get('nombre')?.value.toLowerCase();
        const categoria = grupo.get('categoria')?.value;
        const coincideBusqueda = nombre.includes(this.busqueda.toLowerCase());
        const coincideCategoria = this.categoriaActiva === 'Todos' || categoria === this.categoriaActiva;
        return coincideBusqueda && coincideCategoria;
      });
  }

  marcarSintoma(index: number, valor: boolean | null) {
    const grupo = this.sintomasArray.at(index) as FormGroup;
    grupo.get('presente')?.setValue(valor);
  }

  cambiarCategoria(categoria: string) {
    this.categoriaActiva = categoria;
  }
}
