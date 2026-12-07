interface DrawIconOptions {
  size: number;
  maskable?: boolean;
}

/**
 * Draws the official square chhobighor app icon onto an HTML5 Canvas:
 * - #0D0D0D deep obsidian canvas with subtle cinematic crimson vignette
 * - Subtle Deep Crimson Red (#B30000) cinema film-frame border with sprocket notches
 * - Bold stylized "C" emblem + crisp "chhobighor" wordmark
 *
 * When `maskable` is true, scales artwork neatly into the 78% Android safe zone
 * while keeping the #0D0D0D background full-bleed to canvas edges.
 */
export function renderAppIconCanvas({
  size,
  maskable = false,
}: DrawIconOptions): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;

  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  // Full-bleed #0D0D0D background
  ctx.fillStyle = '#0D0D0D';
  ctx.fillRect(0, 0, size, size);

  // Subtle radial cinema glow behind emblem
  const bgGlow = ctx.createRadialGradient(
    size * 0.5,
    size * 0.44,
    size * 0.04,
    size * 0.5,
    size * 0.5,
    size * 0.58
  );
  bgGlow.addColorStop(0, 'rgba(179, 0, 0, 0.22)');
  bgGlow.addColorStop(0.55, 'rgba(179, 0, 0, 0.05)');
  bgGlow.addColorStop(1, 'rgba(13, 13, 13, 0)');
  ctx.fillStyle = bgGlow;
  ctx.fillRect(0, 0, size, size);

  ctx.save();
  if (maskable) {
    // Keep all artwork cleanly within the Android adaptive icon safe zone
    const scale = 0.78;
    const offset = (size * (1 - scale)) / 2;
    ctx.translate(offset, offset);
    ctx.scale(scale, scale);
  }

  // Outer subtle Deep Crimson Red cinema frame border
  const frameInset = size * 0.085;
  const frameSize = size - frameInset * 2;
  const frameRadius = size * 0.11;

  drawRoundedRect(ctx, frameInset, frameInset, frameSize, frameSize, frameRadius);
  ctx.strokeStyle = 'rgba(179, 0, 0, 0.72)';
  ctx.lineWidth = Math.max(2, size * 0.014);
  ctx.stroke();

  // Inner delicate hairline frame
  const innerInset = size * 0.118;
  const innerSize = size - innerInset * 2;
  const innerRadius = size * 0.082;
  drawRoundedRect(ctx, innerInset, innerInset, innerSize, innerSize, innerRadius);
  ctx.strokeStyle = 'rgba(179, 0, 0, 0.24)';
  ctx.lineWidth = Math.max(1, size * 0.005);
  ctx.stroke();

  // Minimalist film-frame sprocket notches along left & right frame margins
  const sprocketCount = 5;
  const sprocketW = size * 0.026;
  const sprocketH = size * 0.044;
  const sprocketR = size * 0.008;
  const leftSprocketX = frameInset + size * 0.048;
  const rightSprocketX = size - frameInset - size * 0.048 - sprocketW;
  const startY = size * 0.23;
  const endY = size * 0.77 - sprocketH;
  const stepY = (endY - startY) / (sprocketCount - 1);

  ctx.fillStyle = 'rgba(179, 0, 0, 0.48)';
  for (let i = 0; i < sprocketCount; i += 1) {
    const y = startY + i * stepY;
    drawRoundedRect(ctx, leftSprocketX, y, sprocketW, sprocketH, sprocketR);
    ctx.fill();
    drawRoundedRect(ctx, rightSprocketX, y, sprocketW, sprocketH, sprocketR);
    ctx.fill();
  }

  // Stylized bold geometric "C" emblem (cinema aperture arc)
  const cx = size * 0.5;
  const cy = size * 0.435;
  const radius = size * 0.168;
  const strokeWidth = size * 0.068;

  // Soft crimson shadow behind C
  ctx.save();
  ctx.shadowColor = 'rgba(179, 0, 0, 0.45)';
  ctx.shadowBlur = size * 0.055;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, Math.PI * 0.22, Math.PI * 1.78, false);
  ctx.strokeStyle = '#B30000';
  ctx.lineWidth = strokeWidth;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.restore();

  // Crisp inner highlight ridge along the C arc for sculpted luxury look
  ctx.beginPath();
  ctx.arc(cx, cy, radius, Math.PI * 0.26, Math.PI * 1.74, false);
  ctx.strokeStyle = 'rgba(255, 82, 82, 0.24)';
  ctx.lineWidth = Math.max(1.5, size * 0.01);
  ctx.lineCap = 'round';
  ctx.stroke();

  // Subtle golden cinema play triangle nestled inside the C aperture
  const triCenterX = cx + size * 0.022;
  const triSize = size * 0.052;
  ctx.beginPath();
  ctx.moveTo(triCenterX - triSize * 0.55, cy - triSize * 0.72);
  ctx.lineTo(triCenterX + triSize * 0.78, cy);
  ctx.lineTo(triCenterX - triSize * 0.55, cy + triSize * 0.72);
  ctx.closePath();
  ctx.fillStyle = '#F5C518';
  ctx.fill();

  // Bold "chhobighor" brand wordmark below emblem
  const fontSize = Math.round(size * 0.104);
  ctx.font = `800 ${fontSize}px "Outfit", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#F5F3EE';
  ctx.fillText('chhobighor', cx, size * 0.755);

  // Subtle crimson underline rule beneath wordmark
  const barWidth = size * 0.22;
  const barHeight = Math.max(2, size * 0.01);
  drawRoundedRect(
    ctx,
    cx - barWidth / 2,
    size * 0.822,
    barWidth,
    barHeight,
    barHeight / 2
  );
  ctx.fillStyle = '#B30000';
  ctx.fill();

  ctx.restore();
  return canvas;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function generateAppIconDataUrl(
  size: number,
  maskable = false
): string {
  const canvas = renderAppIconCanvas({ size, maskable });
  return canvas.toDataURL('image/png');
}

let activeManifestBlobUrl: string | null = null;

/**
 * Dynamically generates 180x180, 192x192, 512x512, and maskable 512x512 PNG
 * icons via HTML5 Canvas and wires them to the page favicon, apple-touch-icon,
 * and a valid standalone Web App Manifest ready for Android APK / Play Store packaging.
 */
export async function initializeDynamicPwaIconsAndManifest(): Promise<void> {
  if (typeof document === 'undefined') return;

  // Give web fonts a brief moment to settle so Outfit renders crisply on canvas
  try {
    if (document.fonts?.ready) {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => window.setTimeout(resolve, 700)),
      ]);
    }
  } catch {
    // Proceed with fallback sans font
  }

  const icon180 = generateAppIconDataUrl(180, false);
  const icon192 = generateAppIconDataUrl(192, false);
  const icon512 = generateAppIconDataUrl(512, false);
  const iconMaskable512 = generateAppIconDataUrl(512, true);

  // Update / inject PNG favicon
  upsertHeadLink('link[data-chhobighor-favicon]', {
    rel: 'icon',
    type: 'image/png',
    sizes: '192x192',
    href: icon192,
    'data-chhobighor-favicon': 'true',
  });

  // Update / inject iOS Safari PNG apple-touch-icon
  upsertHeadLink('link[rel="apple-touch-icon"]', {
    rel: 'apple-touch-icon',
    sizes: '180x180',
    href: icon180,
  });

  // Build valid Web App Manifest with Canvas-generated 192x192 & 512x512 PNG icons
  const manifest = {
    id: '/',
    name: 'chhobighor',
    short_name: 'chhobighor',
    description:
      'Modern Bengali OTT streaming app featuring originals, thrillers, comedies, and short films.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait-primary',
    theme_color: '#0D0D0D',
    background_color: '#0D0D0D',
    categories: ['entertainment', 'video'],
    icons: [
      {
        src: icon192,
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: icon512,
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: iconMaskable512,
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };

  if (activeManifestBlobUrl) {
    URL.revokeObjectURL(activeManifestBlobUrl);
  }

  const blob = new Blob([JSON.stringify(manifest, null, 2)], {
    type: 'application/manifest+json',
  });
  activeManifestBlobUrl = URL.createObjectURL(blob);

  upsertHeadLink('link[rel="manifest"]', {
    rel: 'manifest',
    href: activeManifestBlobUrl,
  });
}

function upsertHeadLink(
  selector: string,
  attributes: Record<string, string>
): void {
  let link = document.head.querySelector<HTMLLinkElement>(selector);
  if (!link) {
    link = document.createElement('link');
    document.head.appendChild(link);
  }
  for (const [key, value] of Object.entries(attributes)) {
    link.setAttribute(key, value);
  }
}

/**
 * Generates and downloads a crisp 512x512 PNG app icon ready for Google Play Store submission.
 */
export async function downloadPlayStoreIcon512(): Promise<void> {
  try {
    if (document.fonts?.ready) {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => window.setTimeout(resolve, 400)),
      ]);
    }
  } catch {
    // Ignore font readiness issues
  }

  const canvas = renderAppIconCanvas({ size: 512, maskable: false });
  const filename = 'chhobighor-play-store-icon-512x512.png';

  const triggerDownload = (href: string, shouldRevoke: boolean) => {
    const anchor = document.createElement('a');
    anchor.href = href;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    if (shouldRevoke) {
      window.setTimeout(() => URL.revokeObjectURL(href), 1500);
    }
  };

  if (canvas.toBlob) {
    await new Promise<void>((resolve) => {
      canvas.toBlob((blob) => {
        if (blob) {
          const url = URL.createObjectURL(blob);
          triggerDownload(url, true);
        } else {
          triggerDownload(canvas.toDataURL('image/png'), false);
        }
        resolve();
      }, 'image/png');
    });
  } else {
    triggerDownload(canvas.toDataURL('image/png'), false);
  }
}
