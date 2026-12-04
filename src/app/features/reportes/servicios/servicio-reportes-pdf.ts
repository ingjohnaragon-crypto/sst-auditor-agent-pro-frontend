import { HttpClient, HttpErrorResponse, HttpResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { catchError, switchMap } from 'rxjs/operators';

import { environment } from '../../../../environments/environment';
import { codificarIdRuta } from '../../archivos/utilidades/codificar-id-ruta';
import { nombreDesdeContentDisposition } from '../../archivos/utilidades/formato-archivo';

export interface DescargaPdf {
  blob: Blob;
  nombre: string;
}

@Injectable({ providedIn: 'root' })
export class ServicioReportesPdf {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiBaseUrl;

  descargarEvaluacionInicial(autoevaluacionId: string): Observable<DescargaPdf> {
    return this.pedirPdf(
      `${this.baseUrl}/autoevaluaciones/${codificarIdRuta(autoevaluacionId)}/reporte-evaluacion-inicial`,
      'evaluacion-inicial.pdf'
    );
  }

  descargarReporteEjecutivo(empresaId: string): Observable<DescargaPdf> {
    return this.pedirPdf(
      `${this.baseUrl}/empresas/${codificarIdRuta(empresaId)}/reporte-ejecutivo`,
      'reporte-ejecutivo.pdf'
    );
  }

  descargarActaCopasst(empresaId: string): Observable<DescargaPdf> {
    return this.pedirPdf(
      `${this.baseUrl}/empresas/${codificarIdRuta(empresaId)}/acta-copasst`,
      'acta-copasst.pdf'
    );
  }

  private pedirPdf(url: string, fallback: string): Observable<DescargaPdf> {
    return this.http
      .get(url, {
        responseType: 'blob',
        observe: 'response',
      })
      .pipe(
        catchError((error: unknown) => this.reemitirErrorBlobComoJson(error)),
        switchMap((respuesta: HttpResponse<Blob>) => {
          if (!respuesta.body) {
            return throwError(
              () =>
                new HttpErrorResponse({
                  error: { mensaje: 'El servidor no devolvió el archivo PDF.' },
                  status: 502,
                  statusText: 'Bad Gateway',
                  url: respuesta.url ?? url,
                })
            );
          }
          return of({
            blob: respuesta.body,
            nombre: nombreDesdeContentDisposition(
              respuesta.headers.get('Content-Disposition'),
              fallback
            ),
          });
        })
      );
  }

  /**
   * Cuando responseType es blob, FastAPI envía el JSON de error como Blob.
   * Lo parseamos para que mensajeErrorHttp lea `mensaje` / `detail` (p. ej. 409).
   */
  private reemitirErrorBlobComoJson(error: unknown): Observable<never> {
    if (!(error instanceof HttpErrorResponse) || !(error.error instanceof Blob)) {
      return throwError(() => error);
    }

    return this.leerTextoBlob(error.error).pipe(
      switchMap((texto) => {
        let cuerpo: unknown = texto;
        try {
          cuerpo = JSON.parse(texto) as unknown;
        } catch {
          /* conservar texto plano */
        }
        return throwError(
          () =>
            new HttpErrorResponse({
              error: cuerpo,
              headers: error.headers,
              status: error.status,
              statusText: error.statusText,
              url: error.url ?? undefined,
            })
        );
      })
    );
  }

  private leerTextoBlob(blob: Blob): Observable<string> {
    return new Observable<string>((subscriber) => {
      const reader = new FileReader();
      reader.onload = () => {
        subscriber.next(String(reader.result ?? ''));
        subscriber.complete();
      };
      reader.onerror = () => {
        subscriber.error(reader.error ?? new Error('No fue posible leer el error de descarga.'));
      };
      reader.readAsText(blob);
    });
  }
}
