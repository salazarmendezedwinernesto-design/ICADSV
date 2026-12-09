// Comprime una foto en el navegador para guardarla en Firestore
// (cada documento admite como maximo 1 MB).

const MAX_CHARS = 620_000;

interface Options {
  // Logos y emblemas: conserva el fondo transparente (WebP/PNG) en vez de
  // pintarlo de blanco como JPEG.
  transparent?: boolean;
  maxSide?: number;
}

export async function compressImage(file: File, opts: Options = {}): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("El archivo no es una imagen.");
  }
  if (file.size > 25 * 1024 * 1024) {
    throw new Error("La foto es demasiado grande (maximo 25 MB).");
  }

  const bitmap = await createImageBitmap(file).catch(() => {
    throw new Error("No se pudo leer la foto. Usa JPG, PNG o WebP.");
  });

  let side = opts.maxSide ?? 1400;
  for (let attempt = 0; attempt < 7; attempt++) {
    const scale = Math.min(1, side / Math.max(bitmap.width, bitmap.height));
    const w = Math.max(1, Math.round(bitmap.width * scale));
    const h = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Tu navegador no puede procesar la foto.");
    if (!opts.transparent) {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, w, h);
    }
    ctx.drawImage(bitmap, 0, 0, w, h);

    const attempts: [string, number][] = opts.transparent
      ? [["image/webp", 0.85], ["image/webp", 0.7], ["image/png", 1]]
      : [["image/jpeg", 0.82], ["image/jpeg", 0.72], ["image/jpeg", 0.62], ["image/jpeg", 0.52]];
    for (const [type, quality] of attempts) {
      const data = canvas.toDataURL(type, quality);
      if (data.length <= MAX_CHARS) {
        bitmap.close?.();
        return data;
      }
    }
    side = Math.round(side * 0.8);
  }
  bitmap.close?.();
  throw new Error("No se pudo reducir la foto lo suficiente. Prueba con otra.");
}
