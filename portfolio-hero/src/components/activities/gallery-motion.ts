const introduction = 1.35;
const lastPhotoHold = 0.8;

type Panel = {
  left: number;
  right: number;
  leftTop: number;
  rightTop: number;
  leftBottom: number;
  rightBottom: number;
  radius: number;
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
    radius: mix(from.radius, to.radius, progress),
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
  const shift = ease(photos - index);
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
    radius: compact ? 12 : 18,
    opacity: 1,
  };

  const preview: Panel = {
    left: highlight.right + gap - overlap,
    right: compact ? width + 9 : width - Math.min(64, width * 0.041),
    leftTop: top + 2,
    rightTop: 2,
    leftBottom: bottom - 2,
    rightBottom: 2 + highlightHeight * (compact ? 0.66 : 0.78),
    radius: compact ? 14 : 20,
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
    radius: preview.radius,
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
      radius: panel.radius,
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
    center: highlight,
    preview,
    afterview: opposite(preview),
    incoming,
    outgoing: opposite(incoming),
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
  const { center, preview, afterview, incoming, outgoing } = layout;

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
      radius: center.radius * progress.scale,
    };
  }

  const stops = [outgoing, afterview, center, preview, incoming];
  const slot = offset + 2;
  const leadingStop = Math.min(3, Math.floor(slot));
  const panel = interpolate(stops[leadingStop], stops[leadingStop + 1], slot - leadingStop);

  // The mobile wings sit behind the highlight at rest. Make room where two photos trade places.
  const offsetX = Math.sign(offset) * layout.overlap * 0.5 * Math.sin(Math.PI * progress.shift) ** 2;
  return { ...panel, left: panel.left + offsetX, right: panel.right + offsetX };
}

export function drawPanel(panel: Panel, side: "left" | "right") {
  const width = panel.right - panel.left;
  const y = Math.min(panel.leftTop, panel.rightTop);
  const height = Math.max(panel.leftBottom, panel.rightBottom) - y;
  const topLeft = panel.leftTop - y;
  const topRight = panel.rightTop - y;
  const bottomLeft = panel.leftBottom - y;
  const bottomRight = panel.rightBottom - y;
  const radius = Math.min(panel.radius, width * 0.21, height * 0.13);
  const firstControl = width * 0.42;
  const secondControl = width * 0.58;

  const topEdge = `M ${radius} ${topLeft} C ${firstControl} ${topLeft} ${secondControl} ${topRight} ${width - radius} ${topRight}`;
  const bottomEdge = `C ${secondControl} ${bottomRight} ${firstControl} ${bottomLeft} ${radius} ${bottomLeft}`;
  const outline = [
    topEdge,
    `Q ${width} ${topRight} ${width} ${topRight + radius}`,
    `L ${width} ${bottomRight - radius} Q ${width} ${bottomRight} ${width - radius} ${bottomRight}`,
    bottomEdge,
    `Q 0 ${bottomLeft} 0 ${bottomLeft - radius} L 0 ${topLeft + radius} Q 0 ${topLeft} ${radius} ${topLeft} Z`,
  ].join(" ");

  return {
    x: panel.left,
    y,
    width,
    height,
    outline,
    sweep: side === "right" ? topEdge : `M ${width - radius} ${bottomRight} ${bottomEdge}`,
  };
}
