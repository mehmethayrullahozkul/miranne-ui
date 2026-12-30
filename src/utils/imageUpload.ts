/** Ürün sayfasındaki en büyük gösterim için yeterli; telefon fotoğrafları bunun birkaç katıdır. */
const MAX_EDGE = 1600;
const QUALITY = 0.82;
/** Bu boyutun altındaki, ölçüleri de uygun dosya yeniden sıkıştırılmaz; kalite boşuna düşmesin. */
const SMALL_ENOUGH_BYTES = 300 * 1024;
/** Küçük kopyaların genişlikleri; backend'deki StoredImage.VARIANT_WIDTHS ile aynıdır. */
const COPY_WIDTHS = [400, 800];

/**
 * Yüklenecek görseli istek gövdesine ekler: en fazla 1600 piksele küçültülmüş görsel `name` alanına, ondan dar olan her
 * genişlikteki kopyası `image400` ve `image800` alanlarına yazılır.
 */
export async function appendImage(body: FormData, name: string, file: File): Promise<void> {
  const bitmap = await readImage(file);
  try {
    const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const copyWidths = COPY_WIDTHS.filter((copyWidth) => copyWidth < width);
    if (!copyWidths.length && scale === 1 && file.size <= SMALL_ENOUGH_BYTES) { body.append(name, file); return; }
    // Kopyalar görselle aynı biçimde ve yönde olmalıdır; bu yüzden kopyası olan görsel her zaman yeniden kaydedilir.
    const image = await encodeBest(bitmap, width, height);
    if (!copyWidths.length && scale === 1 && image.size >= file.size) { body.append(name, file); return; }
    const baseName = file.name.replace(/\.[^.]*$/, '');
    const extension = image.type === 'image/webp' ? '.webp' : '.jpg';
    body.append(name, image, baseName + extension);
    for (const copyWidth of copyWidths) {
      const copy = await encode(bitmap, copyWidth, Math.max(1, Math.round((height * copyWidth) / width)), image.type);
      body.append(`image${copyWidth}`, copy, `${baseName}-${copyWidth}${extension}`);
    }
  } finally {
    bitmap.close();
  }
}

async function readImage(file: File): Promise<ImageBitmap> {
  try { return await createImageBitmap(file, { imageOrientation: 'from-image' }); }
  catch { throw new Error('Görsel okunamadı. Dosya bozuk olabilir, başka bir görsel seçin.'); }
}

/** Safari WebP üretemez, PNG döndürür; orada JPEG kullanılır. */
async function encodeBest(bitmap: ImageBitmap, width: number, height: number): Promise<Blob> {
  const webp = await encode(bitmap, width, height, 'image/webp');
  return webp.type === 'image/webp' ? webp : encode(bitmap, width, height, 'image/jpeg');
}

function encode(bitmap: ImageBitmap, width: number, height: number, type: string): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Tarayıcı görseli işleyemedi.');
  if (type === 'image/jpeg') {
    // JPEG saydamlık tutmaz; boş alanlar siyah yerine beyaz olur.
    context.fillStyle = '#fff';
    context.fillRect(0, 0, width, height);
  }
  context.imageSmoothingQuality = 'high';
  context.drawImage(bitmap, 0, 0, width, height);
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Tarayıcı görseli işleyemedi.'))), type, QUALITY);
  });
}
