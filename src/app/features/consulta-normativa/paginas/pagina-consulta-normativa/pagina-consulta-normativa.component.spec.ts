import { HttpErrorResponse } from "@angular/common/http";
import { ComponentFixture, TestBed } from "@angular/core/testing";
import { of, throwError } from "rxjs";

import { ServicioEmpresas } from "../../../diagnostico/servicios/servicio-empresas";
import { ServicioConsultaNormativa } from "../../servicios/servicio-consulta-normativa";
import { PaginaConsultaNormativaComponent } from "./pagina-consulta-normativa.component";

describe("PaginaConsultaNormativaComponent", () => {
  let fixture: ComponentFixture<PaginaConsultaNormativaComponent>;
  const empresasApi = { listar: jest.fn() };
  const consultaApi = { consultar: jest.fn() };

  async function crear(): Promise<void> {
    await TestBed.configureTestingModule({
      imports: [PaginaConsultaNormativaComponent],
      providers: [
        { provide: ServicioEmpresas, useValue: empresasApi },
        { provide: ServicioConsultaNormativa, useValue: consultaApi },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(PaginaConsultaNormativaComponent);
    fixture.detectChanges();
  }

  beforeEach(() => {
    jest.clearAllMocks();
    empresasApi.listar.mockReturnValue(
      of([{ id: "empresa-1", razon_social: "Acme SST", nit: "900123" }])
    );
    consultaApi.consultar.mockReturnValue(
      of({
        respuesta: "El Decreto 1072 exige identificar peligros.",
        aviso: "Esta respuesta es un apoyo de consulta y no reemplaza la calificación.",
      })
    );
  });

  afterEach(() => fixture?.destroy());

  it("should consultar cuando hay empresa y mostrar respuesta y aviso", async () => {
    await crear();
    fixture.componentInstance.formulario.controls.pregunta.setValue(
      "¿Qué exige el Decreto 1072?"
    );
    fixture.componentInstance.enviar();
    fixture.detectChanges();

    expect(consultaApi.consultar).toHaveBeenCalledWith("empresa-1", {
      pregunta: "¿Qué exige el Decreto 1072?",
    });
    const texto = (fixture.nativeElement as HTMLElement).textContent ?? "";
    expect(texto).toContain("El Decreto 1072 exige identificar peligros.");
    expect(texto).toContain("no reemplaza la calificación");
  });

  it("should mostrar la respuesta en párrafos y listas", async () => {
    consultaApi.consultar.mockReturnValue(
      of({
        respuesta: "El **ciclo PHVA**:\n\n1. Planear\n2. Hacer\n\n- Verificar",
        aviso: "Aviso de apoyo",
      })
    );
    await crear();
    fixture.componentInstance.formulario.controls.pregunta.setValue("¿Cómo mejorar?");
    fixture.componentInstance.enviar();
    fixture.detectChanges();

    const seccion = (fixture.nativeElement as HTMLElement).querySelector("section[aria-live]");
    expect(seccion?.querySelector("p")?.textContent?.trim()).toBe("El ciclo PHVA:");
    expect(seccion?.querySelectorAll("ol li")).toHaveLength(2);
    expect(seccion?.querySelector("ul li")?.textContent?.trim()).toBe("Verificar");
  });

  it("should no llamar al API sin empresa seleccionada", async () => {
    empresasApi.listar.mockReturnValue(
      of([
        { id: "e-1", razon_social: "Uno", nit: "1" },
        { id: "e-2", razon_social: "Dos", nit: "2" },
      ])
    );
    await crear();
    fixture.componentInstance.empresaSeleccionadaId = "";
    fixture.componentInstance.enviar();

    expect(consultaApi.consultar).not.toHaveBeenCalled();
    expect(fixture.componentInstance.formulario.disabled).toBe(true);
  });

  it("should mostrar alerta cuando el API responde 503", async () => {
    consultaApi.consultar.mockReturnValue(
      throwError(
        () =>
          new HttpErrorResponse({
            status: 503,
            error: {
              codigo: "PROVEEDOR_MODELO_NO_DISPONIBLE",
              mensaje: "El proveedor del modelo no está disponible",
            },
          })
      )
    );
    await crear();
    fixture.componentInstance.formulario.controls.pregunta.setValue("Pregunta");
    fixture.componentInstance.enviar();
    fixture.detectChanges();

    expect((fixture.nativeElement as HTMLElement).textContent).toContain(
      "El proveedor del modelo no está disponible"
    );
  });

  it("should exigir una pregunta no vacía", async () => {
    await crear();
    fixture.componentInstance.formulario.controls.pregunta.setValue("   ");
    fixture.componentInstance.enviar();
    expect(consultaApi.consultar).not.toHaveBeenCalled();
    expect(fixture.componentInstance.mensajeError).toContain("pregunta");
  });

  it("should seleccionar empresa y limpiar el resultado previo", async () => {
    await crear();
    fixture.componentInstance.resultado = {
      respuesta: "previa",
      aviso: "aviso",
    };
    fixture.componentInstance.seleccionarEmpresa("empresa-1");
    expect(fixture.componentInstance.resultado).toBeNull();
    expect(fixture.componentInstance.formulario.enabled).toBe(true);
  });

  it("should mostrar error al fallar la carga de empresas", async () => {
    empresasApi.listar.mockReturnValue(
      throwError(
        () =>
          new HttpErrorResponse({
            status: 401,
            error: { mensaje: "Sesión expirada" },
          })
      )
    );
    await crear();
    expect(fixture.componentInstance.mensajeError).toBe("Sesión expirada");
  });

  it("should mostrar error de red y genérico en la consulta", async () => {
    await crear();
    consultaApi.consultar.mockReturnValue(throwError(() => new HttpErrorResponse({ status: 0 })));
    fixture.componentInstance.formulario.controls.pregunta.setValue("Pregunta");
    fixture.componentInstance.enviar();
    expect(fixture.componentInstance.mensajeError).toContain("conectar");

    consultaApi.consultar.mockReturnValue(
      throwError(() => new HttpErrorResponse({ status: 500, error: {} }))
    );
    fixture.componentInstance.enviar();
    expect(fixture.componentInstance.mensajeError).toContain("No fue posible completar");
  });
});
