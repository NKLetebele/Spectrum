export interface GradientStop {
  color: string;
  position: number;
}

export interface Gradient {
  id: string;
  name: string;
  description: string;
  css: string;
  stops: GradientStop[];
  angle: number;
  author: string;
  category: string;
}

// Convert hex to RGB
function hexToRgb(hex: string): [number, number, number] {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? [parseInt(result[1], 16), parseInt(result[2], 16), parseInt(result[3], 16)]
    : [0, 0, 0];
}

// Convert RGB to hex
function rgbToHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b].map(x => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0')).join('');
}

// RGB to HSL
function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }
  return [h * 360, s * 100, l * 100];
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  h /= 360; s /= 100; l /= 100;
  let r, g, b;
  if (s === 0) { r = g = b = l; }
  else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1; if (t > 1) t -= 1;
      if (t < 1/6) return p + (q - p) * 6 * t;
      if (t < 1/2) return q;
      if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
      return p;
    };
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1/3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1/3);
  }
  return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
}

// Apply exposure (brightness) adjustment
export function applyExposure(stops: GradientStop[], exposure: number): GradientStop[] {
  return stops.map(stop => {
    const [r, g, b] = hexToRgb(stop.color);
    const [h, s, l] = rgbToHsl(r, g, b);
    const newL = Math.max(0, Math.min(100, l + exposure));
    const [nr, ng, nb] = hslToRgb(h, s, newL);
    return { ...stop, color: rgbToHex(nr, ng, nb) };
  });
}

// Apply contrast
export function applyContrast(stops: GradientStop[], contrast: number): GradientStop[] {
  const factor = (contrast + 100) / 100;
  return stops.map(stop => {
    const [r, g, b] = hexToRgb(stop.color);
    const [h, s, l] = rgbToHsl(r, g, b);
    const newL = Math.max(0, Math.min(100, ((l - 50) * factor) + 50));
    const [nr, ng, nb] = hslToRgb(h, s, newL);
    return { ...stop, color: rgbToHex(nr, ng, nb) };
  });
}

// Apply frequency (compress/expand stops)
export function applyFrequency(stops: GradientStop[], frequency: number): GradientStop[] {
  const factor = frequency / 100;
  return stops.map(stop => {
    const newPos = Math.max(0, Math.min(100, 50 + (stop.position - 50) * factor));
    return { ...stop, position: Math.round(newPos * 1000) / 1000 };
  });
}

// Build CSS string from stops and angle
export function buildCssString(stops: GradientStop[], angle: number): string {
  const stopsStr = stops
    .map(s => `${s.color} ${s.position.toFixed(3)}%`)
    .join(', ');
  return `linear-gradient(${angle}deg, ${stopsStr})`;
}

// Parse CSS gradient string back to stops and angle
export function parseCssGradient(css: string): { stops: GradientStop[]; angle: number } | null {
  const match = css.match(/linear-gradient\(\s*(\d+)deg\s*,\s*(.+)\)/);
  if (!match) return null;
  const angle = parseInt(match[1]);
  const stopsStr = match[2];
  const stopRegex = /(#[a-f\d]{6}|#[a-f\d]{3}|rgba?\([^)]+\))\s+([\d.]+)%/gi;
  const stops: GradientStop[] = [];
  let m;
  while ((m = stopRegex.exec(stopsStr)) !== null) {
    stops.push({ color: m[1], position: parseFloat(m[2]) });
  }
  if (stops.length === 0) return null;
  return { stops, angle };
}

// Generate SVG string
export function generateSvg(stops: GradientStop[], angle: number, width = 800, height = 400): string {
  const rad = (angle - 90) * (Math.PI / 180);
  const x1 = 50 - 50 * Math.cos(rad);
  const y1 = 50 - 50 * Math.sin(rad);
  const x2 = 50 + 50 * Math.cos(rad);
  const y2 = 50 + 50 * Math.sin(rad);

  const svgStops = stops
    .map(s => `      <stop offset="${s.position}%" stop-color="${s.color}" />`)
    .join('\n');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
  <defs>
    <linearGradient id="grad" x1="${x1.toFixed(1)}%" y1="${y1.toFixed(1)}%" x2="${x2.toFixed(1)}%" y2="${y2.toFixed(1)}%">
${svgStops}
    </linearGradient>
  </defs>
  <rect width="100%" height="100%" fill="url(#grad)" />
</svg>`;
}

// Download helper
export function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

// Download PNG from canvas
export function downloadPng(stops: GradientStop[], angle: number, filename: string) {
  const canvas = document.createElement('canvas');
  canvas.width = 1600;
  canvas.height = 900;
  const ctx = canvas.getContext('2d')!;
  
  const rad = (angle - 90) * (Math.PI / 180);
  const cx = canvas.width / 2;
  const cy = canvas.height / 2;
  const len = Math.max(canvas.width, canvas.height);
  const x1 = cx - len * Math.cos(rad) / 2;
  const y1 = cy - len * Math.sin(rad) / 2;
  const x2 = cx + len * Math.cos(rad) / 2;
  const y2 = cy + len * Math.sin(rad) / 2;

  const grad = ctx.createLinearGradient(x1, y1, x2, y2);
  stops.forEach(s => grad.addColorStop(s.position / 100, s.color));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  canvas.toBlob(blob => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }, 'image/png');
}
