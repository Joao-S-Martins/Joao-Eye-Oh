// Picks a dark colour from a photo, for bars with white text on them.
import sharp from 'sharp';

const NO_PHOTO = 'oklch(0.33 0.045 235)';
const cache = new Map<string, Promise<string>>();

export function deepColour(file?: string): Promise<string> {
  if (!file) return Promise.resolve(NO_PHOTO);
  const still = file.replace(/\.mp4$/, '.poster.jpg');
  let colour = cache.get(still);
  if (!colour) cache.set(still, (colour = pick(still)));
  return colour;
}

async function pick(file: string) {
  const { data } = await sharp(file)
    .resize(48, 48, { fit: 'fill' })
    .toColourspace('srgb')
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  // Add up the strength of each hue, in 24 slices of the colour wheel.
  const slices = Array.from({ length: 24 }, () => ({ a: 0, b: 0, weight: 0 }));
  for (let i = 0; i < data.length; i += 3) {
    const { a, b } = oklab(data[i]!, data[i + 1]!, data[i + 2]!);
    const strength = Math.hypot(a, b);
    const slice = slices[Math.floor(((Math.atan2(b, a) / (2 * Math.PI) + 1) % 1) * 24)]!;
    slice.a += a * strength;
    slice.b += b * strength;
    slice.weight += strength;
  }
  const { a, b, weight } = slices.reduce((best, slice) =>
    slice.weight > best.weight ? slice : best,
  );
  if (!weight) return NO_PHOTO;
  const hue = ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360;
  // Always the same darkness, so white text has at least 7:1 contrast.
  const chroma = Math.min(0.075, Math.max(0.02, Math.hypot(a, b) / weight));
  return `oklch(0.33 ${chroma.toFixed(3)} ${hue.toFixed(0)})`;
}

function oklab(...rgb: [number, number, number]) {
  const [r, g, b] = rgb.map((value) => {
    const v = value / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return {
    a: 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    b: 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  };
}
