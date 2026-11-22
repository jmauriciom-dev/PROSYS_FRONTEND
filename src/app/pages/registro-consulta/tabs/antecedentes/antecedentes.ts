import { Component, inject, input } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

// Tres listas que pueden crecer: alergias, enfermedades crónicas y medicación habitual.
export function crearFormAntecedentes(
  fb: FormBuilder,
) {
  return fb.group({
    respiratorios: fb.group({
      neumonia: ['DESCONOCIDO'],
      insuficienciaRespiratoria: ['DESCONOCIDO'],
      epoc: ['DESCONOCIDO'],
      asma: ['DESCONOCIDO'],
    }),

    alergias: fb.array<FormGroup>([]),
    cronicas: fb.array<FormGroup>([]),
    medicacion: fb.array<FormGroup>([]),
  });
}

@Component({
  selector: 'app-antecedentes',
  imports: [ReactiveFormsModule],
  templateUrl: './antecedentes.html',
  styleUrls: ['../tab-comun.css', './antecedentes.css'],
})
export class Antecedentes {
  form = input.required<FormGroup>(); // recibe el grupo "antecedentes" del padre
  private fb = inject(FormBuilder);
  opcionesBinarias = [
  {
    valor: 'DESCONOCIDO',
    texto: 'No registrado',
  },
  {
    valor: 'NO',
    texto: 'No',
  },
  {
    valor: 'SI',
    texto: 'Sí',
  },
];

antecedentesRespiratorios = [
  {
    control: 'neumonia',
    etiqueta: 'Antecedente de neumonía',
  },
  {
    control: 'insuficienciaRespiratoria',
    etiqueta: 'Antecedente de insuficiencia respiratoria',
  },
  {
    control: 'epoc',
    etiqueta: 'Antecedente de EPOC',
  },
  {
    control: 'asma',
    etiqueta: 'Antecedente de asma',
  },
];

  tiposAlergia = [
    { valor: 'medicamento', texto: 'Medicamento' },
    { valor: 'alimento', texto: 'Alimento' },
    { valor: 'ambiental', texto: 'Ambiental (polen, polvo…)' },
    { valor: 'otro', texto: 'Otro' },
  ];
  severidades = [
    { valor: 'leve', texto: 'Leve' },
    { valor: 'moderada', texto: 'Moderada' },
    { valor: 'grave', texto: 'Grave' },
  ];

  // Atajos para leer cada lista desde el HTML
  get alergias() { return this.form().get('alergias') as FormArray; }
  get cronicas() { return this.form().get('cronicas') as FormArray; }
  get medicacion() { return this.form().get('medicacion') as FormArray; }

  agregarAlergia() {
    this.alergias.push(this.fb.group({
      agente: ['', Validators.required],
      tipo: ['medicamento'],
      severidad: ['leve'],
    }));
  }

  agregarCronica() {
    this.cronicas.push(this.fb.group({
      nombre: ['', Validators.required],
      anio: this.fb.control<number | null>(null, [Validators.min(1900), Validators.max(2100)]),
    }));
  }

  agregarMedicacion() {
    this.medicacion.push(this.fb.group({
      nombre: ['', Validators.required],
    }));
  }

  quitar(lista: FormArray, indice: number) {
    lista.removeAt(indice);
  }

  invalido(fila: FormGroup, campo: string): boolean {
    const c = fila.get(campo);
    return !!c && c.invalid && c.touched;
  }
}
