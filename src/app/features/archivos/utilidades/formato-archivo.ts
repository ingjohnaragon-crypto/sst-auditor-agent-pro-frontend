export function dispararDescargaBlob(blob: Blob, nombre: string): void {
  const url = URL.createObjectURL(blob);
  const ancla = document.createElement('a');
  ancla.href = url;
  ancla.download = nombre;
  ancla.rel = 'noopener';
  document.body.appendChild(ancla);
  ancla.click();
  ancla.remove();
  URL.revokeObjectURL(url);
}

/**
 * Extrae el nombre de archivo de un header Content-Disposition.
 * Soporta `filename="..."` y `filename*=UTF-8''...`.
 */
export function nombreDesdeContentDisposition(
  header: string | null | undefined,
  fallback: string
): string {
  if (!header?.trim()) {
    return fallback;
  }

  const utf8 = /filename\*\s*=\s*(?:UTF-8''|utf-8'')([^;]+)/i.exec(header);
  if (utf8?.[1]) {
    try {
      const decodificado = decodeURIComponent(utf8[1].trim().replace(/^["']|["']$/g, ''));
      if (decodificado) {
        return decodificado;
      }
    } catch {
      /* fallback a filename= o al valor por defecto */
    }
  }

  const simple = /filename\s*=\s*("([^"]*)"|'([^']*)'|([^;]+))/i.exec(header);
  if (simple) {
    const nombre = (simple[2] ?? simple[3] ?? simple[4] ?? '').trim();
    if (nombre) {
      return nombre;
    }
  }

  return fallback;
}

export function formatearTamanoBytes(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
