import { ComponentFixture, TestBed } from '@angular/core/testing';

import { of } from 'rxjs';

import { ServicioAutenticacion } from '../../../../nucleo/auth/servicio-autenticacion';
import { ServicioEvidencias } from '../../servicios/servicio-evidencias';
import { GrupoPhvaComponent } from './grupo-phva.component';

describe('GrupoPhvaComponent', () => {
  let fixture: ComponentFixture<GrupoPhvaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GrupoPhvaComponent],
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
    fixture = TestBed.createComponent(GrupoPhvaComponent);
    fixture.componentInstance.ciclo = 'PLANEAR';
    fixture.componentInstance.items = [
      {
        id: 'est-1',
        ciclo_phva: 'PLANEAR',
        numeral: '1.1.1',
        descripcion: 'Recursos',
        valor_porcentual: '4.00',
      },
    ];
    fixture.detectChanges();
  });

  it('should renderizar items del ciclo', () => {
    const texto = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(texto).toContain('I. Planear');
    expect(texto).toContain('Recursos');
    expect(texto).toContain('1.1.1');
    expect(texto).toContain('0 / 1');
  });
});
