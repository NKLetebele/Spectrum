import { useState } from 'react';
import { Plus } from 'lucide-react';
import Header from '@/components/Header';
import GradientCard from '@/components/GradientCard';
import EditorModal from '@/components/EditorModal';
import CreateModal from '@/components/CreateModal';
import { useGradients } from '@/hooks/useGradients';
import type { Gradient } from '@/lib/gradient-utils';

const Index = () => {
  const { gradients, addGradient, saveAsNew } = useGradients();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGradient, setSelectedGradient] = useState<Gradient | null>(null);
  const [showCreate, setShowCreate] = useState(false);

  const filtered = searchQuery.trim()
    ? gradients.filter(g => g.name.toLowerCase().includes(searchQuery.toLowerCase()))
    : gradients;

  return (
    <div className="min-h-screen bg-white">
      <Header gradients={gradients} searchQuery={searchQuery} onSearchChange={setSearchQuery} />

      <main className="container mx-auto px-4 py-8">
        {filtered.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-muted-foreground">No gradients found{searchQuery ? ` for "${searchQuery}"` : ''}.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {filtered.map(g => (
              <GradientCard key={g.id} gradient={g} onClick={setSelectedGradient} />
            ))}
          </div>
        )}
      </main>

      {/* FAB */}
      <button
        onClick={() => setShowCreate(true)}
        className="fixed bottom-6 right-6 z-40 w-16 h-16 rounded-full bg-white text-black flex items-center justify-center hover:opacity-95 transition-all duration-200 active-press border border-border/20"
        aria-label="Add new gradient"
      >
        <Plus className="w-8 h-8" strokeWidth={1.5} />
      </button>

      {/* Editor Modal */}
      {selectedGradient && (
        <EditorModal
          gradient={selectedGradient}
          onClose={() => setSelectedGradient(null)}
          onSaveAsNew={(g) => {
            saveAsNew(g);
            setSelectedGradient(null);
          }}
        />
      )}

      {/* Create Modal */}
      {showCreate && (
        <CreateModal
          onClose={() => setShowCreate(false)}
          onSave={addGradient}
        />
      )}

      <footer className="bg-white py-4">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} All rights reserved. Made by nkletebele
        </div>
      </footer>
    </div>
  );
};

export default Index;
