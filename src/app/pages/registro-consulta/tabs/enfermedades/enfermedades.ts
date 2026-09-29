import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormArray, ReactiveFormsModule, FormsModule } from '@angular/forms';

// Catálogo de enfermedades: 14 enfermedades respiratorias con código CIE-10 real
export const CATALOGO_ENFERMEDADES = [
  { id: 1, codigo: 'J00', nombre: 'Nasofaringitis aguda (resfriado común)', categoria: 'ViasAltas' },
  { id: 2, codigo: 'J01', nombre: 'Sinusitis aguda', categoria: 'ViasAltas' },
  { id: 3, codigo: 'J02', nombre: 'Faringitis aguda', categoria: 'ViasAltas' },
  { id: 4, codigo: 'J03', nombre: 'Amigdalitis aguda', categoria: 'ViasAltas' },
  { id: 5, codigo: 'J04', nombre: 'Laringitis y traqueítis agudas', categoria: 'ViasAltas' },
  { id: 6, codigo: 'J06', nombre: 'Infección aguda de vías respiratorias altas', categoria: 'ViasAltas' },
  { id: 7, codigo: 'J09-J11', nombre: 'Gripe (Influenza)', categoria: 'Infecciosa' },
  { id: 8, codigo: 'J12', nombre: 'Neumonía vírica', categoria: 'ViasBajas' },
  { id: 9, codigo: 'J15', nombre: 'Neumonía bacteriana', categoria: 'ViasBajas' },
  { id: 10, codigo: 'J18', nombre: 'Neumonía, microorganismo no especificado', categoria: 'ViasBajas' },
  { id: 11, codigo: 'J20', nombre: 'Bronquitis aguda', categoria: 'ViasBajas' },
  { id: 12, codigo: 'J21', nombre: 'Bronquiolitis aguda', categoria: 'ViasBajas' },
  { id: 13, codigo: 'J44', nombre: 'EPOC', categoria: 'Cronica' },
  { id: 14, codigo: 'J45', nombre: 'Asma', categoria: 'Cronica' },
];

// Función que arma el FormGroup de esta pestaña — la llama el componente padre
export function crearFormEnfermedades(fb: FormBuilder) {
  return fb.group({
    enfermedades: fb.array(
      CATALOGO_ENFERMEDADES.map(e => fb.group({
        id: [e.id],
        codigo: [e.codigo],
        nombre: [e.nombre],
        categoria: [e.categoria],
        seleccionada: [false], // única diferencia funcional: sin intensidad/duración
      }))
    ),
  });
}

@Component({
  selector: 'app-enfermedades',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './enfermedades.html',
  styleUrl: '../tab-comun.css',
})
export class Enfermedades {
  form = input.required<FormGroup>();

  busqueda: string = '';
  categoriaActiva: string = 'Todos';

  get enfermedadesArray(): FormArray {
    return this.form().get('enfermedades') as FormArray;
  }

  get indicesFiltrados(): number[] {
    const controles = this.enfermedadesArray.controls;
    return controles
      .map((_, index) => index)
      .filter(index => {
        const grupo = controles[index] as FormGroup;
        const nombre = grupo.get('nombre')?.value.toLowerCase();
        const codigo = grupo.get('codigo')?.value.toLowerCase();
        const categoria = grupo.get('categoria')?.value;
        const texto = this.busqueda.toLowerCase();
        // Busca coincidencia tanto en el nombre COMO en el código CIE-10
        const coincideBusqueda = nombre.includes(texto) || codigo.includes(texto);
        const coincideCategoria = this.categoriaActiva === 'Todos' || categoria === this.categoriaActiva;
        return coincideBusqueda && coincideCategoria;
      });
  }

  toggleEnfermedad(index: number) {
    const grupo = this.enfermedadesArray.at(index) as FormGroup;
    const actual = grupo.get('seleccionada')?.value;
    grupo.get('seleccionada')?.setValue(!actual);
  }

  cambiarCategoria(categoria: string) {
    this.categoriaActiva = categoria;
  }
}