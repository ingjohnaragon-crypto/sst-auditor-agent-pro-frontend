import { HttpClientTestingModule, HttpTestingController } from "@angular/common/http/testing";
import { TestBed } from "@angular/core/testing";

import { environment } from "../../../../environments/environment";
import { ServicioConsultaNormativa } from "./servicio-consulta-normativa";

describe("ServicioConsultaNormativa", () => {
  let servicio: ServicioConsultaNormativa;
  let http: HttpTestingController;
  const base = environment.apiBaseUrl;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ServicioConsultaNormativa],
    });
    servicio = TestBed.inject(ServicioConsultaNormativa);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it("should enviar la pregunta al API de la empresa", () => {
    servicio
      .consultar("empresa/1", { pregunta: "¿Qué exige el Decreto 1072?" })
      .subscribe((respuesta) => {
        expect(respuesta.aviso).toContain("apoyo");
      });

    const solicitud = http.expectOne(`${base}/empresas/empresa%2F1/consultas-normativas`);
    expect(solicitud.request.method).toBe("POST");
    expect(solicitud.request.body).toEqual({ pregunta: "¿Qué exige el Decreto 1072?" });
    solicitud.flush({
      respuesta: "Identificar peligros.",
      aviso: "Esta respuesta es un apoyo de consulta.",
    });
  });
});
