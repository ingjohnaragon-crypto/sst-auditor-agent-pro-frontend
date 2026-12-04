import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { environment } from '../../../../environments/environment';
import { ServicioReportesPdf } from './servicio-reportes-pdf';

describe('ServicioReportesPdf', () => {
  let servicio: ServicioReportesPdf;
  let http: HttpTestingController;
  const base = environment.apiBaseUrl;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    servicio = TestBed.inject(ServicioReportesPdf);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('should descargar evaluación inicial con nombre del Content-Disposition', () => {
    const blob = new Blob(['%PDF'], { type: 'application/pdf' });
    let resultado: { blob: Blob; nombre: string } | undefined;

    servicio.descargarEvaluacionInicial('ae-1').subscribe((r) => (resultado = r));

    const req = http.expectOne(`${base}/autoevaluaciones/ae-1/reporte-evaluacion-inicial`);
    expect(req.request.method).toBe('GET');
    expect(req.request.responseType).toBe('blob');
    req.flush(blob, {
      headers: {
        'Content-Disposition': 'attachment; filename="evaluacion-inicial-ACME.pdf"',
      },
    });

    expect(resultado?.blob).toEqual(blob);
    expect(resultado?.nombre).toBe('evaluacion-inicial-ACME.pdf');
  });

  it('should usar fallback de reporte ejecutivo sin header', () => {
    const blob = new Blob(['%PDF'], { type: 'application/pdf' });
    let nombre = '';

    servicio.descargarReporteEjecutivo('e-1').subscribe((r) => (nombre = r.nombre));

    const req = http.expectOne(`${base}/empresas/e-1/reporte-ejecutivo`);
    expect(req.request.responseType).toBe('blob');
    req.flush(blob);
    expect(nombre).toBe('reporte-ejecutivo.pdf');
  });

  it('should descargar acta COPASST', () => {
    const blob = new Blob(['%PDF'], { type: 'application/pdf' });
    let nombre = '';

    servicio.descargarActaCopasst('e-2').subscribe((r) => (nombre = r.nombre));

    const req = http.expectOne(`${base}/empresas/e-2/acta-copasst`);
    req.flush(blob, {
      headers: { 'Content-Disposition': 'attachment; filename=acta-copasst.pdf' },
    });
    expect(nombre).toBe('acta-copasst.pdf');
  });

  it('should reemitir error blob parseado como JSON (409)', (done) => {
    servicio.descargarEvaluacionInicial('ae-1').subscribe({
      next: () => fail('debía fallar'),
      error: (error: unknown) => {
        expect(error).toBeInstanceOf(HttpErrorResponse);
        const httpError = error as HttpErrorResponse;
        expect(httpError.status).toBe(409);
        expect(httpError.error).toEqual({ mensaje: 'La autoevaluación no está finalizada' });
        done();
      },
    });

    const req = http.expectOne(`${base}/autoevaluaciones/ae-1/reporte-evaluacion-inicial`);
    req.flush(new Blob([JSON.stringify({ mensaje: 'La autoevaluación no está finalizada' })], {
      type: 'application/json',
    }), { status: 409, statusText: 'Conflict' });
  });

  it('should fallar si la respuesta no trae cuerpo PDF', (done) => {
    servicio.descargarReporteEjecutivo('e-1').subscribe({
      next: () => fail('debía fallar'),
      error: (error: unknown) => {
        expect(error).toBeInstanceOf(HttpErrorResponse);
        const httpError = error as HttpErrorResponse;
        expect(httpError.status).toBe(502);
        expect(httpError.error).toEqual({ mensaje: 'El servidor no devolvió el archivo PDF.' });
        done();
      },
    });

    const req = http.expectOne(`${base}/empresas/e-1/reporte-ejecutivo`);
    req.flush(null);
  });
});
