import { HttpErrorResponse } from "@angular/common/http";
import { ComponentFixture, TestBed } from "@angular/core/testing";
import { DIALOG_DATA, DialogRef } from "@angular/cdk/dialog";
import { of, throwError } from "rxjs";

import { ServicioAsistenciaRiesgo } from "../../servicios/servicio-asistencia-riesgo";
import { DialogoSugerenciaControlesComponent } from "./dialogo-sugerencia-controles.component";

describe("DialogoSugerenciaControlesComponent", () => {
  let fixture: ComponentFixture<DialogoSugerenciaControlesComponent>;
  const cerrar = jest.fn();
  const asistencia = { sugerirControles: jest.fn() };

  async function crear(): Promise<void> {
    await TestBed.configureTestingModule({
      imports: [DialogoSugerenciaControlesComponent],
      providers: [
        { provide: DIALOG_DATA, useValue: { evaluacionId: "evaluacion-1" } },
        { provide: DialogRef, useValue: { close: cerrar } },
        { provide: ServicioAsistenciaRiesgo, useValue: asistencia },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(DialogoSugerenciaControlesComponent);
    fixture.detectChanges();
  }

  beforeEach(() => {
    cerrar.mockClear();
    asistencia.sugerirControles.mockReset();
    asistencia.sugerirControles.mockReturnValue(
      of({
        controles: [{ tipo: "INGENIERIA", descripcion: "Encerramiento" }],
        cita: { norma: "Decreto 1072 de 2015", articulo: "", texto: "Determinar controles." },
        requiere_confirmacion: true,
      })
    );
  });

  it("should mostrar controles y cita sin guardar", async () => {
    await crear();
    const texto = (fixture.nativeElement as HTMLElement).textContent ?? "";
    expect(asistencia.sugerirControles).toHaveBeenCalledWith("evaluacion-1");
    expect(fixture.componentInstance.items[0].descripcion).toBe("Encerramiento");
    expect(texto).toContain("Decreto 1072");
    expect(cerrar).not.toHaveBeenCalled();
  });

  it("should cancelar sin emitir controles", async () => {
    await crear();
    fixture.componentInstance.cancelar();
    expect(cerrar).toHaveBeenCalledWith(undefined);
  });

  it("should confirmar solo los controles seleccionados", async () => {
    await crear();
    fixture.componentInstance.items[0].descripcion = "Encerramiento acústico";
    fixture.componentInstance.confirmar();
    expect(cerrar).toHaveBeenCalledWith([
      { tipo: "INGENIERIA", descripcion: "Encerramiento acústico" },
    ]);
  });

  it("should mostrar alerta si el API responde 503", async () => {
    asistencia.sugerirControles.mockReturnValue(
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
    expect((fixture.nativeElement as HTMLElement).textContent).toContain(
      "El proveedor del modelo no está disponible"
    );
  });

  it("should impedir confirmar si no queda ningún control seleccionado", async () => {
    await crear();
    fixture.componentInstance.items[0].seleccionado = false;
    fixture.componentInstance.confirmar();
    expect(cerrar).not.toHaveBeenCalled();
    expect(fixture.componentInstance.mensajeError).toContain("al menos un control");
  });

  it("should mostrar error de red al cargar la sugerencia", async () => {
    asistencia.sugerirControles.mockReturnValue(
      throwError(() => new HttpErrorResponse({ status: 0 }))
    );
    await crear();
    expect(fixture.componentInstance.mensajeError).toContain("conectar");
  });

  it("should mostrar error genérico si la sugerencia de controles no trae mensaje", async () => {
    asistencia.sugerirControles.mockReturnValue(
      throwError(() => new HttpErrorResponse({ status: 500, error: {} }))
    );
    await crear();
    expect(fixture.componentInstance.mensajeError).toContain("sugerencia de controles");
  });
});
