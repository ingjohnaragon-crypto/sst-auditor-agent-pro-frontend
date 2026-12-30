import { dividirEnBloques } from "./bloques-respuesta";

const plano = (texto: string) => [{ texto, enfasis: false }];

describe("dividirEnBloques", () => {
  it("should separar párrafos y agrupar listas", () => {
    const bloques = dividirEnBloques(
      "Introducción.\r\n\r\n1. Planear\n\n2) Hacer\n- Uno\n• Dos\nCierre."
    );

    expect(bloques).toEqual([
      { tipo: "parrafo", linea: plano("Introducción.") },
      { tipo: "numerada", inicio: 1, items: [plano("Planear"), plano("Hacer")] },
      { tipo: "vinetas", inicio: 1, items: [plano("Uno"), plano("Dos")] },
      { tipo: "parrafo", linea: plano("Cierre.") },
    ]);
  });

  it("should conservar el número inicial de una lista interrumpida", () => {
    expect(dividirEnBloques("3. Verificar")).toEqual([
      { tipo: "numerada", inicio: 3, items: [plano("Verificar")] },
    ]);
  });

  it("should tratar los números de artículo como texto", () => {
    expect(dividirEnBloques("2.2.4.6.24 Medidas de prevención")).toEqual([
      { tipo: "parrafo", linea: plano("2.2.4.6.24 Medidas de prevención") },
    ]);
  });

  it("should resaltar títulos y negritas", () => {
    expect(dividirEnBloques("## **Ciclo PHVA**\n**Planear:** identificar peligros")).toEqual([
      { tipo: "parrafo", linea: [{ texto: "Ciclo PHVA", enfasis: true }] },
      {
        tipo: "parrafo",
        linea: [
          { texto: "Planear:", enfasis: true },
          { texto: " identificar peligros", enfasis: false },
        ],
      },
    ]);
  });
});
