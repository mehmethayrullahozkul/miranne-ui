/** Ürün sayfasındaki en büyük gösterim için yeterli; telefon fotoğrafları bunun birkaç katıdır. */
const MAX_EDGE = 1600;
const QUALITY = 0.82;
/** Bu boyutun altındaki, ölçüleri de uygun dosya yeniden sıkıştırılmaz; kalite boşuna düşmesin. */
const SMALL_ENOUGH_BYTES = 300 * 1024;

/** Görseli yüklemeden önce en fazla 1600 piksele küçültüp WebP yapar. Kazanç yoksa dosyayı olduğu gibi döndürür. */
export async function shrinkImage(file: File): Promise<File> {
  const bitmap = await readImage(file);
  try {
    const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
    if (scale === 1 && file.size <= SMALL_ENOUGH_BYTES) return file;
    const encoded = await encode(bitmap, Math.round(bitmap.width * scale), Math.round(bitmap.height * scale));
    if (scale === 1 && encoded.size >= file.size) return file;
    const extension = encoded.type === 'image/webp' ? '.webp' : '.jpg';
    return new File([encoded], file.name.replace(/\.[^.]*$/, '') + extension, { type: encoded.type });
  } finally {
    bitmap.close();
  }
}

async function readImage(file: File): Promise<ImageBitmap> {
  try { return await createImageBitmap(file, { imageOrientation: 'from-image' }); }
  catch { throw new Error('Görsel okunamadı. Dosya bozuk olabilir, başka bir görsel seçin.'); }
}

async function encode(bitmap: ImageBitmap, width: number, height: number): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, width);
  canvas.height = Math.max(1, height);
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Tarayıcı görseli işleyemedi.');
  context.imageSmoothingQuality = 'high';
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const webp = await toBlob(canvas, 'image/webp');
  if (webp.type === 'image/webp') return webp;
  // Safari WebP üretemez, PNG döndürür. JPEG saydamlık tutmadığı için boş alanlar siyah yerine beyaz olur.
  context.globalCompositeOperation = 'destination-over';
  context.fillStyle = '#fff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  return toBlob(canvas, 'image/jpeg');
}

function toBlob(canvas: HTMLCanvasElement, type: string): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Tarayıcı görseli işleyemedi.'))), type, QUALITY);
  });
}
