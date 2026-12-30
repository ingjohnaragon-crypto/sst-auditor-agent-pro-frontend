import { ComponentFixture, TestBed } from '@angular/core/testing';

import type { EstandarMinimo } from '../../modelos';
import { ItemCalificacionComponent } from './item-calificacion.component';
import { ServicioAutenticacion } from '../../../../nucleo/auth/servicio-autenticacion';
import { ServicioEvidencias } from '../../servicios/servicio-evidencias';
import { of } from 'rxjs';

const estandar: EstandarMinimo = {
  id: 'est-1',
  ciclo_phva: 'PLANEAR',
  numeral: '1.1.1',
  descripcion: 'Recursos financieros',
  valor_porcentual: '4.00',
};

describe('ItemCalificacionComponent', () => {
  let fixture: ComponentFixture<ItemCalificacionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ItemCalificacionComponent],
      providers: [
        {
          provide: ServicioAutenticacion,
          useValue: { tienePermiso: () => true, usuarioActual: () => null },
        },
        {
          provide: ServicioEvidencias,
          useValue: {
            listarPorCalificacion: () => of([]),
            subirArchivo: () => of(null),
            obtenerEnlaceDescarga: () => of({ url: '/x', expira_en_segundos: 1 }),
          },
        },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(ItemCalificacionComponent);
    fixture.componentInstance.estandar = estandar;
  });

  it('should emitir resultado al calificar', () => {
    const emitir = jest.fn();
    fixture.componentInstance.alCalificar.subscribe(emitir);
    fixture.detectChanges();
    const botones = (fixture.nativeElement as HTMLElement).querySelectorAll('button');
    botones[0].dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(emitir).toHaveBeenCalledWith({ resultado: 'CUMPLE', observaciones: null });
  });

  it('should no emitir en readonly', () => {
    const emitir = jest.fn();
    fixture.componentInstance.readonly = true;
    fixture.componentInstance.alCalificar.subscribe(emitir);
    fixture.detectChanges();
    const botones = (fixture.nativeElement as HTMLElement).querySelectorAll('button');
    botones[0].dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(emitir).not.toHaveBeenCalled();
    expect((botones[0] as HTMLButtonElement).disabled).toBe(true);
  });

  it('should exponer el id de la calificacion ya persistida', () => {
    expect(fixture.componentInstance.calificacionId).toBeNull();
    fixture.componentInstance.calificacion = {
      id: 'cal-9',
      estandar_id: 'est-1',
      resultado: 'CUMPLE',
      puntaje: '4.00',
      observaciones: null,
    };
    expect(fixture.componentInstance.calificacionId).toBe('cal-9');
    fixture.componentInstance.calificacion = {
      id: '',
      estandar_id: 'est-1',
      resultado: 'CUMPLE',
      puntaje: '4.00',
      observaciones: null,
    };
    expect(fixture.componentInstance.calificacionId).toBeNull();
  });

  it('should aplicar clases de estado CUMPLE NO_CUMPLE y NO_APLICA', () => {
    fixture.componentInstance.calificacion = {
      estandar_id: 'est-1',
      resultado: 'CUMPLE',
      puntaje: '4.00',
      observaciones: 'ok',
    };
    fixture.componentInstance.ngOnChanges({
      calificacion: {
        currentValue: fixture.componentInstance.calificacion,
        previousValue: null,
        firstChange: true,
        isFirstChange: () => true,
      },
    });
    expect(fixture.componentInstance.clasesTarjeta).toContain('emerald');
    expect(fixture.componentInstance.clasesBoton('CUMPLE')).toContain('bg-emerald-500');
    fixture.componentInstance.calificacion = {
      estandar_id: 'est-1',
      resultado: 'NO_CUMPLE',
      puntaje: '0.00',
      observaciones: null,
    };
    expect(fixture.componentInstance.clasesTarjeta).toContain('red');
    expect(fixture.componentInstance.clasesBoton('NO_CUMPLE')).toContain('bg-red-500');
    fixture.componentInstance.calificacion = {
      estandar_id: 'est-1',
      resultado: 'NO_APLICA',
      puntaje: '0.00',
      observaciones: null,
    };
    expect(fixture.componentInstance.clasesTarjeta).toContain('blue');
    expect(fixture.componentInstance.clasesBoton('NO_APLICA')).toContain('bg-blue-500');
  });

  it('should emitir observaciones y no hacerlo en readonly', () => {
    const emitir = jest.fn();
    fixture.componentInstance.alCambiarObservaciones.subscribe(emitir);
    fixture.componentInstance.alEscribirObservaciones('  nota  ');
    expect(emitir).toHaveBeenCalledWith('nota');
    fixture.componentInstance.readonly = true;
    fixture.componentInstance.alEscribirObservaciones('otra');
    expect(emitir).toHaveBeenCalledTimes(1);
    fixture.componentInstance.alEscribirDesdeCampo({ target: document.createElement('input') } as unknown as Event);
    const area = document.createElement('textarea');
    area.value = 'desde campo';
    fixture.componentInstance.readonly = false;
    fixture.componentInstance.alEscribirDesdeCampo({ target: area } as unknown as Event);
    expect(emitir).toHaveBeenCalledWith('desde campo');
  });
});
