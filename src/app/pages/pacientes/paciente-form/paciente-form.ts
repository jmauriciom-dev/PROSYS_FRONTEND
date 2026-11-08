import {
  Component,
  ElementRef,
  afterNextRender,
  inject,
  output,
  signal,
  viewChild,
} from '@angular/core';

import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';

import {
  ESTADOS,
  SEXOS,
  EstadoPaciente,
  NuevoPaciente,
  PacientesService,
  SexoPaciente,
  hoyISO,
} from '../pacientes.service';


const TAMANO_MAX_FOTO = (
  2 * 1024 * 1024
);

const TIPOS_FOTO = [
  'image/jpeg',
  'image/png',
  'image/webp',
];


@Component({
  selector: 'app-paciente-form',
  imports: [
    ReactiveFormsModule,
  ],
  templateUrl: './paciente-form.html',
  styleUrl: './paciente-form.css',
  host: {
    '(document:keydown.escape)':
      'cerrar.emit()',
  },
})
export class PacienteForm {
  private readonly fb = inject(
    FormBuilder,
  );

  private readonly servicio = inject(
    PacientesService,
  );


  // ===================================================
  // EVENTOS DEL COMPONENTE
  // ===================================================

  readonly cerrar = output<void>();

  readonly guardar = output<NuevoPaciente>();


  // ===================================================
  // CATÁLOGOS Y ESTADO
  // ===================================================

  readonly estados = ESTADOS;

  readonly sexos = SEXOS;

  readonly hoy = hoyISO();

  readonly foto = signal<string | null>(
    null,
  );

  readonly errorFoto = signal('');

  readonly intentoGuardar = signal(false);

  readonly primerCampo = viewChild<
    ElementRef<HTMLInputElement>
  >('primerCampo');


  // ===================================================
  // VALIDACIONES PERSONALIZADAS
  // ===================================================

  private readonly dniUnico = (
    control: AbstractControl,
  ): ValidationErrors | null => {
    const dni = String(
      control.value ?? '',
    ).trim();

    if (
      dni
      && this.servicio.existeDni(dni)
    ) {
      return {
        duplicado: true,
      };
    }

    return null;
  };


  private readonly fechaPasada = (
    control: AbstractControl,
  ): ValidationErrors | null => {
    const fecha = String(
      control.value ?? '',
    );

    if (
      fecha
      && (
        fecha > this.hoy
        || fecha < '1900-01-01'
      )
    ) {
      return {
        fechaInvalida: true,
      };
    }

    return null;
  };


  private readonly soloLetras = (
    Validators.pattern(
      /^[\p{L}][\p{L}' -]*$/u,
    )
  );


  // ===================================================
  // FORMULARIO
  // ===================================================

  readonly form = this.fb.nonNullable.group({
    nombres: [
      '',
      [
        Validators.required,
        this.soloLetras,
      ],
    ],

    apellidos: [
      '',
      [
        Validators.required,
        this.soloLetras,
      ],
    ],

    dni: [
      '',
      [
        Validators.required,
        Validators.pattern(
          /^\d{8}$/,
        ),
        this.dniUnico,
      ],
    ],

    celular: [
      '',
      [
        Validators.pattern(
          /^9\d{8}$/,
        ),
      ],
    ],

    fechaNacimiento: [
      '',
      [
        Validators.required,
        this.fechaPasada,
      ],
    ],

    sexo: [
      '',
      [
        Validators.required,
      ],
    ],

    /*
     * Estado todavía es un dato visual.
     * La tabla paciente aún no lo almacena.
     */
    estado: [
      '',
      [
        Validators.required,
      ],
    ],

    /*
     * Última consulta se conservará
     * temporalmente en la interfaz.
     */
    ultimaConsulta: [
      '',
      [
        this.fechaPasada,
      ],
    ],
  });


  constructor() {
    afterNextRender(
      () => {
        this.primerCampo()
          ?.nativeElement
          .focus();
      },
    );
  }


  // ===================================================
  // MENSAJES DE VALIDACIÓN
  // ===================================================

  error(
    campo: keyof typeof this.form.controls,
  ): string {
    const control = (
      this.form.controls[campo]
    );

    if (
      !this.intentoGuardar()
      || control.valid
    ) {
      return '';
    }

    if (control.hasError('required')) {
      return 'Campo obligatorio';
    }

    if (control.hasError('duplicado')) {
      return (
        'Ya existe un paciente con este DNI'
      );
    }

    if (
      control.hasError('fechaInvalida')
    ) {
      return 'Fecha no válida';
    }

    if (campo === 'dni') {
      return (
        'El DNI debe tener exactamente '
        + '8 dígitos'
      );
    }

    if (campo === 'celular') {
      return (
        'El celular debe tener 9 dígitos '
        + 'y comenzar con 9'
      );
    }

    if (
      campo === 'nombres'
      || campo === 'apellidos'
    ) {
      return (
        'Solo se permiten letras, espacios, '
        + 'apóstrofes y guiones'
      );
    }

    return 'Valor no válido';
  }


  // ===================================================
  // CAMPOS NUMÉRICOS
  // ===================================================

  soloDigitosDni(
    evento: Event,
  ): void {
    const input = (
      evento.target as HTMLInputElement
    );

    const valorLimpio = (
      input.value
        .replace(/\D/g, '')
        .slice(0, 8)
    );

    input.value = valorLimpio;

    this.form.controls.dni.setValue(
      valorLimpio,
    );
  }


  soloDigitosCelular(
    evento: Event,
  ): void {
    const input = (
      evento.target as HTMLInputElement
    );

    const valorLimpio = (
      input.value
        .replace(/\D/g, '')
        .slice(0, 9)
    );

    input.value = valorLimpio;

    this.form.controls.celular.setValue(
      valorLimpio,
    );
  }


  // ===================================================
  // FOTO
  // ===================================================

  elegirFoto(
    evento: Event,
  ): void {
    const entrada = (
      evento.target as HTMLInputElement
    );

    const archivo = entrada.files?.[0];

    /*
     * Permite seleccionar nuevamente
     * el mismo archivo.
     */
    entrada.value = '';

    if (!archivo) {
      return;
    }

    if (
      !TIPOS_FOTO.includes(
        archivo.type,
      )
    ) {
      this.errorFoto.set(
        'Usa una imagen JPG, PNG o WEBP.',
      );

      return;
    }

    if (
      archivo.size > TAMANO_MAX_FOTO
    ) {
      this.errorFoto.set(
        'La imagen supera los 2 MB.',
      );

      return;
    }

    this.errorFoto.set('');

    const lector = new FileReader();

    lector.onload = () => {
      this.foto.set(
        lector.result as string,
      );
    };

    lector.readAsDataURL(
      archivo,
    );
  }


  quitarFoto(
    evento: Event,
  ): void {
    evento.stopPropagation();

    this.foto.set(null);
    this.errorFoto.set('');
  }


  // ===================================================
  // GUARDAR
  // ===================================================

  guardarPaciente(): void {
    this.intentoGuardar.set(true);

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const valores = (
      this.form.getRawValue()
    );

    this.guardar.emit({
      nombres:
        valores.nombres.trim(),

      apellidos:
        valores.apellidos.trim(),

      dni:
        valores.dni.trim(),

      celular:
        valores.celular.trim()
        || null,

      fechaNacimiento:
        valores.fechaNacimiento,

      sexo:
        valores.sexo as SexoPaciente,

      estado:
        valores.estado as EstadoPaciente,

      ultimaConsulta:
        valores.ultimaConsulta
        || null,

      foto:
        this.foto(),
    });
  }
}
