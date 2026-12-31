import { NgZone, signal } from "@angular/core";
import { ComponentFixture, TestBed } from "@angular/core/testing";
import { provideRouter, Router } from "@angular/router";

import { ServicioAutenticacion } from "../../../nucleo/auth/servicio-autenticacion";
import type { UsuarioAutenticado } from "../../../nucleo/auth/modelos/usuario-autenticado";
import { usuarioPrueba } from "../../../nucleo/auth/pruebas/usuario-prueba";
import { BarraLateralComponent } from "./barra-lateral.component";

describe("BarraLateralComponent", () => {
  let fixture: ComponentFixture<BarraLateralComponent>;
  const usuario = signal<UsuarioAutenticado | null>(usuarioPrueba("AUDITOR_SST"));

  beforeEach(async () => {
    usuario.set(usuarioPrueba("AUDITOR_SST"));
    await TestBed.configureTestingModule({
      imports: [BarraLateralComponent],
      providers: [
        {
          provide: ServicioAutenticacion,
          useValue: {
            usuarioActual: usuario.asReadonly(),
            tienePermiso: (codigo: string) => usuario()?.permisos.includes(codigo) ?? false,
          },
        },
        provideRouter([
          { path: "dashboard", children: [] },
          { path: "matriz-riesgos", children: [] },
          { path: "diagnostico", children: [] },
          { path: "archivos", children: [] },
          { path: "documentos", children: [] },
          { path: "indicadores", children: [] },
          { path: "consulta-normativa", children: [] },
          { path: "parametricas", children: [] },
          { path: "accesos", children: [] },
        ]),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(BarraLateralComponent);
    fixture.detectChanges();
  });

  it("should mostrar el acceso a Inicio", () => {
    const inicio = (fixture.nativeElement as HTMLElement).querySelector('a[aria-label="Inicio"]');

    expect(inicio?.getAttribute("href")).toBe("/dashboard");
    expect((fixture.nativeElement as HTMLElement).textContent).toContain("Inicio");
    expect(inicio?.querySelector("ng-icon svg")).toBeTruthy();
    expect(
      fixture.componentInstance.enlacesVisibles().find((enlace) => enlace.ruta === "/dashboard")
        ?.icono
    ).toBe("phosphorHouse");
  });

  it("should resaltar el enlace activo al navegar al dashboard", async () => {
    await TestBed.inject(NgZone).run(() => TestBed.inject(Router).navigate(["/dashboard"]));
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const inicio = (fixture.nativeElement as HTMLElement).querySelector('a[aria-label="Inicio"]');

    expect(inicio?.classList.contains("bg-indigo-600")).toBe(true);
    expect(inicio?.classList.contains("text-white")).toBe(true);
  });

  it("should mostrar el acceso a diagnostico", () => {
    const diagnostico = (fixture.nativeElement as HTMLElement).querySelector(
      'a[aria-label="Diagnóstico"]'
    );

    expect(diagnostico?.getAttribute("href")).toBe("/diagnostico");
    expect(diagnostico?.textContent).toContain("Diagnóstico");
    expect(diagnostico?.querySelector("ng-icon svg")).toBeTruthy();
    expect(
      fixture.componentInstance.enlacesVisibles().find((enlace) => enlace.ruta === "/diagnostico")
        ?.icono
    ).toBe("phosphorFirstAidKit");
  });

  it("should mostrar el acceso a la matriz de riesgos", () => {
    const matriz = (fixture.nativeElement as HTMLElement).querySelector(
      'a[aria-label="Matriz de riesgos"]'
    );

    expect(matriz?.getAttribute("href")).toBe("/matriz-riesgos");
    expect(matriz?.textContent).toContain("Matriz de riesgos");
    expect(matriz?.querySelector("ng-icon svg")).toBeTruthy();
    expect(
      fixture.componentInstance
        .enlacesVisibles()
        .find((enlace) => enlace.ruta === "/matriz-riesgos")?.icono
    ).toBe("phosphorWarning");
  });

  it("should resaltar la matriz al navegar a su ruta", async () => {
    await TestBed.inject(NgZone).run(() => TestBed.inject(Router).navigate(["/matriz-riesgos"]));
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const matriz = (fixture.nativeElement as HTMLElement).querySelector(
      'a[aria-label="Matriz de riesgos"]'
    );
    expect(matriz?.classList.contains("bg-indigo-600")).toBe(true);
    expect(matriz?.classList.contains("text-white")).toBe(true);
  });

  it("should mostrar el acceso a archivos", () => {
    const archivos = (fixture.nativeElement as HTMLElement).querySelector(
      'a[aria-label="Archivos"]'
    );

    expect(archivos?.getAttribute("href")).toBe("/archivos");
    expect(archivos?.textContent).toContain("Archivos");
  });

  it("should mostrar el acceso a documentos PHVA", () => {
    const documentos = (fixture.nativeElement as HTMLElement).querySelector(
      'a[aria-label="Documentos PHVA"]'
    );

    expect(documentos?.getAttribute("href")).toBe("/documentos");
    expect(documentos?.textContent).toContain("Documentos");
  });

  it("should mostrar el acceso a indicadores", () => {
    const indicadores = (fixture.nativeElement as HTMLElement).querySelector(
      'a[aria-label="Indicadores"]'
    );

    expect(indicadores?.getAttribute("href")).toBe("/indicadores");
    expect(indicadores?.textContent).toContain("Indicadores");
  });

  it("should mostrar el acceso a consulta normativa", () => {
    const consulta = (fixture.nativeElement as HTMLElement).querySelector(
      'a[aria-label="Consulta normativa"]'
    );

    expect(consulta?.getAttribute("href")).toBe("/consulta-normativa");
    expect(consulta?.textContent).toContain("Consulta");
  });

  it("should ocultar parametricas sin parametricas.ver", () => {
    expect(
      (fixture.nativeElement as HTMLElement).querySelector('a[aria-label="Paramétricas"]')
    ).toBeNull();
  });

  it("should mostrar parametricas con parametricas.ver", () => {
    usuario.set(usuarioPrueba("AUDITOR_SST", ["inicio.ver", "parametricas.ver"]));
    fixture.detectChanges();

    const parametricas = (fixture.nativeElement as HTMLElement).querySelector(
      'a[aria-label="Paramétricas"]'
    );
    expect(parametricas?.getAttribute("href")).toBe("/parametricas");
    expect(parametricas?.querySelector("ng-icon svg")).toBeTruthy();
    expect(
      fixture.componentInstance.enlacesVisibles().find((enlace) => enlace.ruta === "/parametricas")
        ?.icono
    ).toBe("phosphorSlidersHorizontal");
  });

  it("should ocultar accesos sin accesos.administrar", () => {
    expect(
      (fixture.nativeElement as HTMLElement).querySelector('a[aria-label="Accesos"]')
    ).toBeNull();
  });

  it("should mostrar accesos con accesos.administrar", () => {
    usuario.set(usuarioPrueba("AUDITOR_SST", ["inicio.ver", "accesos.administrar"]));
    fixture.detectChanges();

    const accesos = (fixture.nativeElement as HTMLElement).querySelector('a[aria-label="Accesos"]');
    expect(accesos?.getAttribute("href")).toBe("/accesos");
  });

  it("should ocultar diagnostico sin diagnostico.ver", () => {
    usuario.set(usuarioPrueba("CONSULTA", ["inicio.ver"]));
    fixture.detectChanges();

    expect(
      (fixture.nativeElement as HTMLElement).querySelector('a[aria-label="Diagnóstico"]')
    ).toBeNull();
    expect(
      (fixture.nativeElement as HTMLElement).querySelector('a[aria-label="Inicio"]')
    ).toBeTruthy();
  });
});
