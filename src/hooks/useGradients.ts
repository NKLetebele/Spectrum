import { useState, useEffect } from 'react';
import type { Gradient } from '@/lib/gradient-utils';
import defaultGradients from '@/data/gradients.json';

const STORAGE_KEY = 'spectrum-gradients';

export function useGradients() {
  const [gradients, setGradients] = useState<Gradient[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed: Gradient[] = JSON.parse(stored);
        // Merge any default gradients that are missing from stored data (by id)
        const existingIds = new Set(parsed.map(g => g.id));
        const defaults = defaultGradients as Gradient[];
        const missing = defaults.filter(d => !existingIds.has(d.id));
        if (missing.length > 0) {
          const merged = [...parsed, ...missing];
          try { localStorage.setItem(STORAGE_KEY, JSON.stringify(merged)); } catch {}
          return merged;
        }
        return parsed;
      }
    } catch {}
    return defaultGradients as Gradient[];
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(gradients));
  }, [gradients]);

  const addGradient = (gradient: Omit<Gradient, 'id'>) => {
    const baseName = gradient.name;
    const versions = gradients.filter(g => g.name.startsWith(baseName));
    const nextVersion = versions.length > 0 ? ` Part ${versions.length + 1}` : '';
    const newGradient: Gradient = {
      ...gradient,
      name: `${baseName}${nextVersion}`,
      id: crypto.randomUUID(),
    };
    setGradients(prev => [...prev, newGradient]);
    return newGradient;
  };

  const saveAsNew = (gradient: Gradient) => {
    const baseName = gradient.name.replace(/ Part \d+$/, '');
    const versions = gradients.filter(g => g.name.startsWith(baseName));
    const newGradient: Gradient = {
      ...gradient,
      name: `${baseName} Part ${versions.length + 1}`,
      id: crypto.randomUUID(),
    };
    setGradients(prev => [...prev, newGradient]);
    return newGradient;
  };

  return { gradients, addGradient, saveAsNew };
}
