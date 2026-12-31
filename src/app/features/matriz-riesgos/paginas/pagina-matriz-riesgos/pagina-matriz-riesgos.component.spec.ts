import { HttpErrorResponse } from "@angular/common/http";
import { signal } from "@angular/core";
import { ComponentFixture, TestBed } from "@angular/core/testing";
import { Subject, of, throwError } from "rxjs";

import { ServicioModal } from "@app/shared";

import { ServicioAutenticacion } from "../../../../nucleo/auth/servicio-autenticacion";
import type {
  RolUsuario,
  UsuarioAutenticado,
} from "../../../../nucleo/auth/modelos/usuario-autenticado";
import { usuarioPrueba } from "../../../../nucleo/auth/pruebas/usuario-prueba";
import type { RespuestaMatrizRiesgos } from "../../modelos";
import { ServicioEmpresasMatriz } from "../../servicios/servicio-empresas-matriz";
import { ServicioMatrizRiesgos } from "../../servicios/servicio-matriz-riesgos";
import { PaginaMatrizRiesgosComponent } from "./pagina-matriz-riesgos.component";

describe("PaginaMatrizRiesgosComponent", () => {
  let fixture: ComponentFixture<PaginaMatrizRiesgosComponent>;
  const usuario = signal<UsuarioAutenticado | null>(null);
  const empresasApi = { listar: jest.fn() };
  const modalApi = { abrir: jest.fn() };
  const matrizApi = {
    obtenerMatriz: jest.fn(),
    crearProceso: jest.fn(),
    actualizarProceso: jest.fn(),
    eliminarProceso: jest.fn(),
    crearPeligro: jest.fn(),
    actualizarPeligro: jest.fn(),
    eliminarPeligro: jest.fn(),
    guardarEvaluacion: jest.fn(),
    crearControl: jest.fn(),
    actualizarControl: jest.fn(),
    eliminarControl: jest.fn(),
  };

  const matriz: RespuestaMatrizRiesgos = {
    empresa_id: "empresa-1",
    procesos: [
      {
        proceso: {
          id: "proceso-1",
          empresa_id: "empresa-1",
          nombre: "Soldadura",
          es_rutinaria: true,
          zona_lugar: "Taller",
          fecha_creacion: "2026-01-01",
          fecha_actualizacion: "2026-01-01",
        },
        peligros: [
          {
            peligro: {
              id: "peligro-1",
              proceso_actividad_id: "proceso-1",
              clasificacion: "FISICO",
              descripcion: "Ruido continuo",
              efectos_posibles: "Hipoacusia",
              fecha_creacion: "2026-01-01",
              fecha_actualizacion: "2026-01-01",
            },
            evaluacion: {
              id: "evaluacion-1",
              peligro_id: "peligro-1",
              nivel_deficiencia: 0,
              nivel_exposicion: 4,
              nivel_consecuencia: 100,
              nivel_probabilidad: 0,
              nivel_riesgo: 0,
              interpretacion_nr: "IV",
              aceptabilidad: "ACEPTABLE",
              detalle_vigencias: [
                {
                  codigo: "gtc45.nd",
                  vigencia_id: "vig-gtc",
                  vigencia_desde: "2012-01-01",
                  vigencia_hasta: null,
                },
              ],
              fecha_creacion: "2026-01-01",
              fecha_actualizacion: "2026-01-01",
            },
            controles: [
              {
                id: "control-1",
                evaluacion_riesgo_id: "evaluacion-1",
                tipo: "EPP",
                descripcion: "Protección auditiva",
                fecha_creacion: "2026-01-01",
                fecha_actualizacion: "2026-01-01",
              },
            ],
          },
        ],
      },
    ],
  };

  function establecerUsuario(rol: RolUsuario): void {
    usuario.set(usuarioPrueba(rol));
  }

  async function crearComponente(rol: RolUsuario = "AUDITOR_SST"): Promise<void> {
    establecerUsuario(rol);
    empresasApi.listar.mockReturnValue(
      of([{ id: "empresa-1", razon_social: "Acme SST", nit: "900123" }])
    );
    matrizApi.obtenerMatriz.mockReturnValue(of(matriz));
    await TestBed.configureTestingModule({
      imports: [PaginaMatrizRiesgosComponent],
      providers: [
        { provide: ServicioEmpresasMatriz, useValue: empresasApi },
        { provide: ServicioMatrizRiesgos, useValue: matrizApi },
        {
          provide: ServicioAutenticacion,
          useValue: {
            usuarioActual: usuario.asReadonly(),
            tienePermiso: (codigo: string) => usuario()?.permisos.includes(codigo) ?? false,
          },
        },
        { provide: ServicioModal, useValue: modalApi },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(PaginaMatrizRiesgosComponent);
    fixture.detectChanges();
  }

  beforeEach(() => {
    jest.clearAllMocks();
    matrizApi.crearProceso.mockReturnValue(of({}));
    matrizApi.actualizarProceso.mockReturnValue(of({}));
    matrizApi.eliminarProceso.mockReturnValue(of(undefined));
    matrizApi.crearPeligro.mockReturnValue(of({}));
    matrizApi.actualizarPeligro.mockReturnValue(of({}));
    matrizApi.eliminarPeligro.mockReturnValue(of(undefined));
    matrizApi.guardarEvaluacion.mockReturnValue(of({}));
    matrizApi.crearControl.mockReturnValue(of({}));
    matrizApi.actualizarControl.mockReturnValue(of({}));
    matrizApi.eliminarControl.mockReturnValue(of(undefined));
  });

  afterEach(() => {
    fixture?.destroy();
  });

  it("should cargar y renderizar la matriz de la única empresa", async () => {
    await crearComponente();

    const texto = (fixture.nativeElement as HTMLElement).textContent ?? "";
    expect(empresasApi.listar).toHaveBeenCalled();
    expect(matrizApi.obtenerMatriz).toHaveBeenCalledWith("empresa-1");
    expect(texto).toContain("Soldadura");
    expect(texto).toContain("Ruido continuo");
    expect(texto).toContain("ACEPTABLE");
    expect(texto).toContain("EPP es el único control");
  });

  it("should ocultar acciones de escritura para CONSULTA", async () => {
    await crearComponente("CONSULTA");

    const texto = (fixture.nativeElement as HTMLElement).textContent ?? "";
    expect(fixture.componentInstance.puedeEscribir).toBe(false);
    expect(texto).toContain("Tu perfil es de consulta");
    expect(texto).not.toContain("+ Agregar proceso");
    expect(texto).not.toContain("Editar proceso");
    expect(texto).not.toContain("+ Control");
    expect(texto).not.toContain("Sugerir controles");
    expect(texto).not.toContain("Pedir sugerencia");
  });

  it("should mostrar estado inicial cuando hay varias empresas", async () => {
    await crearComponente();
    empresasApi.listar.mockReturnValue(
      of([
        { id: "e-1", razon_social: "Uno", nit: "1" },
        { id: "e-2", razon_social: "Dos", nit: "2" },
      ])
    );
    fixture.componentInstance.empresaSeleccionadaId = "";
    fixture.componentInstance.cargarEmpresas();
    fixture.detectChanges();

    expect((fixture.nativeElement as HTMLElement).textContent).toContain("Selecciona una empresa");
  });

  it("should mostrar mensaje de RespuestaError cuando falla la carga", async () => {
    await crearComponente();
    matrizApi.obtenerMatriz.mockReturnValue(
      throwError(
        () =>
          new HttpErrorResponse({
            status: 403,
            error: { codigo: "ACCESO_DENEGADO", mensaje: "Sin permiso", detalle: null },
          })
      )
    );

    fixture.componentInstance.cargarMatriz();
    fixture.detectChanges();

    expect((fixture.nativeElement as HTMLElement).textContent).toContain("Sin permiso");
  });

  it("should ignorar una respuesta obsoleta al cambiar de empresa", async () => {
    await crearComponente();
    const respuestaEmpresaA = new Subject<RespuestaMatrizRiesgos>();
    const respuestaEmpresaB = new Subject<RespuestaMatrizRiesgos>();
    matrizApi.obtenerMatriz.mockImplementation((empresaId: string) =>
      empresaId === "empresa-a" ? respuestaEmpresaA : respuestaEmpresaB
    );

    fixture.componentInstance.empresaSeleccionadaId = "empresa-a";
    fixture.componentInstance.cargarMatriz();
    fixture.componentInstance.empresaSeleccionadaId = "empresa-b";
    fixture.componentInstance.cargarMatriz();

    respuestaEmpresaB.next({ empresa_id: "empresa-b", procesos: [] });
    respuestaEmpresaA.next({ empresa_id: "empresa-a", procesos: matriz.procesos });

    expect(fixture.componentInstance.matriz?.empresa_id).toBe("empresa-b");
  });

  it("should pintar la vigencia congelada de la evaluación", async () => {
    await crearComponente();
    const texto = (fixture.nativeElement as HTMLElement).textContent ?? "";
    expect(texto).toContain("gtc45.nd");
    expect(texto).toContain("2012-01-01");
    expect(texto).toContain("abierta");
  });

  it("should reconocer los permisos de escritura", async () => {
    await crearComponente("ADMINISTRADOR");
    expect(fixture.componentInstance.puedeEscribir).toBe(true);
    establecerUsuario("CONSULTA");
    expect(fixture.componentInstance.puedeEscribir).toBe(false);
  });

  it("should permitir editar y ocultar crear y eliminar", async () => {
    await crearComponente();
    usuario.set(usuarioPrueba("AUDITOR_SST", ["matriz_riesgos.ver", "matriz_riesgos.editar"]));
    fixture.detectChanges();
    const texto = (fixture.nativeElement as HTMLElement).textContent ?? "";
    expect(fixture.componentInstance.puedeEditar).toBe(true);
    expect(fixture.componentInstance.puedeCrear).toBe(false);
    expect(fixture.componentInstance.puedeEliminar).toBe(false);
    expect(texto).toContain("Editar proceso");
    expect(texto).not.toContain("+ Agregar proceso");
    expect(texto).not.toContain("Eliminar proceso");
  });

  it("should ejecutar altas y ediciones desde los formularios", async () => {
    await crearComponente();
    const proceso = matriz.procesos[0].proceso;
    const nodo = matriz.procesos[0].peligros[0];
    const peligro = nodo.peligro;
    const control = nodo.controles[0];

    modalApi.abrir.mockReturnValueOnce({
      closed: of({ nombre: "Corte", es_rutinaria: false, zona_lugar: null }),
    });
    fixture.componentInstance.abrirCrearProceso();
    expect(matrizApi.crearProceso).toHaveBeenCalledWith(
      "empresa-1",
      expect.objectContaining({ nombre: "Corte" })
    );

    modalApi.abrir.mockReturnValueOnce({
      closed: of({ nombre: "Soldadura fina", es_rutinaria: true }),
    });
    fixture.componentInstance.abrirEditarProceso(proceso);
    expect(matrizApi.actualizarProceso).toHaveBeenCalledWith(
      "proceso-1",
      expect.objectContaining({ nombre: "Soldadura fina" })
    );

    modalApi.abrir.mockReturnValueOnce({
      closed: of({
        clasificacion: "QUIMICO",
        descripcion: "Vapores",
        efectos_posibles: null,
      }),
    });
    fixture.componentInstance.abrirCrearPeligro(proceso);
    expect(matrizApi.crearPeligro).toHaveBeenCalledWith(
      "proceso-1",
      expect.objectContaining({ clasificacion: "QUIMICO" })
    );

    modalApi.abrir.mockReturnValueOnce({
      closed: of({
        clasificacion: "FISICO",
        descripcion: "Ruido actualizado",
        efectos_posibles: "Hipoacusia",
      }),
    });
    fixture.componentInstance.abrirEditarPeligro(peligro);
    expect(matrizApi.actualizarPeligro).toHaveBeenCalledWith(
      "peligro-1",
      expect.objectContaining({ descripcion: "Ruido actualizado" })
    );

    modalApi.abrir.mockReturnValueOnce({
      closed: of({
        nivel_deficiencia: 0,
        nivel_exposicion: 4,
        nivel_consecuencia: 100,
      }),
    });
    fixture.componentInstance.abrirEvaluacion(nodo);
    expect(matrizApi.guardarEvaluacion).toHaveBeenCalledWith("peligro-1", {
      nivel_deficiencia: 0,
      nivel_exposicion: 4,
      nivel_consecuencia: 100,
    });

    matrizApi.guardarEvaluacion.mockClear();
    modalApi.abrir.mockReturnValueOnce({ closed: of(undefined) });
    fixture.componentInstance.abrirEvaluacion(nodo);
    expect(matrizApi.guardarEvaluacion).not.toHaveBeenCalled();

    modalApi.abrir.mockReturnValueOnce({
      closed: of({ tipo: "INGENIERIA", descripcion: "Encerramiento" }),
    });
    fixture.componentInstance.abrirCrearControl(nodo);
    expect(matrizApi.crearControl).toHaveBeenCalledWith(
      "evaluacion-1",
      expect.objectContaining({ tipo: "INGENIERIA" })
    );

    modalApi.abrir.mockReturnValueOnce({
      closed: of({ tipo: "ADMINISTRATIVO", descripcion: "Rotación" }),
    });
    fixture.componentInstance.abrirEditarControl(control, 1);
    expect(matrizApi.actualizarControl).toHaveBeenCalledWith(
      "control-1",
      expect.objectContaining({ tipo: "ADMINISTRATIVO" })
    );
  });

  it("should ejecutar eliminaciones confirmadas y omitir las canceladas", async () => {
    await crearComponente();
    const proceso = matriz.procesos[0].proceso;
    const nodo = matriz.procesos[0].peligros[0];

    modalApi.abrir.mockReturnValueOnce({ closed: of(true) });
    fixture.componentInstance.confirmarEliminarProceso(proceso);
    expect(matrizApi.eliminarProceso).toHaveBeenCalledWith("proceso-1");

    modalApi.abrir.mockReturnValueOnce({ closed: of(true) });
    fixture.componentInstance.confirmarEliminarPeligro(nodo.peligro);
    expect(matrizApi.eliminarPeligro).toHaveBeenCalledWith("peligro-1");

    modalApi.abrir.mockReturnValueOnce({ closed: of(true) });
    fixture.componentInstance.confirmarEliminarControl(nodo.controles[0]);
    expect(matrizApi.eliminarControl).toHaveBeenCalledWith("control-1");

    matrizApi.eliminarControl.mockClear();
    modalApi.abrir.mockReturnValueOnce({ closed: of(false) });
    fixture.componentInstance.confirmarEliminarControl(nodo.controles[0]);
    expect(matrizApi.eliminarControl).not.toHaveBeenCalled();
  });

  it("should evitar mutaciones sin permiso y control sin evaluación", async () => {
    await crearComponente("CONSULTA");
    fixture.componentInstance.abrirCrearProceso();
    fixture.componentInstance.confirmarEliminarProceso(matriz.procesos[0].proceso);
    expect(modalApi.abrir).not.toHaveBeenCalled();

    establecerUsuario("AUDITOR_SST");
    const nodoSinEvaluacion = {
      ...matriz.procesos[0].peligros[0],
      evaluacion: null,
      controles: [],
    };
    fixture.componentInstance.abrirCrearControl(nodoSinEvaluacion);
    expect(fixture.componentInstance.mensajeError).toContain("Primero debes crear");
  });

  it("should guardar controles sugeridos solo al confirmar", async () => {
    await crearComponente();
    const nodo = matriz.procesos[0].peligros[0];
    modalApi.abrir.mockReturnValueOnce({ closed: of(undefined) });
    fixture.componentInstance.abrirSugerirControles(nodo);
    expect(matrizApi.crearControl).not.toHaveBeenCalled();

    modalApi.abrir.mockReturnValueOnce({
      closed: of([{ tipo: "INGENIERIA", descripcion: "Encerramiento" }]),
    });
    fixture.componentInstance.abrirSugerirControles(nodo);
    expect(matrizApi.crearControl).toHaveBeenCalledWith("evaluacion-1", {
      tipo: "INGENIERIA",
      descripcion: "Encerramiento",
    });
  });

  it("should no sugerir controles sin permiso o sin evaluación", async () => {
    await crearComponente("CONSULTA");
    fixture.componentInstance.abrirSugerirControles(matriz.procesos[0].peligros[0]);
    expect(modalApi.abrir).not.toHaveBeenCalled();

    establecerUsuario("AUDITOR_SST");
    fixture.componentInstance.abrirSugerirControles({
      ...matriz.procesos[0].peligros[0],
      evaluacion: null,
      controles: [],
    });
    expect(fixture.componentInstance.mensajeError).toContain("Primero debes crear");
  });

  it("should pintar NP y NR de la matriz recargada tras guardar", async () => {
    await crearComponente();
    const nodo = matriz.procesos[0].peligros[0];
    matrizApi.obtenerMatriz.mockReturnValue(
      of({
        ...matriz,
        procesos: [
          {
            ...matriz.procesos[0],
            peligros: [
              {
                ...nodo,
                evaluacion: {
                  ...nodo.evaluacion!,
                  nivel_deficiencia: 6,
                  nivel_exposicion: 3,
                  nivel_consecuencia: 25,
                  nivel_probabilidad: 18,
                  nivel_riesgo: 450,
                  interpretacion_nr: "II",
                  aceptabilidad: "ACEPTABLE_CON_CONTROL",
                },
              },
            ],
          },
        ],
      })
    );
    modalApi.abrir.mockReturnValueOnce({
      closed: of({
        nivel_deficiencia: 6,
        nivel_exposicion: 3,
        nivel_consecuencia: 25,
      }),
    });
    fixture.componentInstance.abrirEvaluacion(nodo);
    fixture.detectChanges();

    const texto = (fixture.nativeElement as HTMLElement).textContent ?? "";
    expect(texto).toContain("18");
    expect(texto).toContain("450");
  });

  it("should cubrir etiquetas, niveles y error de red", async () => {
    await crearComponente();
    expect(fixture.componentInstance.etiquetaClasificacion("CONDICIONES_SEGURIDAD")).toBe(
      "condiciones seguridad"
    );
    expect(fixture.componentInstance.etiquetaAceptabilidad("NO_ACEPTABLE")).toBe("NO ACEPTABLE");
    const evaluacion = matriz.procesos[0].peligros[0].evaluacion!;
    for (const interpretacion of ["I", "II", "III", "IV"] as const) {
      expect(
        fixture.componentInstance.claseInterpretacion({
          ...evaluacion,
          interpretacion_nr: interpretacion,
        })
      ).toContain("border-");
    }
    expect(
      fixture.componentInstance.esEppUnico({
        ...matriz.procesos[0].peligros[0],
        controles: [],
      })
    ).toBe(false);

    matrizApi.obtenerMatriz.mockReturnValue(throwError(() => new HttpErrorResponse({ status: 0 })));
    fixture.componentInstance.cargarMatriz();
    expect(fixture.componentInstance.mensajeError).toContain("conectar");
  });
});
