type Size = { width: number; height: number };
type Box = Size & { left: number; top: number };

// Map the visible guide back through the centered object-cover video crop.
export function sourceCrop(source: Size, video: Box, guide: Box) {
  const scale = Math.max(video.width / source.width, video.height / source.height);
  const x = (guide.left - video.left + (source.width * scale - video.width) / 2) / scale;
  const y = (guide.top - video.top + (source.height * scale - video.height) / 2) / scale;
  const left = Math.max(0, Math.round(x));
  const top = Math.max(0, Math.round(y));
  return {
    left, top,
    width: Math.min(source.width - left, Math.round(guide.width / scale)),
    height: Math.min(source.height - top, Math.round(guide.height / scale)),
  };
}

export function cropFrame(video: HTMLVideoElement, guide: HTMLElement, maxSide: number, reusable?: HTMLCanvasElement) {
  if (video.readyState < 2 || !video.videoWidth || !video.videoHeight || !guide.clientWidth) return;
  const crop = sourceCrop({width: video.videoWidth, height: video.videoHeight},
    video.getBoundingClientRect(), guide.getBoundingClientRect());
  const ratio = Math.min(1, maxSide / Math.max(crop.width, crop.height));
  const frame = reusable ?? document.createElement('canvas');
  if(frame.width!==Math.round(crop.width*ratio))frame.width=Math.round(crop.width*ratio);
  if(frame.height!==Math.round(crop.height*ratio))frame.height=Math.round(crop.height*ratio);
  const ctx = frame.getContext('2d',{willReadFrequently:true});
  if (!ctx || !frame.width || !frame.height) return;
  ctx.drawImage(video, crop.left, crop.top, crop.width, crop.height, 0, 0, frame.width, frame.height);
  return frame;
}

type Pixels = Pick<ImageData, 'data' | 'width' | 'height'>;

export function mirrorByDefault(facing: string | undefined, label: string) {
  if (facing) return facing === 'user';
  return /front|facetime|integrated|webcam|built.in/i.test(label) && !/rear|back|environment/i.test(label);
}

// Compare frames from one burst at the same resolution. Ignore the edges
// where fingers and objects behind the package can be sharper than the text.
export function focusScore({data, width, height}: Pixels) {
  const gray = new Uint8Array(width * height);
  let light = 0;
  for (let i = 0; i < gray.length; i++) {
    const p = i * 4;
    gray[i] = (data[p] * 77 + data[p + 1] * 150 + data[p + 2] * 29) >> 8;
    light += gray[i];
  }
  if (light < gray.length * 48) return -1;
  if (light > gray.length * 247) return 0;
  let energy = 0, sum = 0, intensity=0, squared=0;
  const dx = Math.max(1, Math.floor(width * .12));
  const dy = Math.max(1, Math.floor(height * .2));
  for (let y = dy; y < height - dy; y++) {
    for (let x = dx; x < width - dx; x++) {
      const i = y * width + x;
      const edge = 4 * gray[i] - gray[i - 1] - gray[i + 1] - gray[i - width] - gray[i + width];
      intensity+=gray[i];squared+=gray[i]*gray[i];
      if (Math.abs(edge) > 24) {energy += edge * edge;sum+=edge;}
    }
  }
  const count=Math.max(1,(width-2*dx)*(height-2*dy));
  // Noise on a plain surface can produce high Laplacian energy without text.
  if(squared/count-(intensity/count)**2<64)return 0;
  return energy/count-(sum/count)**2;
}

export function focusHint(score: number) {
  return score < 0 ? 'dark' : score < 95 ? 'soft' : 'ready';
}

export function assessFrame(pixels: Pixels) {
  return focusHint(focusScore(pixels));
}

// Preserve panel order and the original pixels. OCR reconciles the overlapping lines.
export function combinePanels(frames: HTMLCanvasElement[]) {
  if (!frames.length || frames.length > 3) throw Error('Expected one to three photos');
  if (frames.length === 1) return frames[0].toDataURL('image/jpeg', 0.94);
  const sheet = document.createElement('canvas');
  const gap = 20;
  sheet.width = Math.max(...frames.map(f => f.width));
  sheet.height = frames.reduce((h,f) => h + f.height, gap * (frames.length - 1));
  const ctx = sheet.getContext('2d');
  if (!ctx) throw Error('Canvas unavailable');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, sheet.width, sheet.height);
  let y = 0;
  for (const frame of frames) {
    ctx.drawImage(frame, Math.round((sheet.width - frame.width) / 2), y);
    y += frame.height + gap;
  }
  return sheet.toDataURL('image/jpeg', 0.94);
}
