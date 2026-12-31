import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormularioPublicarVigenciaComponent } from './formulario-publicar-vigencia.component';

describe('FormularioPublicarVigenciaComponent', () => {
  let fixture: ComponentFixture<FormularioPublicarVigenciaComponent>;
  let componente: FormularioPublicarVigenciaComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FormularioPublicarVigenciaComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(FormularioPublicarVigenciaComponent);
    componente = fixture.componentInstance;
    componente.valorActual = [10, 6, 2, 0];
    componente.ngOnChanges({
      valorActual: {
        currentValue: [10, 6, 2, 0],
        previousValue: null,
        firstChange: true,
        isFirstChange: () => true,
      },
    });
    fixture.detectChanges();
  });

  it('should emitir la solicitud cuando el JSON es valido', () => {
    const emitido = jest.fn();
    componente.alPublicar.subscribe(emitido);
    componente.formulario.setValue({
      vigencia_desde: '2027-01-01',
      valor_json: '[10, 6, 2, 0]',
    });

    componente.enviar();

    expect(emitido).toHaveBeenCalledWith({
      vigencia_desde: '2027-01-01',
      valor: [10, 6, 2, 0],
    });
  });

  it('should exigir fecha y valor', () => {
    componente.formulario.setValue({ vigencia_desde: '', valor_json: '' });
    componente.enviar();
    expect(componente.mensajeError).toContain('fecha de inicio');
  });

  it('should rechazar JSON invalido', () => {
    componente.formulario.setValue({
      vigencia_desde: '2027-01-01',
      valor_json: '{',
    });

    componente.enviar();

    expect(componente.mensajeError).toContain('JSON válido');
  });
});
