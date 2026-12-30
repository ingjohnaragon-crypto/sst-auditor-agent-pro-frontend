/** Fragmento de texto de una línea, con o sin énfasis. */
export interface FragmentoRespuesta {
  texto: string;
  enfasis: boolean;
}

export type LineaRespuesta = FragmentoRespuesta[];

export type BloqueRespuesta =
  | { tipo: "parrafo"; linea: LineaRespuesta }
  | { tipo: "numerada" | "vinetas"; inicio: number; items: LineaRespuesta[] };

// Máximo dos dígitos y un espacio: "2.2.4.6.24" sigue siendo texto.
const ITEM_NUMERADO = /^(\d{1,2})[.)]\s+(.+)$/;
const ITEM_VINETA = /^[-*•]\s+(.+)$/;
const TITULO = /^#{1,6}\s+(.+)$/;

function aFragmentos(texto: string): LineaRespuesta {
  return texto
    .split(/\*\*(.+?)\*\*/)
    .map((parte, indice) => ({ texto: parte, enfasis: indice % 2 === 1 }))
    .filter((fragmento) => fragmento.texto !== "");
}

/** Convierte el texto del modelo en párrafos y listas, sin interpretar HTML. */
export function dividirEnBloques(respuesta: string): BloqueRespuesta[] {
  const bloques: BloqueRespuesta[] = [];

  const agregarItem = (tipo: "numerada" | "vinetas", inicio: number, texto: string): void => {
    const ultimo = bloques[bloques.length - 1];
    if (ultimo && ultimo.tipo === tipo) {
      ultimo.items.push(aFragmentos(texto));
    } else {
      bloques.push({ tipo, inicio, items: [aFragmentos(texto)] });
    }
  };

  for (const cruda of respuesta.split(/\r?\n/)) {
    const linea = cruda.trim();
    if (!linea) {
      continue;
    }
    const numerado = ITEM_NUMERADO.exec(linea);
    const vineta = ITEM_VINETA.exec(linea);
    const titulo = TITULO.exec(linea);
    if (numerado) {
      agregarItem("numerada", Number(numerado[1]), numerado[2]);
    } else if (vineta) {
      agregarItem("vinetas", 1, vineta[1]);
    } else if (titulo) {
      bloques.push({
        tipo: "parrafo",
        linea: [{ texto: titulo[1].replace(/\*\*/g, ""), enfasis: true }],
      });
    } else {
      bloques.push({ tipo: "parrafo", linea: aFragmentos(linea) });
    }
  }
  return bloques;
}
