const introduction = 1.35;
const lastPhotoHold = 0.8;
const photoHold = 0.16;
export const galleryPhotoWidth = 480;
export const galleryPanelHeight = 320;

type Panel = {
  left: number;
  right: number;
  leftTop: number;
  rightTop: number;
  leftBottom: number;
  rightBottom: number;
  opacity: number;
};

function clamp(value: number) {
  return Math.max(0, Math.min(1, value));
}

function ease(value: number) {
  const progress = clamp(value);
  return progress * progress * (3 - 2 * progress);
}

function mix(from: number, to: number, progress: number) {
  return from + (to - from) * progress;
}

function interpolate(from: Panel, to: Panel, progress: number): Panel {
  return {
    left: mix(from.left, to.left, progress),
    right: mix(from.right, to.right, progress),
    leftTop: mix(from.leftTop, to.leftTop, progress),
    rightTop: mix(from.rightTop, to.rightTop, progress),
    leftBottom: mix(from.leftBottom, to.leftBottom, progress),
    rightBottom: mix(from.rightBottom, to.rightBottom, progress),
    opacity: mix(from.opacity, to.opacity, progress),
  };
}

export function galleryScrollUnits(photoCount: number) {
  return introduction + photoCount - 1 + lastPhotoHold;
}

export function getGalleryProgress(progress: number, photoCount: number) {
  const units = clamp(progress) * galleryScrollUnits(photoCount);
  const intro = clamp(units / introduction);
  const photos = Math.max(0, Math.min(photoCount - 1, units - introduction));
  const index = Math.floor(photos);
  const shift = ease((photos - index - photoHold) / (1 - photoHold));
  const opening = ease((intro - 0.61) / 0.39);

  return {
    position: index + shift,
    shift,
    scale: mix(0.23, 1, 1 - (1 - intro) ** 3),
    opening,
    sweep: intro < 1 ? opening : shift,
  };
}

export function createGalleryLayout(width: number, height: number) {
  const compact = width <= 700;
  const highlightWidth = Math.min(width * (compact ? 0.89 : 0.51), height * 1.13, 820);
  const highlightHeight = highlightWidth * 2 / 3;
  const top = (height - highlightHeight) / 2;
  const bottom = height - top;
  const gap = compact ? 3 : 6;
  const overlap = compact ? highlightWidth * 0.31 : 0;

  const highlight: Panel = {
    left: (width - highlightWidth) / 2,
    right: (width + highlightWidth) / 2,
    leftTop: top,
    rightTop: top,
    leftBottom: bottom,
    rightBottom: bottom,
    opacity: 1,
  };

  const preview: Panel = {
    left: highlight.right + gap - overlap,
    right: compact ? width + 9 : width - Math.min(64, width * 0.041),
    leftTop: top + 2,
    rightTop: 2,
    leftBottom: bottom - 2,
    rightBottom: 2 + highlightHeight * (compact ? 0.66 : 0.78),
    opacity: 1,
  };

  const incomingLeft = preview.right + gap;
  const incomingTop = preview.rightTop - highlightHeight * 0.64;
  const incoming: Panel = {
    left: incomingLeft,
    right: incomingLeft + (preview.right - preview.left) * 0.8,
    leftTop: incomingTop,
    rightTop: incomingTop - highlightHeight * 0.25,
    leftBottom: incomingTop + highlightHeight * 0.63,
    rightBottom: incomingTop + highlightHeight * 0.28,
    opacity: 0,
  };

  function opposite(panel: Panel): Panel {
    return {
      left: width - panel.right,
      right: width - panel.left,
      leftTop: height - panel.rightBottom,
      rightTop: height - panel.leftBottom,
      leftBottom: height - panel.rightTop,
      rightBottom: height - panel.leftTop,
      opacity: panel.opacity,
    };
  }

  const closedPreview = {
    ...preview,
    right: preview.left + 1,
    rightTop: preview.leftTop,
    rightBottom: preview.leftBottom,
    opacity: 0,
  };

  return {
    overlap,
    stops: [opposite(incoming), opposite(preview), highlight, preview, incoming],
    center: highlight,
    preview,
    afterview: opposite(preview),
    closedPreview,
    closedAfterview: opposite(closedPreview),
  };
}

export function photoOffset(photo: number, position: number, count: number) {
  const offset = photo - position;
  // Wrap only away from the visible panels, so a photo keeps its own element across a move.
  return offset - Math.round(offset / count) * count;
}

export function getPanel(
  layout: ReturnType<typeof createGalleryLayout>,
  progress: ReturnType<typeof getGalleryProgress>,
  offset: number,
) {
  const { center, preview, afterview, stops } = layout;

  if (progress.opening < 1) {
    if (offset === 1) return interpolate(layout.closedPreview, preview, progress.opening);
    if (offset === -1) return interpolate(layout.closedAfterview, afterview, progress.opening);

    const halfWidth = (center.right - center.left) * (1 - progress.scale) / 2;
    const halfHeight = (center.leftBottom - center.leftTop) * (1 - progress.scale) / 2;
    return {
      ...center,
      left: center.left + halfWidth,
      right: center.right - halfWidth,
      leftTop: center.leftTop + halfHeight,
      rightTop: center.rightTop + halfHeight,
      leftBottom: center.leftBottom - halfHeight,
      rightBottom: center.rightBottom - halfHeight,
    };
  }

  const slot = offset + 2;
  const leadingStop = Math.min(3, Math.floor(slot));
  const panel = interpolate(stops[leadingStop], stops[leadingStop + 1], slot - leadingStop);

  // The mobile wings sit behind the highlight at rest. Make room where two photos trade places.
  const offsetX = Math.sign(offset) * layout.overlap * 0.5 * Math.sin(Math.PI * progress.shift) ** 2;
  return { ...panel, left: panel.left + offsetX, right: panel.right + offsetX };
}

export function photoTransform(
  box: ReturnType<typeof drawPanel>,
  sourceHeight: number,
  focalX: number,
  focalY: number,
) {
  const scale = Math.max(box.width / galleryPhotoWidth, box.height / sourceHeight);
  const x = (box.width - galleryPhotoWidth * scale) * focalX / box.scaleX;
  const y = ((box.height - sourceHeight * scale) * focalY + box.photoTop - box.shear * x) / box.scaleY;
  const horizontal = scale / box.scaleX;

  // Cancel the panel's shear and non-uniform scale so the photo keeps its crop and aspect ratio.
  return `matrix(${horizontal}, ${-box.shear * horizontal / box.scaleY}, 0, ${scale / box.scaleY}, ${x}, ${y})`;
}

export function drawPanel(panel: Panel) {
  const width = panel.right - panel.left;
  const top = Math.min(panel.leftTop, panel.rightTop);
  const height = Math.max(panel.leftBottom, panel.rightBottom) - top;
  const drift = ((panel.rightTop - panel.leftTop) + (panel.rightBottom - panel.leftBottom)) / 2;
  const scaleX = width / galleryPhotoWidth;
  const scaleY = Math.max(1, height - Math.abs(drift)) / galleryPanelHeight;
  const shear = drift / galleryPhotoWidth;
  const photoTop = Math.min(0, drift);

  return {
    width,
    height,
    scaleX,
    scaleY,
    shear,
    photoTop,
    transform: `matrix(${scaleX}, ${shear}, 0, ${scaleY}, ${panel.left}, ${top - photoTop})`,
  };
}
