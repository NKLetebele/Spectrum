import { useState, useCallback, useEffect } from 'react';
import { Slider } from '@/components/ui/slider';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Copy, Download, FileCode, Image, Save, X, ChevronDown } from 'lucide-react';
import type { Gradient, GradientStop } from '@/lib/gradient-utils';
import {
  applyExposure,
  applyContrast,
  applyFrequency,
  buildCssString,
  parseCssGradient,
  generateSvg,
  downloadFile,
  downloadPng,
} from '@/lib/gradient-utils';
import { toast } from 'sonner';

interface EditorModalProps {
  gradient: Gradient;
  onClose: () => void;
  onSaveAsNew: (gradient: Gradient) => void;
}

const EditorModal = ({ gradient, onClose, onSaveAsNew }: EditorModalProps) => {
  const [baseStops] = useState<GradientStop[]>(gradient.stops);
  const [exposure, setExposure] = useState(0);
  const [contrast, setContrast] = useState(0);
  const [frequency, setFrequency] = useState(100);
  const [phase, setPhase] = useState(gradient.angle);
  const [cssCode, setCssCode] = useState('');

  const computeStops = useCallback(() => {
    let s = baseStops;
    if (exposure !== 0) s = applyExposure(s, exposure);
    if (contrast !== 0) s = applyContrast(s, contrast);
    if (frequency !== 100) s = applyFrequency(s, frequency);
    return s;
  }, [baseStops, exposure, contrast, frequency]);

  const currentStops = computeStops();
  const currentCss = currentStops.length > 0 ? buildCssString(currentStops, phase) : gradient.css;

  useEffect(() => {
    setCssCode(`background: ${currentCss};`);
  }, [currentCss, gradient.css]);

  const handleCssChange = (value: string) => {
    setCssCode(value);
    const clean = value.replace(/^background:\s*/, '').replace(/;$/, '').trim();
    const parsed = parseCssGradient(clean);
    if (parsed) {
      setPhase(parsed.angle);
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard`);
  };

  const handleSaveAsNew = () => {
    const newGradient: Gradient = {
      ...gradient,
      stops: currentStops,
      angle: phase,
      css: currentCss,
    };
    onSaveAsNew(newGradient);
    toast.success('Gradient saved as new version');
  };

  const svgString = generateSvg(currentStops, phase);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in" onClick={onClose}>
      <div className="absolute inset-0 bg-foreground/40 backdrop-blur-sm" />
      <div
        onClick={e => e.stopPropagation()}
        className="relative w-full max-w-5xl max-h-[90vh] overflow-y-auto glass rounded-2xl shadow-elevated animate-modal-in"
      >
        {/* Close */}
        <button onClick={onClose} className="absolute top-4 right-4 z-10 p-2 rounded-full hover:bg-accent transition-colors">
          <X className="w-5 h-5 text-foreground" />
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr]">
          {/* Left: Canvas */}
          <div className="p-4 md:p-6">
            <div
              className="w-full aspect-square rounded-xl shadow-layered"
              style={{ background: currentCss }}
            />
          </div>

          {/* Right: Inspector */}
          <div className="p-4 md:p-6 flex flex-col gap-5 border-t lg:border-t-0 lg:border-l border-border/50">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-brand text-foreground">{gradient.name}</h2>
              <DropdownMenu>
                <DropdownMenuTrigger className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium bg-primary text-primary-foreground hover:opacity-90 transition-opacity active-press">
                  Actions <ChevronDown className="w-3.5 h-3.5" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem onClick={handleSaveAsNew}>
                    <Save className="w-4 h-4 mr-2" /> Save as New
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuLabel className="text-xs text-muted-foreground">Copy</DropdownMenuLabel>
                  <DropdownMenuItem onClick={() => copyToClipboard(`background: ${currentCss};`, 'CSS')}>
                    <Copy className="w-4 h-4 mr-2" /> Copy CSS
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => copyToClipboard(svgString, 'SVG')}>
                    <FileCode className="w-4 h-4 mr-2" /> Copy SVG
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => {
                    const canvas = document.createElement('canvas');
                    canvas.width = 800; canvas.height = 400;
                    const ctx = canvas.getContext('2d')!;
                    const rad = (phase - 90) * (Math.PI / 180);
                    const g = ctx.createLinearGradient(
                      400 - 400 * Math.cos(rad), 200 - 200 * Math.sin(rad),
                      400 + 400 * Math.cos(rad), 200 + 200 * Math.sin(rad)
                    );
                    currentStops.forEach(s => g.addColorStop(s.position / 100, s.color));
                    ctx.fillStyle = g; ctx.fillRect(0, 0, 800, 400);
                    canvas.toBlob(blob => {
                      if (!blob) return;
                      navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
                      toast.success('PNG copied to clipboard');
                    });
                  }}>
                    <Image className="w-4 h-4 mr-2" /> Copy PNG
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuLabel className="text-xs text-muted-foreground">Download</DropdownMenuLabel>
                  <DropdownMenuItem onClick={() => downloadFile(svgString, `${gradient.name}.svg`, 'image/svg+xml')}>
                    <Download className="w-4 h-4 mr-2" /> Download SVG
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => downloadPng(currentStops, phase, `${gradient.name}.png`)}>
                    <Download className="w-4 h-4 mr-2" /> Download PNG
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            {/* Sliders */}
            <div className="space-y-4">
              <SliderControl label="Exposure" value={exposure} min={-50} max={50} onChange={v => setExposure(v)} />
              <SliderControl label="Contrast" value={contrast} min={-50} max={50} onChange={v => setContrast(v)} />
              <SliderControl label="Frequency" value={frequency} min={20} max={200} onChange={v => setFrequency(v)} />
              <SliderControl label="Phase" value={phase} min={0} max={360} unit="°" onChange={v => setPhase(v)} />
            </div>

            {/* Code Editor */}
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">CSS Code</label>
              <textarea
                value={cssCode}
                onChange={e => handleCssChange(e.target.value)}
                spellCheck={false}
                className="w-full h-24 rounded-xl bg-foreground text-primary-foreground font-mono-code p-3 resize-none border-0 focus:outline-none focus:ring-2 focus:ring-ring/20"
              />
            </div>

            {/* Details */}
            <div className="mt-auto pt-4 border-t border-border/50 space-y-1">
              <p className="text-sm text-foreground">{gradient.description}</p>
              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                <span>By {gradient.author}</span>
                <span>•</span>
                <span>{gradient.category}</span>
                <span>•</span>
                <span>{currentStops.length} stops</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

function SliderControl({ label, value, min, max, unit = '', onChange }: {
  label: string; value: number; min: number; max: number; unit?: string; onChange: (v: number) => void;
}) {
  return (
    <div>
      <div className="flex justify-between items-center mb-1.5">
        <label className="text-xs font-medium text-muted-foreground">{label}</label>
        <span className="text-xs font-mono-code text-muted-foreground">{value}{unit}</span>
      </div>
      <Slider
        value={[value]}
        min={min}
        max={max}
        step={1}
        onValueChange={([v]) => onChange(v)}
        className="cursor-pointer"
      />
    </div>
  );
}

export default EditorModal;
