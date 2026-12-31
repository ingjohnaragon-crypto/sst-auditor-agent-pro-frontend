import { ComponentFixture, TestBed } from "@angular/core/testing";
import { DIALOG_DATA, DialogRef } from "@angular/cdk/dialog";

import { of, throwError } from "rxjs";
import { HttpErrorResponse } from "@angular/common/http";

import { ServicioParametricas } from "../../../parametricas/servicios/servicio-parametricas";
import type { VigenciaActivaParametrica } from "../../../parametricas/modelos";
import { ServicioAsistenciaRiesgo } from "../../servicios/servicio-asistencia-riesgo";
import { ServicioCalculoRiesgoGtc45 } from "../../servicios/servicio-calculo-riesgo-gtc45";
import {
  DatosFormularioMatriz,
  DialogoFormularioMatrizComponent,
} from "./dialogo-formulario-matriz.component";

function vigencia(codigo: string, valor: unknown): VigenciaActivaParametrica {
  return {
    codigo,
    norma_origen: "GTC45",
    vigencia_id: "v1",
    vigencia_desde: "2012-01-01",
    vigencia_hasta: null,
    valor,
  };
}

const VIGENTES_SEMILLA: VigenciaActivaParametrica[] = [
  vigencia("gtc45.nd", [10, 6, 2, 0]),
  vigencia("gtc45.ne", [4, 3, 2, 1]),
  vigencia("gtc45.nc", [100, 60, 25, 10]),
  vigencia("gtc45.umbrales_nr", {
    rangos: [
      { interpretacion: "I", minimo: 600, maximo: 4000 },
      { interpretacion: "II", minimo: 150, maximo: 500 },
      { interpretacion: "III", minimo: 40, maximo: 120 },
      { interpretacion: "IV", minimo: 0, maximo: 20 },
    ],
    aceptabilidad: {
      I: "NO_ACEPTABLE",
      II: "ACEPTABLE_CON_CONTROL",
      III: "MEJORABLE",
      IV: "ACEPTABLE",
    },
  }),
];

describe("DialogoFormularioMatrizComponent", () => {
  let fixture: ComponentFixture<DialogoFormularioMatrizComponent>;
  const cerrar = jest.fn();
  const asistencia = { sugerirValoracion: jest.fn() };
  const parametricas = { listarVigentes: jest.fn() };

  async function crear(datos: DatosFormularioMatriz): Promise<void> {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [DialogoFormularioMatrizComponent],
      providers: [
        { provide: DIALOG_DATA, useValue: datos },
        { provide: DialogRef, useValue: { close: cerrar } },
        { provide: ServicioAsistenciaRiesgo, useValue: asistencia },
        { provide: ServicioParametricas, useValue: parametricas },
        ServicioCalculoRiesgoGtc45,
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(DialogoFormularioMatrizComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  beforeEach(() => {
    cerrar.mockClear();
    asistencia.sugerirValoracion.mockReset();
    parametricas.listarVigentes.mockReset();
    parametricas.listarVigentes.mockReturnValue(of(VIGENTES_SEMILLA));
  });

  it("should emitir solamente ND NE y NC al guardar evaluación", async () => {
    await crear({
      tipo: "evaluacion",
      titulo: "Evaluar",
      valores: {
        nivel_deficiencia: 0,
        nivel_exposicion: 4,
        nivel_consecuencia: 100,
        nivel_riesgo: 999,
      },
    });

    fixture.componentInstance.guardar();

    expect(cerrar).toHaveBeenCalledWith({
      nivel_deficiencia: 0,
      nivel_exposicion: 4,
      nivel_consecuencia: 100,
    });
  });

  it("should mostrar preview GTC 45 al abrir evaluación y al cambiar ND NE NC", async () => {
    await crear({
      tipo: "evaluacion",
      titulo: "Evaluar",
      valores: {
        nivel_deficiencia: 10,
        nivel_exposicion: 4,
        nivel_consecuencia: 100,
      },
    });

    expect(fixture.componentInstance.preview).toEqual({
      nivel_probabilidad: 40,
      nivel_riesgo: 4000,
      interpretacion_nr: "I",
      aceptabilidad: "NO_ACEPTABLE",
    });
    expect(parametricas.listarVigentes).toHaveBeenCalledWith("GTC45");
    expect(fixture.componentInstance.ndValidos).toEqual([10, 6, 2, 0]);
    expect(fixture.componentInstance.neValidos).toEqual([4, 3, 2, 1]);
    expect(fixture.componentInstance.ncValidos).toEqual([100, 60, 25, 10]);
    expect((fixture.nativeElement as HTMLElement).textContent).toContain("Vista previa");
    expect((fixture.nativeElement as HTMLElement).textContent).toContain("Nivel I");

    fixture.componentInstance.formulario.patchValue({
      nivel_deficiencia: 0,
      nivel_exposicion: 4,
      nivel_consecuencia: 100,
    });
    fixture.detectChanges();

    expect(fixture.componentInstance.preview).toEqual({
      nivel_probabilidad: 0,
      nivel_riesgo: 0,
      interpretacion_nr: "IV",
      aceptabilidad: "ACEPTABLE",
    });
  });

  it("should no pedir escalas GTC 45 en formularios que no evalúan", async () => {
    await crear({ tipo: "proceso", titulo: "Proceso" });

    expect(parametricas.listarVigentes).not.toHaveBeenCalled();
  });

  it("should advertir cuando EPP sería el único control", async () => {
    await crear({
      tipo: "control",
      titulo: "Control",
      cantidadControles: 0,
      valores: { tipo: "EPP", descripcion: "Casco" },
    });

    expect(fixture.componentInstance.advertirEppUnico).toBe(true);
    expect((fixture.nativeElement as HTMLElement).textContent).toContain(
      "El EPP no debe ser la única medida"
    );
  });

  it("should impedir guardar un proceso sin nombre", async () => {
    await crear({ tipo: "proceso", titulo: "Proceso" });

    fixture.componentInstance.guardar();

    expect(cerrar).not.toHaveBeenCalled();
    expect(fixture.componentInstance.formulario.invalid).toBe(true);
  });

  it.each(["proceso", "peligro", "control"] as const)(
    "should impedir guardar texto obligatorio con solo espacios para %s",
    async (tipo) => {
      await crear({
        tipo,
        titulo: "Formulario",
        valores:
          tipo === "proceso" ? { nombre: "   " } : { descripcion: "   ", tipo: "INGENIERIA" },
      });

      fixture.componentInstance.guardar();

      expect(cerrar).not.toHaveBeenCalled();
      expect(fixture.componentInstance.formulario.invalid).toBe(true);
    }
  );

  it("should cerrar sin resultado al cancelar", async () => {
    await crear({ tipo: "peligro", titulo: "Peligro" });

    fixture.componentInstance.cancelar();

    expect(cerrar).toHaveBeenCalledWith(undefined);
  });

  it("should normalizar y guardar proceso y peligro", async () => {
    await crear({
      tipo: "proceso",
      titulo: "Proceso",
      valores: {
        nombre: "  Soldadura  ",
        es_rutinaria: true,
        zona_lugar: "  Taller  ",
      },
    });
    fixture.componentInstance.guardar();
    expect(cerrar).toHaveBeenLastCalledWith({
      nombre: "Soldadura",
      es_rutinaria: true,
      zona_lugar: "Taller",
    });

    cerrar.mockClear();
    await crear({
      tipo: "peligro",
      titulo: "Peligro",
      valores: {
        clasificacion: "QUIMICO",
        descripcion: "  Vapores  ",
        efectos_posibles: "",
      },
    });
    fixture.componentInstance.guardar();
    expect(cerrar).toHaveBeenCalledWith({
      clasificacion: "QUIMICO",
      descripcion: "Vapores",
      efectos_posibles: null,
    });
  });

  it("should guardar control sin advertencia cuando ya existen otros controles", async () => {
    await crear({
      tipo: "control",
      titulo: "Control",
      cantidadControles: 2,
      valores: { tipo: "EPP", descripcion: "  Respirador  " },
    });

    expect(fixture.componentInstance.advertirEppUnico).toBe(false);
    fixture.componentInstance.guardar();
    expect(cerrar).toHaveBeenCalledWith({
      tipo: "EPP",
      descripcion: "Respirador",
    });
  });

  it("should pedir sugerencia sin cerrar ni guardar la evaluación", async () => {
    asistencia.sugerirValoracion.mockReturnValue(
      of({
        nivel_deficiencia: 6,
        nivel_exposicion: 3,
        nivel_consecuencia: 25,
        justificacion: "Exposición frecuente a ruido.",
        requiere_confirmacion: true,
      })
    );
    await crear({
      tipo: "evaluacion",
      titulo: "Evaluar",
      peligroId: "peligro-1",
      puedeSugerir: true,
      valores: {
        nivel_deficiencia: 2,
        nivel_exposicion: 2,
        nivel_consecuencia: 10,
      },
    });

    expect((fixture.nativeElement as HTMLElement).textContent).toContain("Pedir sugerencia");
    fixture.componentInstance.pedirSugerencia();
    fixture.detectChanges();

    expect(asistencia.sugerirValoracion).toHaveBeenCalledWith("peligro-1");
    expect(cerrar).not.toHaveBeenCalled();
    expect(fixture.componentInstance.formulario.controls.nivel_deficiencia.value).toBe(6);
    expect((fixture.nativeElement as HTMLElement).textContent).toContain(
      "Exposición frecuente a ruido."
    );
    expect((fixture.nativeElement as HTMLElement).textContent).toContain("Confirmar y guardar");
  });

  it("should no mostrar Pedir sugerencia si el rol no puede escribir", async () => {
    await crear({
      tipo: "evaluacion",
      titulo: "Evaluar",
      peligroId: "peligro-1",
      puedeSugerir: false,
    });

    expect((fixture.nativeElement as HTMLElement).textContent).not.toContain("Pedir sugerencia");
  });

  it("should mostrar alerta si la sugerencia responde 503", async () => {
    asistencia.sugerirValoracion.mockReturnValue(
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
    await crear({
      tipo: "evaluacion",
      titulo: "Evaluar",
      peligroId: "peligro-1",
      puedeSugerir: true,
    });

    fixture.componentInstance.pedirSugerencia();
    fixture.detectChanges();

    expect((fixture.nativeElement as HTMLElement).textContent).toContain(
      "El proveedor del modelo no está disponible"
    );
    expect(cerrar).not.toHaveBeenCalled();
  });

  it("should no pedir sugerencia si falta el peligro persistido", async () => {
    await crear({
      tipo: "evaluacion",
      titulo: "Evaluar",
      puedeSugerir: true,
    });

    fixture.componentInstance.pedirSugerencia();

    expect(asistencia.sugerirValoracion).not.toHaveBeenCalled();
  });

  it("should mostrar error de red al pedir sugerencia", async () => {
    asistencia.sugerirValoracion.mockReturnValue(
      throwError(() => new HttpErrorResponse({ status: 0 }))
    );
    await crear({
      tipo: "evaluacion",
      titulo: "Evaluar",
      peligroId: "peligro-1",
      puedeSugerir: true,
    });

    fixture.componentInstance.pedirSugerencia();
    fixture.detectChanges();

    expect(fixture.componentInstance.mensajeErrorSugerencia).toContain("conectar");
  });

  it("should mostrar error genérico si la sugerencia no trae mensaje", async () => {
    asistencia.sugerirValoracion.mockReturnValue(
      throwError(() => new HttpErrorResponse({ status: 500, error: {} }))
    );
    await crear({
      tipo: "evaluacion",
      titulo: "Evaluar",
      peligroId: "peligro-1",
      puedeSugerir: true,
    });

    fixture.componentInstance.pedirSugerencia();

    expect(fixture.componentInstance.mensajeErrorSugerencia).toContain("sugerencia");
  });

  it("should no inventar NP NR si fallan las escalas vigentes", async () => {
    parametricas.listarVigentes.mockReturnValue(
      throwError(
        () =>
          new HttpErrorResponse({
            status: 500,
            error: { mensaje: "No fue posible leer las vigencias" },
          })
      )
    );
    await crear({
      tipo: "evaluacion",
      titulo: "Evaluar",
      valores: {
        nivel_deficiencia: 10,
        nivel_exposicion: 4,
        nivel_consecuencia: 100,
      },
    });

    expect(fixture.componentInstance.preview).toBeNull();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain(
      "No fue posible leer las vigencias"
    );
  });

  it("should no calcular un ND fuera de la vigencia cargada", async () => {
    await crear({
      tipo: "evaluacion",
      titulo: "Evaluar",
      valores: {
        nivel_deficiencia: 5,
        nivel_exposicion: 4,
        nivel_consecuencia: 100,
      },
    });

    expect(fixture.componentInstance.preview).toBeNull();
  });

  it("should no inventar NP NR si la vigencia GTC 45 está incompleta", async () => {
    parametricas.listarVigentes.mockReturnValue(of([vigencia("gtc45.nd", [10, 6, 2, 0])]));
    await crear({
      tipo: "evaluacion",
      titulo: "Evaluar",
      valores: {
        nivel_deficiencia: 10,
        nivel_exposicion: 4,
        nivel_consecuencia: 100,
      },
    });

    expect(fixture.componentInstance.preview).toBeNull();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain(
      "La vigencia gtc45.ne no trae una lista de enteros."
    );
  });
});
