type ImageBox = {
  x: number;
  y: number;
  width: number;
  height: number;
};

type Particle = {
  x: number;
  y: number;
  startOffsetX: number;
  startOffsetY: number;
  scrollOffsetX: number;
  scrollOffsetY: number;
  sway: number;
  delay: number;
  size: number;
  color: string;
};

function clampProgress(value: number) {
  return Math.min(1, Math.max(0, value));
}

export function createPortraitParticles(
  canvas: HTMLCanvasElement,
  image: HTMLImageElement,
  width: number,
  height: number,
  reducedDensity: boolean,
  imageBox: ImageBox = { x: 0, y: 0, width, height },
) {
  if (
    width <= 0 ||
    height <= 0 ||
    imageBox.width <= 0 ||
    imageBox.height <= 0 ||
    !image.naturalWidth ||
    !image.naturalHeight
  ) {
    return null;
  }

  const context = canvas.getContext("2d");
  const source = document.createElement("canvas");
  const sourceContext = source.getContext("2d");

  if (!context || !sourceContext) {
    return null;
  }

  const imageRatio = image.naturalWidth / image.naturalHeight;
  const paintWidth = Math.min(imageBox.width, imageBox.height * imageRatio);
  const paintHeight = paintWidth / imageRatio;
  const gridSize = Math.max(1, Math.min(reducedDensity ? 3_600 : 12_000, paintWidth * paintHeight / 36));
  const columns = Math.max(1, Math.round(Math.sqrt(gridSize * imageRatio)));
  const rows = Math.max(1, Math.round(gridSize / columns));
  source.width = columns * 3;
  source.height = rows * 3;

  let pixels: Uint8ClampedArray;

  try {
    sourceContext.drawImage(image, 0, 0, source.width, source.height);
    pixels = sourceContext.getImageData(0, 0, source.width, source.height).data;
  } catch {
    return null;
  }

  const paintLeft = imageBox.x + (imageBox.width - paintWidth) / 2;
  const paintTop = imageBox.y + (imageBox.height - paintHeight) / 2;
  const spacing = paintWidth / columns;
  const particles: Particle[] = [];
  let seed = 0x8340af;

  function random() {
    seed = (Math.imul(seed, 1_664_525) + 1_013_904_223) >>> 0;
    return seed / 4_294_967_296;
  }

  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const sampleX = column * 3 + Math.floor(random() * 3);
      const sampleY = row * 3 + Math.floor(random() * 3);
      const pixel = (sampleY * source.width + sampleX) * 4;
      const alpha = pixels[pixel + 3];

      if (alpha < 42) {
        continue;
      }

      const relativeX = (sampleX + 0.5) / source.width;
      const relativeY = (sampleY + 0.5) / source.height;
      const direction = relativeX - 0.5 + (random() - 0.5) * 0.65;

      particles.push({
        x: paintLeft + relativeX * paintWidth,
        y: paintTop + relativeY * paintHeight,
        startOffsetX: (random() - 0.5) * Math.min(width * 1.2, paintWidth * 1.5),
        startOffsetY: (random() - 0.56) * paintHeight * 1.4,
        scrollOffsetX: direction * Math.min(width * 0.85, paintWidth * 1.15),
        scrollOffsetY: -(0.26 + random() * 0.75) * paintHeight,
        sway: (random() - 0.5) * paintWidth * 0.14,
        delay: random() * 0.28,
        size: Math.max(1.1, spacing * (0.64 + random() * 0.4)),
        color: `rgba(${pixels[pixel]}, ${pixels[pixel + 1]}, ${pixels[pixel + 2]}, ${alpha / 255})`,
      });
    }
  }

  if (!particles.length) {
    return null;
  }

  const resolution = Math.min(window.devicePixelRatio || 1, reducedDensity ? 1.5 : 2);
  const pixelBudgetScale = Math.sqrt(2_500_000 / (width * height));
  const pixelRatio = Math.min(resolution, pixelBudgetScale);
  canvas.width = Math.max(1, Math.round(width * pixelRatio));
  canvas.height = Math.max(1, Math.round(height * pixelRatio));
  context.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);

  const clear = () => {
    context.clearRect(0, 0, width, height);
  };

  const draw = (assembly: number, dispersion: number, opacity = 1) => {
    clear();

    const progress = clampProgress(dispersion);
    const visibility = clampProgress(opacity) * (1 - progress ** 1.35);

    if (visibility <= 0) {
      return;
    }

    context.globalAlpha = visibility;

    for (const particle of particles) {
      const arrival = clampProgress((assembly - particle.delay) / (1 - particle.delay));
      const distance = (1 - arrival) ** 2;
      const drift = clampProgress((progress - particle.delay * 0.37) / (1 - particle.delay * 0.37));
      const sway = 4 * drift * (1 - drift);
      const x =
        particle.x +
        particle.startOffsetX * distance +
        particle.scrollOffsetX * drift +
        particle.sway * sway;
      const y = particle.y + particle.startOffsetY * distance + particle.scrollOffsetY * drift;
      const size = particle.size * (1 - distance * 0.45 - drift * 0.25);

      context.fillStyle = particle.color;
      context.fillRect(x - size / 2, y - size / 2, size, size);
    }
  };

  return { draw, clear };
}
