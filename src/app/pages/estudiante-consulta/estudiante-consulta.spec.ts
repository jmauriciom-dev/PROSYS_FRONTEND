import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of } from 'rxjs';
import { DiagnosticoService } from '../../core/services/diagnostico.service';
import { EstudianteConsulta } from './estudiante-consulta';

describe('Consulta orientativa de estudiante', () => {
  it('envía solo respuestas conocidas, sin signos vitales ni paciente', async () => {
    const inferir = vi.fn().mockReturnValue(of({ resultados: {}, ranking_probabilistico: [] }));
    await TestBed.configureTestingModule({
      imports: [EstudianteConsulta],
      providers: [
        { provide: DiagnosticoService, useValue: { inferir } },
        { provide: Router, useValue: { navigate: vi.fn().mockResolvedValue(true) } },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(EstudianteConsulta);
    const component = fixture.componentInstance as unknown as {
      formulario: { patchValue: (valor: Record<string, unknown>) => void };
      evaluar: () => void;
    };
    component.formulario.patchValue({
      edad: 24,
      sexo: 'F',
      fiebre_cat: 'SI',
      disnea_cat: 'DESCONOCIDO',
    });
    component.evaluar();

    expect(inferir).toHaveBeenCalledOnce();
    const solicitud = inferir.mock.calls[0][0];
    expect(solicitud.evidencias).toEqual({
      grupo_edad: '18-39',
      sexo_cat: 'F',
      fiebre_cat: 'SI',
    });
    expect(JSON.stringify(solicitud)).not.toMatch(/temperatura|saturacion|id_paciente/);
  });
});
