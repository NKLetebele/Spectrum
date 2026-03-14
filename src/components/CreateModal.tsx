import { useState } from 'react';
import { Slider } from '@/components/ui/slider';
import { X } from 'lucide-react';
import type { Gradient, GradientStop } from '@/lib/gradient-utils';
import {
  applyExposure,
  applyContrast,
  applyFrequency,
  buildCssString,
  parseCssGradient,
} from '@/lib/gradient-utils';
import { toast } from 'sonner';

const DEFAULT_STOPS: GradientStop[] = [
  { color: '#ffffd1', position: 0 },
  { color: '#ffe07e', position: 16.667 },
  { color: '#ff531e', position: 33.333 },
  { color: '#730000', position: 50 },
  { color: '#000000', position: 66.667 },
  { color: '#002d2f', position: 83.333 },
  { color: '#0bbc91', position: 100 },
];

interface CreateModalProps {
  onClose: () => void;
  onSave: (gradient: Omit<Gradient, 'id'>) => void;
}

const CreateModal = ({ onClose, onSave }: CreateModalProps) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [baseStops] = useState<GradientStop[]>(DEFAULT_STOPS);
  const [exposure, setExposure] = useState(0);
  const [contrast, setContrast] = useState(0);
  const [frequency, setFrequency] = useState(100);
  const [phase, setPhase] = useState(90);
  const [cssCode, setCssCode] = useState('');

  const computeStops = () => {
    let s = baseStops;
    if (exposure !== 0) s = applyExposure(s, exposure);
    if (contrast !== 0) s = applyContrast(s, contrast);
    if (frequency !== 100) s = applyFrequency(s, frequency);
    return s;
  };

  const currentStops = computeStops();
  const currentCss = buildCssString(currentStops, phase);

  const displayCss = cssCode || `background: ${currentCss};`;

  const handleCssChange = (value: string) => {
    setCssCode(value);
    const clean = value.replace(/^background:\s*/, '').replace(/;$/, '').trim();
    const parsed = parseCssGradient(clean);
    if (parsed) {
      setPhase(parsed.angle);
    }
  };

  const handleSave = () => {
    if (!name.trim()) {
      toast.error('Please enter a gradient name');
      return;
    }
    onSave({
      name: name.trim(),
      description: description.trim() || 'A custom gradient',
      css: currentCss,
      stops: currentStops,
      angle: phase,
      author: 'You',
      category: 'Custom',
    });
    toast.success('Gradient created!');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in" onClick={onClose}>
      <div className="absolute inset-0 bg-foreground/40 backdrop-blur-sm" />
      <div
        onClick={e => e.stopPropagation()}
        className="relative w-full max-w-5xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl shadow-elevated animate-modal-in"
      >
        <button onClick={onClose} className="absolute top-4 right-4 z-10 p-2 rounded-full hover:bg-accent transition-colors">
          <X className="w-5 h-5 text-foreground" />
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr]">
          {/* Left: Preview */}
          <div className="p-4 md:p-6">
            <div
              className="w-full aspect-square rounded-xl shadow-layered"
              style={{ background: currentCss }}
            />
          </div>

          {/* Right: Controls */}
          <div className="p-4 md:p-6 flex flex-col gap-4 border-t lg:border-t-0 lg:border-l border-border/50">
            <h2 className="text-lg font-brand text-foreground">Create Gradient</h2>

            {/* Name & Description */}
            <div className="space-y-3">
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Name</label>
                <input
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="My Gradient"
                  className="w-full rounded-xl px-3 py-2 text-sm bg-card border border-border focus:outline-none focus:ring-2 focus:ring-ring/20"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Description</label>
                <input
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="A beautiful gradient..."
                  className="w-full rounded-xl px-3 py-2 text-sm bg-card border border-border focus:outline-none focus:ring-2 focus:ring-ring/20"
                />
              </div>
            </div>

            {/* Sliders */}
            <div className="space-y-3">
              <SliderRow label="Exposure" value={exposure} min={-50} max={50} onChange={setExposure} />
              <SliderRow label="Contrast" value={contrast} min={-50} max={50} onChange={setContrast} />
              <SliderRow label="Frequency" value={frequency} min={20} max={200} onChange={setFrequency} />
              <SliderRow label="Phase" value={phase} min={0} max={360} unit="°" onChange={setPhase} />
            </div>

            {/* Code */}
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">CSS Code</label>
              <textarea
                value={displayCss}
                onChange={e => handleCssChange(e.target.value)}
                spellCheck={false}
                className="w-full h-20 rounded-xl bg-foreground text-primary-foreground font-mono-code p-3 resize-none border-0 focus:outline-none focus:ring-2 focus:ring-ring/20"
              />
            </div>

            <button
              onClick={handleSave}
              className="mt-auto w-full py-2.5 rounded-xl bg-primary text-primary-foreground font-medium text-sm hover:opacity-90 transition-opacity active-press"
            >
              Save Gradient
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

function SliderRow({ label, value, min, max, unit = '', onChange }: {
  label: string; value: number; min: number; max: number; unit?: string; onChange: (v: number) => void;
}) {
  return (
    <div>
      <div className="flex justify-between items-center mb-1">
        <label className="text-xs font-medium text-muted-foreground">{label}</label>
        <span className="text-xs font-mono-code text-muted-foreground">{value}{unit}</span>
      </div>
      <Slider value={[value]} min={min} max={max} step={1} onValueChange={([v]) => onChange(v)} className="cursor-pointer" />
    </div>
  );
}

export default CreateModal;
