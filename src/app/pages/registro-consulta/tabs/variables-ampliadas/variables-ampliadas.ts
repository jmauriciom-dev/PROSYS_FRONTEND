import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
  signal,
} from '@angular/core';
import type {
  DatosBasicosConsulta,
  EstadoVariableAmpliada,
} from '../../../../core/models/diagnostico';
import {
  CATALOGO_VARIABLES_AMPLIADAS,
  DefinicionVariableAmpliada,
  IdSeccionVariableAmpliada,
  MODELOS_EXPERIMENTALES_CATALOGO,
  RegistroVariablesAmpliadas,
  SECCIONES_VARIABLES_AMPLIADAS,
  calcularResumenCompletitudModelos,
  variableTieneDatoValido,
} from '../../../../core/utils/variables-ampliadas';

@Component({
  selector: 'app-variables-ampliadas',
  standalone: true,
  imports: [],
  templateUrl: './variables-ampliadas.html',
  styleUrl: './variables-ampliadas.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VariablesAmpliadasTab {
  readonly estado = input.required<RegistroVariablesAmpliadas>();
  readonly datosBasicos = input<DatosBasicosConsulta | null>(null);

  readonly estadoChange = output<RegistroVariablesAmpliadas>();

  readonly secciones = SECCIONES_VARIABLES_AMPLIADAS;
  readonly modelosCatalogo = MODELOS_EXPERIMENTALES_CATALOGO;
  readonly modeloEnfoque = signal<string>('todos');
  readonly seccionesAbiertas = signal<Record<IdSeccionVariableAmpliada, boolean>>({
    sintomas_respiratorios: true,
    caracteristicas_duracion: false,
    antecedentes_riesgo: false,
    examen_respiratorio: false,
    pruebas_auxiliares: false,
    variables_criticas: false,
  });

  readonly resumenModelos = computed(() =>
    calcularResumenCompletitudModelos(this.estado(), this.datosBasicos()),
  );

  readonly conteoEstados = computed(() => {
    const valores = Object.values(this.estado());
    let registrados = 0;
    let noPresentes = 0;
    let noDisponibles = 0;
    let noEvaluados = 0;

    for (const item of valores) {
      if (item.estado === 'valor_registrado' && item.valor) {
        registrados += 1;
      } else if (item.estado === 'no_presente') {
        noPresentes += 1;
      } else if (item.estado === 'no_disponible') {
        noDisponibles += 1;
      } else {
        noEvaluados += 1;
      }
    }

    return {
      registrados,
      noPresentes,
      noDisponibles,
      noEvaluados,
      total: CATALOGO_VARIABLES_AMPLIADAS.length,
    };
  });

  readonly resumenSecciones = computed(() => {
    const reg = this.estado();
    const enfoque = this.modeloEnfoque();

    return this.secciones.map((sec) => {
      const varsSeccion = CATALOGO_VARIABLES_AMPLIADAS.filter((v) => {
        if (v.seccion !== sec.id) {
          return false;
        }
        if (enfoque !== 'todos' && !v.compartida && !v.modelosAsociados.includes(enfoque)) {
          return false;
        }
        return true;
      });

      const compartidas = varsSeccion.filter((v) => v.compartida);
      const especificas = varsSeccion.filter((v) => !v.compartida);
      const completas = varsSeccion.filter((v) => variableTieneDatoValido(reg[v.clave])).length;

      return {
        ...sec,
        compartidas,
        especificas,
        total: varsSeccion.length,
        completas,
      };
    });
  });

  alternarSeccion(id: IdSeccionVariableAmpliada): void {
    this.seccionesAbiertas.update((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  }

  cambiarEstadoVariable(
    variable: DefinicionVariableAmpliada,
    nuevoEstado: EstadoVariableAmpliada,
  ): void {
    const actual = this.estado();
    const previo = actual[variable.clave];
    let nuevoValor: string | null = null;

    if (nuevoEstado === 'valor_registrado') {
      const candidato = previo?.valor;
      const opcionDefault = variable.opciones[0]?.valor ?? null;
      nuevoValor = candidato && variable.opciones.some((o) => o.valor === candidato)
        ? candidato
        : opcionDefault;
    }

    this.estadoChange.emit({
      ...actual,
      [variable.clave]: {
        estado: nuevoEstado,
        valor: nuevoValor,
      },
    });
  }

  cambiarValorVariable(variable: DefinicionVariableAmpliada, valor: string): void {
    const actual = this.estado();
    this.estadoChange.emit({
      ...actual,
      [variable.clave]: {
        estado: valor ? 'valor_registrado' : 'no_evaluado',
        valor: valor || null,
      },
    });
  }

  estadoVariable(clave: string): EstadoVariableAmpliada {
    return this.estado()[clave]?.estado ?? 'no_evaluado';
  }

  valorVariable(clave: string): string {
    return this.estado()[clave]?.valor ?? '';
  }

  nombreModeloPorId(id: string): string {
    return this.modelosCatalogo.find((m) => m.modeloId === id)?.nombre ?? id;
  }

  etiquetasModelos(modelos: readonly string[]): string {
    return modelos.map((m) => this.nombreModeloPorId(m)).join(' · ');
  }
}
