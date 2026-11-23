import { TestBed } from '@angular/core/testing';

import { VariablesAmpliadasTab } from './variables-ampliadas';
import { crearEstadoInicialVariablesAmpliadas } from '../../../../core/utils/variables-ampliadas';

describe('VariablesAmpliadasTab', () => {
  it('renderiza las 6 secciones progresivas desplegables y captura los 4 estados sin convertir ausentes en NO', async () => {
    await TestBed.configureTestingModule({
      imports: [VariablesAmpliadasTab],
    }).compileComponents();

    const fixture = TestBed.createComponent(VariablesAmpliadasTab);
    const inicial = crearEstadoInicialVariablesAmpliadas();
    fixture.componentRef.setInput('estado', inicial);
    fixture.componentRef.setInput('datosBasicos', { edad: 58, sexo: 'M' });
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const titulos = Array.from(el.querySelectorAll('.va-acordeon-head h3')).map((h) =>
      h.textContent?.trim(),
    );
    expect(titulos).toEqual([
      '1. Síntomas respiratorios',
      '2. Características y duración',
      '3. Antecedentes y factores de riesgo',
      '4. Examen respiratorio',
      '5. Pruebas auxiliares',
      '6. Variables críticas',
    ]);

    // En la primera sección, las variables compartidas aparecen primero y se puede elegir no_disponible
    expect(el.textContent).toContain('Variables compartidas');
    let ultimoEmitido: ReturnType<typeof crearEstadoInicialVariablesAmpliadas> | null = null;
    fixture.componentInstance.estadoChange.subscribe((val) => {
      ultimoEmitido = val;
    });

    const cardTos = Array.from(el.querySelectorAll('.va-card')).find((c) =>
      c.textContent?.includes('Tos'),
    );
    const btnNoDisponible = Array.from(cardTos?.querySelectorAll('button') ?? []).find((b) =>
      b.textContent?.includes('No disponible'),
    );
    btnNoDisponible?.click();
    expect(ultimoEmitido?.['tos_cat']).toEqual({ estado: 'no_disponible', valor: null });
  });
});
