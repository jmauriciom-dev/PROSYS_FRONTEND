import { TestBed } from '@angular/core/testing';
import { AnatomiaRespiratoria } from './anatomia-respiratoria';

describe('Explorador de anatomía respiratoria', () => {
  it('permite seleccionar una estructura con el teclado y actualiza su ficha', async () => {
    await TestBed.configureTestingModule({ imports: [AnatomiaRespiratoria] }).compileComponents();
    const fixture = TestBed.createComponent(AnatomiaRespiratoria);
    fixture.detectChanges();

    const traquea = fixture.nativeElement.querySelector('g[aria-label="Tráquea"]') as SVGGElement;
    expect(traquea).toBeTruthy();
    traquea.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    fixture.detectChanges();

    expect(traquea.getAttribute('aria-pressed')).toBe('true');
    expect(fixture.nativeElement.querySelector('.info-content h2').textContent).toContain(
      'Tráquea',
    );
    expect(fixture.nativeElement.querySelectorAll('.part-selector button').length).toBe(8);

    const nariz = fixture.nativeElement.querySelector(
      'g[aria-label="Nariz y cavidad nasal"]',
    ) as SVGGElement;
    nariz.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    fixture.detectChanges();
    expect(nariz.getAttribute('aria-pressed')).toBe('true');
    expect(fixture.nativeElement.querySelector('.info-content h2').textContent).toContain('Nariz');
  });
});
