import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormularioEnfermedad } from './formulario-enfermedad';

describe('FormularioEnfermedad', () => {
  let component: FormularioEnfermedad;
  let fixture: ComponentFixture<FormularioEnfermedad>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FormularioEnfermedad],
    }).compileComponents();

    fixture = TestBed.createComponent(FormularioEnfermedad);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
