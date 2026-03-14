import type { Gradient } from '@/lib/gradient-utils';

interface GradientCardProps {
  gradient: Gradient;
  onClick: (gradient: Gradient) => void;
}

const GradientCard = ({ gradient, onClick }: GradientCardProps) => {
  return (
    <button
      onClick={() => onClick(gradient)}
      className="group relative rounded-xl overflow-hidden transition-all duration-300 ease-out active-press border border-border/50 bg-card focus:outline-none focus:ring-2 focus:ring-ring/20 w-full text-left"
    >
      <div
        className="aspect-[4/3] w-full"
        style={{ background: gradient.css }}
      />
      <div className="p-3 md:p-4">
        <h3 className="text-sm font-semibold text-foreground truncate">{gradient.name}</h3>
        <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{gradient.description}</p>
        <div className="flex items-center justify-between mt-2">
          <span className="text-[10px] uppercase tracking-wider text-muted-foreground/70 font-medium">
            {gradient.category}
          </span>
          <span className="text-[10px] text-muted-foreground/50">{gradient.stops.length} stops</span>
        </div>
      </div>
    </button>
  );
};

export default GradientCard;
