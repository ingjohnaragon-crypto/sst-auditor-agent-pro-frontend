import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { environment } from '../../../../environments/environment';
import { ServicioParametricas } from './servicio-parametricas';

describe('ServicioParametricas', () => {
  let servicio: ServicioParametricas;
  let http: HttpTestingController;
  const base = `${environment.apiBaseUrl}/parametricas`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
    });
    servicio = TestBed.inject(ServicioParametricas);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('should listar parametros y detalle', () => {
    servicio.listar().subscribe();
    servicio.obtener('gtc45.nd').subscribe();
    servicio.listarHistorial('gtc45.nd').subscribe();
    servicio.obtenerImpacto('gtc45.nd').subscribe();

    http.expectOne(base).flush([]);
    http.expectOne(`${base}/gtc45.nd`).flush({});
    http.expectOne(`${base}/gtc45.nd/vigencias`).flush([]);
    http.expectOne(`${base}/gtc45.nd/impacto`).flush({});
  });

  it('should listar vigencias activas de GTC45', () => {
    servicio.listarVigentes('GTC45').subscribe();
    const peticion = http.expectOne(`${base}/vigentes/GTC45`);
    expect(peticion.request.method).toBe('GET');
    peticion.flush([]);
  });

  it('should publicar una vigencia', () => {
    servicio.publicar('gtc45.nd', { vigencia_desde: '2027-01-01', valor: [10, 6, 2, 0] }).subscribe();

    const peticion = http.expectOne(`${base}/gtc45.nd/vigencias`);
    expect(peticion.request.method).toBe('POST');
    expect(peticion.request.body).toEqual({ vigencia_desde: '2027-01-01', valor: [10, 6, 2, 0] });
    peticion.flush({});
  });
});
