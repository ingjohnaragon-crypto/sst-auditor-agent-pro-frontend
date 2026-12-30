import { HttpClientTestingModule, HttpTestingController } from "@angular/common/http/testing";
import { TestBed } from "@angular/core/testing";

import { environment } from "../../../../environments/environment";
import { ServicioAsistenciaRiesgo } from "./servicio-asistencia-riesgo";

describe("ServicioAsistenciaRiesgo", () => {
  let servicio: ServicioAsistenciaRiesgo;
  let http: HttpTestingController;
  const base = environment.apiBaseUrl;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ServicioAsistenciaRiesgo],
    });
    servicio = TestBed.inject(ServicioAsistenciaRiesgo);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it("should pedir sugerencia de valoración al API autenticado", () => {
    servicio.sugerirValoracion("peligro/1").subscribe((respuesta) => {
      expect(respuesta.requiere_confirmacion).toBe(true);
      expect(respuesta.nivel_deficiencia).toBe(6);
    });

    const solicitud = http.expectOne(`${base}/peligros/peligro%2F1/sugerencias/valoracion`);
    expect(solicitud.request.method).toBe("POST");
    solicitud.flush({
      nivel_deficiencia: 6,
      nivel_exposicion: 3,
      nivel_consecuencia: 25,
      justificacion: "Ruido frecuente",
      requiere_confirmacion: true,
    });
  });

  it("should pedir sugerencia de controles al API autenticado", () => {
    servicio.sugerirControles("eval-1").subscribe((respuesta) => {
      expect(respuesta.controles).toHaveLength(1);
    });

    const solicitud = http.expectOne(`${base}/evaluaciones-riesgo/eval-1/sugerencias/controles`);
    expect(solicitud.request.method).toBe("POST");
    solicitud.flush({
      controles: [{ tipo: "INGENIERIA", descripcion: "Encerramiento" }],
      cita: { norma: "Decreto 1072 de 2015", articulo: "", texto: "Controles" },
      requiere_confirmacion: true,
    });
  });
});
