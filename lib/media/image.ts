// Comprime una foto en el navegador para guardarla en Firestore
// (cada documento admite como maximo 1 MB).

const MAX_CHARS = 620_000;

export async function compressImage(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("El archivo no es una imagen.");
  }
  if (file.size > 25 * 1024 * 1024) {
    throw new Error("La foto es demasiado grande (maximo 25 MB).");
  }

  const bitmap = await createImageBitmap(file).catch(() => {
    throw new Error("No se pudo leer la foto. Usa JPG, PNG o WebP.");
  });

  let side = 1400;
  for (let attempt = 0; attempt < 6; attempt++) {
    const scale = Math.min(1, side / Math.max(bitmap.width, bitmap.height));
    const w = Math.max(1, Math.round(bitmap.width * scale));
    const h = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Tu navegador no puede procesar la foto.");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(bitmap, 0, 0, w, h);

    for (const quality of [0.82, 0.72, 0.62, 0.52]) {
      const data = canvas.toDataURL("image/jpeg", quality);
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
