import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, UrlTree, provideRouter } from '@angular/router';
import { Observable, firstValueFrom, of } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { AuthService } from '../../core/auth.service';
import type { RespuestaEvaluacionAmpliada } from '../../core/models/diagnostico';
import { personalClinicoGuard } from '../../core/role.guard';
import { DiagnosticoService } from '../../core/services/diagnostico.service';
import { ResultadoDiagnosticoService } from '../../core/services/resultado-diagnostico.service';
import {
  Paciente,
  PacientesService,
} from '../pacientes/pacientes.service';
import { RegistroConsulta } from './registro-consulta';

const PACIENTES_MOCK: Paciente[] = [
  {
    id: 1,
    dni: '12345678',
    nombres: 'Elena',
    apellidos: 'Rojas',
    fechaNacimiento: '1970-04-10',
    sexo: 'F',
    celular: '999111222',
    estado: 'recuperacion',
    ultimaConsulta: null,
    foto: null,
  },
  {
    id: 2,
    dni: '87654321',
    nombres: 'Marco',
    apellidos: 'Salazar',
    fechaNacimiento: '1985-09-22',
    sexo: 'M',
    celular: '999333444',
    estado: 'recuperacion',
    ultimaConsulta: null,
    foto: null,
  },
];

function crearRespuestaAmpliadaMock(): RespuestaEvaluacionAmpliada {
  return {
    clinicos: [],
    evaluacion_clinica: {
      sistema: 'ProSys Respiratorio',
      version: '1.0.0',
      tipo_resultado: 'Probabilidades independientes multi-etiqueta',
      resultados: {},
      ranking_probabilistico: [
        { enfermedad: 'neumonia', probabilidad_porcentaje: 71.4, senal_probabilistica_positiva: true },
      ],
      cantidad_modelos_evaluados: 4,
      advertencia: 'Apoyo clínico.',
    },
    experimentales_en_mejora: Array.from({ length: 12 }, (_, idx) => ({
      modelo_id: `modelo_${idx + 1}`,
      nombre: `Modelo ${idx + 1}`,
      probabilidad: 0.42,
      probabilidad_porcentaje: 42.0,
      estado: 'EXPERIMENTAL_EN_MEJORA',
      evidencias_utilizadas: {},
      evidencias_faltantes: [],
      evidencias_descartadas: [],
      completitud_evidencias: 0.85,
      completitud_porcentaje: 85,
      nivel_completitud: 'interpretable',
      resultado_interpretable: true,
      advertencias: [],
      explicacion_breve: 'Evaluación experimental.',
    })),
    cobertura: {
      clinicos_ejecutados: 4,
      experimentales_ejecutados: 12,
      total_modelos_ejecutados: 16,
    },
    advertencia_especialista: 'Resultados experimentales en mejora.',
  };
}

describe('RegistroConsulta (reorganización clínica de 5 pestañas)', () => {
  let evaluarAmpliadoMock: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    sessionStorage.clear();
    evaluarAmpliadoMock = vi.fn().mockReturnValue(of(crearRespuestaAmpliadaMock()));

    await TestBed.configureTestingModule({
      imports: [RegistroConsulta],
      providers: [
        provideRouter([]),
        {
          provide: PacientesService,
          useValue: {
            pacientes: signal(PACIENTES_MOCK),
            cargando: signal(false),
            cargarPacientes: vi.fn(),
          },
        },
        {
          provide: DiagnosticoService,
          useValue: {
            evaluarAmpliado: evaluarAmpliadoMock,
          },
        },
      ],
    }).compileComponents();
  });

  it('elimina Variables ampliadas y muestra exactamente las 5 pestañas en el orden clínico definido', () => {
    const fixture = TestBed.createComponent(RegistroConsulta);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const botonesPestanas = Array.from(el.querySelectorAll('nav.pestanas button.pestana')).map(
      (b) => b.textContent?.trim(),
    );

    expect(botonesPestanas).toEqual([
      'Signos vitales',
      'Antecedentes',
      'Síntomas',
      'Examen y pruebas',
      'Enfermedades',
    ]);
    expect(el.textContent).not.toContain('Variables ampliadas');
    expect(el.textContent).toContain('Completitud de modelos en mejora');
  });

  it('integra parámetros respiratorios avanzados en Signos vitales, calcula PaO2/FiO2 y valida rangos sin convertir vacío en 0', () => {
    const fixture = TestBed.createComponent(RegistroConsulta);
    const comp = fixture.componentInstance;
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const btnAvanzados = el.querySelector('.avanzados-toggle') as HTMLButtonElement;
    expect(btnAvanzados).toBeTruthy();
    btnAvanzados.click();
    fixture.detectChanges();

    const inputPao2 = el.querySelector('#sv-pao2') as HTMLInputElement;
    const inputFio2 = el.querySelector('#sv-fio2') as HTMLInputElement;
    expect(inputPao2).toBeTruthy();
    expect(inputFio2).toBeTruthy();

    // Ingreso válido calcula PaO2/FiO2 automáticamente
    inputPao2.value = '60';
    inputPao2.dispatchEvent(new Event('input'));
    inputFio2.value = '50';
    inputFio2.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(comp.variablesAmpliadas()['pao2_cat'].valor).toBe('<=60');
    expect(comp.variablesAmpliadas()['fio2_cat'].valor).toBe('0.41-0.60');
    expect(comp.variablesAmpliadas()['relacion_pao2_fio2_cat'].valor).toBe('101-200');
    expect(comp.variablesAmpliadas()['relacion_pao2_fio2_cat'].detalle?.valorNumerico).toBe(120);

    // Vaciar PaO2 no se convierte en cero
    inputPao2.value = '';
    inputPao2.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(comp.variablesAmpliadas()['pao2_cat']).toEqual({
      estado: 'no_evaluado',
      valor: null,
      detalle: null,
    });

    // Fuera de rango muestra validación y bloquea guardado
    inputPao2.value = '900';
    inputPao2.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    comp.guardarSeccion();
    fixture.detectChanges();
    expect(comp.seccionGuardada('signosVitales')).toBe(false);
    expect(el.textContent).toContain('Valor orientativo entre 20 y 700 mmHg');
  });

  it('habilita paquetes-año en Antecedentes solo con tabaquismo anterior o actual sin asumir 0 si no se evalúa', () => {
    const fixture = TestBed.createComponent(RegistroConsulta);
    const comp = fixture.componentInstance;
    comp.pestanaActiva.set('antecedentes');
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const inputPaquetes = el.querySelector('#ant-paquetes-anio') as HTMLInputElement;
    const selectTabaco = el.querySelector('#ant-tabaquismo') as HTMLSelectElement;

    expect(inputPaquetes.disabled).toBe(true);
    expect(comp.variablesAmpliadas()['paquetes_anio_cat'].estado).toBe('no_evaluado');

    selectTabaco.value = 'ACTIVO';
    selectTabaco.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    expect(inputPaquetes.disabled).toBe(false);
    inputPaquetes.value = '30';
    inputPaquetes.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(comp.variablesAmpliadas()['paquetes_anio_cat'].valor).toBe('20-39');
  });

  it('agrupa Tos y sus características en una única tarjeta en Síntomas y seleccionar Enfermedades no inventa evidencias', () => {
    const fixture = TestBed.createComponent(RegistroConsulta);
    const comp = fixture.componentInstance;
    comp.pestanaActiva.set('sintomas');
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const nombresTarjetas = Array.from(el.querySelectorAll('.tarjeta-sintoma .tarjeta-nombre')).map(
      (n) => n.textContent?.trim(),
    );
    const tarjetasDeTos = nombresTarjetas.filter((n) => n?.toLowerCase().startsWith('tos'));
    expect(tarjetasDeTos).toEqual(['Tos']);

    // Al activar Tos se despliegan sus subcaracterísticas dentro de la misma tarjeta
    const cardTos = el.querySelector('.tarjeta-sintoma') as HTMLElement;
    cardTos.click();
    fixture.detectChanges();
    expect(el.querySelector('#tos-tipo-sel')).toBeTruthy();
    expect(el.querySelector('#tos-2sem-sel')).toBeTruthy();
    expect(el.querySelector('#tos-esputo-sel')).toBeTruthy();

    // Ir a Enfermedades y marcar una condición diferencial no inventa evidencias experimentales
    const snapshotPrevio = JSON.stringify(comp.variablesAmpliadas());
    comp.pestanaActiva.set('enfermedades');
    fixture.detectChanges();

    const primeraEnf = el.querySelector('.tarjeta-seleccionable') as HTMLElement;
    primeraEnf.click();
    fixture.detectChanges();

    expect(comp.cantidadEnfermedades()).toBe(1);
    expect(JSON.stringify(comp.variablesAmpliadas())).toBe(snapshotPrevio);
  });

  it('renderiza Examen y pruebas con 4 grupos, pruebas pendientes explícitas, conserva datos al cambiar de pestaña/paciente y envía claves técnicas intactas a los 16 modelos', async () => {
    const router = TestBed.inject(Router);
    const navSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    const resultadoService = TestBed.inject(ResultadoDiagnosticoService);

    const fixture = TestBed.createComponent(RegistroConsulta);
    const comp = fixture.componentInstance;

    // Completa signos vitales obligatorios para Paciente 1
    comp.form.controls.signosVitales.patchValue({
      sistolica: 120,
      diastolica: 78,
      glucosa: 96,
      temperatura: 38.2,
      saturacion: 90,
      frecuencia: 106,
      frecuenciaRespiratoria: 26,
    });

    comp.pestanaActiva.set('examenPruebas');
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Examen y pruebas');
    expect(el.textContent).toContain(
      'Registra hallazgos del examen respiratorio y resultados de pruebas complementarias.',
    );

    const titulosGrupos = Array.from(el.querySelectorAll('.examen-grupo-head h4')).map((h) =>
      h.textContent?.trim(),
    );
    expect(titulosGrupos).toEqual([
      'Examen respiratorio',
      'Imágenes',
      'Laboratorio y microbiología',
      'Función respiratoria y criterios',
    ]);

    // Registra GeneXpert positivo, Prueba COVID pendiente y Dímero D numérico con unidad
    const botonesGrupos = Array.from(
      el.querySelectorAll('.examen-grupo-head'),
    ) as HTMLButtonElement[];
    botonesGrupos[2].click(); // abre Laboratorio y microbiología
    fixture.detectChanges();

    const estGenexpert = el.querySelector('#ex-est-genexpert_cat') as HTMLSelectElement;
    estGenexpert.value = 'resultado_disponible';
    estGenexpert.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    const resGenexpert = el.querySelector('#ex-res-genexpert_cat') as HTMLSelectElement;
    resGenexpert.value = 'DETECTADO';
    resGenexpert.dispatchEvent(new Event('change'));

    const estCovid = el.querySelector('#ex-est-prueba_covid_cat') as HTMLSelectElement;
    estCovid.value = 'solicitado';
    estCovid.dispatchEvent(new Event('change'));

    const estDimero = el.querySelector('#ex-est-dimero') as HTMLSelectElement;
    estDimero.value = 'resultado_disponible';
    estDimero.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    const valDimero = el.querySelector('#ex-val-dimero') as HTMLInputElement;
    valDimero.value = '820';
    valDimero.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(comp.variablesAmpliadas()['genexpert_cat'].valor).toBe('DETECTADO');
    expect(comp.variablesAmpliadas()['prueba_covid_cat'].estado).toBe('pendiente');
    expect(comp.variablesAmpliadas()['prueba_covid_cat'].valor).toBeNull();
    expect(comp.variablesAmpliadas()['dimero_d_cat'].valor).toBe('ELEVADO');

    // Cambia a Paciente 2 (limpio) y regresa a Paciente 1 -> conserva todos los valores
    comp.cambiarPaciente('2');
    fixture.detectChanges();
    expect(comp.variablesAmpliadas()['genexpert_cat'].estado).toBe('no_evaluado');

    comp.cambiarPaciente('1');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(comp.variablesAmpliadas()['genexpert_cat'].valor).toBe('DETECTADO');
    expect(
      (el.querySelector('#ex-res-genexpert_cat') as HTMLSelectElement).value,
    ).toBe('DETECTADO');
    expect(
      (el.querySelector('select[aria-label="Seleccionar paciente"]') as HTMLSelectElement).value,
    ).toBe('1');
    expect(comp.variablesAmpliadas()['prueba_covid_cat'].estado).toBe('pendiente');
    expect(comp.variablesAmpliadas()['dimero_d_cat'].detalle?.valorNumerico).toBe(820);

    // Evalúa los 16 modelos y verifica payload técnico intacto
    comp.evaluarModelo();
    expect(evaluarAmpliadoMock).toHaveBeenCalledOnce();

    const payloadEnviado = evaluarAmpliadoMock.mock.calls[0][0];
    expect(payloadEnviado.evidencias['spo2_cat']).toBe('<=91');
    expect(payloadEnviado.evidencias_ampliadas['genexpert_cat'].valor).toBe('DETECTADO');
    expect(payloadEnviado.evidencias_ampliadas['prueba_covid_cat'].estado).toBe('pendiente');
    expect(payloadEnviado.evidencias_ampliadas['prueba_covid_cat'].valor).toBeNull();
    expect(payloadEnviado.evidencias_ampliadas['dimero_d_cat'].valor).toBe('ELEVADO');
    expect(payloadEnviado.evidencias_ampliadas['hemoptisis_cat'].estado).toBe('no_evaluado');

    expect(resultadoService.obtener()?.cobertura?.total_modelos_ejecutados).toBe(16);
    expect(navSpy).toHaveBeenCalledWith(['/diagnostico']);

    // Simula regresar desde Diagnóstico creando una nueva instancia de RegistroConsulta
    const fixtureRegreso = TestBed.createComponent(RegistroConsulta);
    fixtureRegreso.detectChanges();
    expect(fixtureRegreso.componentInstance.variablesAmpliadas()['genexpert_cat'].valor).toBe(
      'DETECTADO',
    );
    expect(fixtureRegreso.componentInstance.variablesAmpliadas()['dimero_d_cat'].valor).toBe(
      'ELEVADO',
    );
  });

  it('mantiene acceso para especialista y bloqueo a estudiante en personalClinicoGuard', async () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: {
            miCuenta: () => of({ rol: 'especialista' }),
          },
        },
      ],
    });
    const obsEspecialista = TestBed.runInInjectionContext(() =>
      personalClinicoGuard({} as never, {} as never),
    ) as Observable<boolean | UrlTree>;
    expect(await firstValueFrom(obsEspecialista)).toBe(true);

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: {
            miCuenta: () => of({ rol: 'estudiante' }),
          },
        },
      ],
    });
    const obsEstudiante = TestBed.runInInjectionContext(() =>
      personalClinicoGuard({} as never, {} as never),
    ) as Observable<boolean | UrlTree>;
    const resultadoEst = await firstValueFrom(obsEstudiante);
    expect(resultadoEst instanceof UrlTree).toBe(true);
    expect(TestBed.inject(Router).serializeUrl(resultadoEst as UrlTree)).toBe('/estudiante');
  });
});
