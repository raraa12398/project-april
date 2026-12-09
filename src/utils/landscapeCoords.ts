export function isElementInVirtualLandscape(el: HTMLElement | null): boolean {
  return Boolean(el?.closest('[data-virtual-landscape="true"]'));
}

export function getLocalPointInRect(
  rect: DOMRect,
  clientX: number,
  clientY: number,
  isRotated: boolean
): { x: number; y: number; width: number; height: number } {
  if (!isRotated) {
    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
      width: Math.max(1, rect.width),
      height: Math.max(1, rect.height),
    };
  }
  return {
    x: clientY - rect.top,
    y: rect.right - clientX,
    width: Math.max(1, rect.height),
    height: Math.max(1, rect.width),
  };
}

export function getLocalDelta(
  dx: number,
  dy: number,
  isRotated: boolean
): { dx: number; dy: number } {
  if (!isRotated) return { dx, dy };
  return { dx: dy, dy: -dx };
}

export async function tryLockNativeLandscape(): Promise<void> {
  try {
    const orientation = (
      screen as Screen & {
        orientation?: { lock?: (mode: string) => Promise<void> };
      }
    ).orientation;
    if (orientation?.lock) {
      await orientation.lock('landscape');
    }
  } catch {
    // Ignore when browser/iframe does not allow orientation.lock without fullscreen
  }
}
