import BarcodeFormat from '@zxing/library/esm/core/BarcodeFormat.js';
import BinaryBitmap from '@zxing/library/esm/core/BinaryBitmap.js';
import DecodeHintType from '@zxing/library/esm/core/DecodeHintType.js';
import HybridBinarizer from '@zxing/library/esm/core/common/HybridBinarizer.js';
import MultiFormatUPCEANReader from '@zxing/library/esm/core/oned/MultiFormatUPCEANReader.js';
import RGBLuminanceSource from '@zxing/library/esm/core/RGBLuminanceSource.js';
import { validBarcode } from '../../utils/barcode';

const reader = new MultiFormatUPCEANReader(new Map([[DecodeHintType.POSSIBLE_FORMATS,
  [BarcodeFormat.EAN_8, BarcodeFormat.EAN_13, BarcodeFormat.UPC_A]]]));

export function decodeBarcode({data, width, height}: Pick<ImageData, 'data' | 'width' | 'height'>, photo = false) {
  const gray = new Uint8ClampedArray(width * height);
  for (let i = 0; i < gray.length; i++) {
    const p = i * 4;
    gray[i] = (data[p] + 2 * data[p + 1] + data[p + 2]) >> 2;
  }
  const image = new BinaryBitmap(new HybridBinarizer(new RGBLuminanceSource(gray, width, height)));
  try {
    const code = reader.decode(image, photo ? new Map([[DecodeHintType.TRY_HARDER, true]]) : undefined).getText();
    return validBarcode(code) ? code : undefined;
  } catch {
    return undefined; // No complete barcode in this frame.
  }
}

// Keep the photo on the device. Try both axes and modest tilt in either direction.
export async function readBarcodePhoto(file: File, signal: AbortSignal) {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const scale = Math.min(1, 1600 / Math.max(image.naturalWidth, image.naturalHeight));
    const w = image.naturalWidth * scale, h = image.naturalHeight * scale;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d', {willReadFrequently:true});
    if (!ctx) return;
    for (const degrees of [0,90,-12,12,78,102]) {
      if (signal.aborted) return;
      const angle = degrees * Math.PI / 180;
      const c = Math.abs(Math.cos(angle)), s = Math.abs(Math.sin(angle));
      canvas.width = Math.ceil(w*c + h*s);
      canvas.height = Math.ceil(w*s + h*c);
      ctx.fillStyle = 'white';
      ctx.fillRect(0,0,canvas.width,canvas.height);
      ctx.translate(canvas.width/2,canvas.height/2);
      ctx.rotate(angle);
      ctx.drawImage(image,-w/2,-h/2,w,h);
      const code = decodeBarcode(ctx.getImageData(0,0,canvas.width,canvas.height), true);
      if (code) return code;
      await new Promise(resolve => setTimeout(resolve, 0));
    }
  } finally {
    URL.revokeObjectURL(url);
  }
}
