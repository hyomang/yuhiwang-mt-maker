import React from 'react';
import {
  Footprints,
  Glasses,
  Palette,
  Scissors,
  Shirt,
  Smile,
  Sparkles,
  User,
  Wand2,
} from 'lucide-react';
import { CATEGORIES } from '../../data/partsCatalog';
import type { CategoryId } from '../../types/character';

interface CategorySidebarProps {
  activeCategory: CategoryId;
  onSelect: (category: CategoryId) => void;
}

const ICONS: Record<CategoryId, React.FC<{ className?: string }>> = {
  body: Palette,
  face: Smile,
  hair: Scissors,
  top: Shirt,
  bottom: User,
  shoes: Footprints,
  accessories: Glasses,
  prop: Sparkles,
  pose: Wand2,
};

export const CategorySidebar: React.FC<CategorySidebarProps> = ({ activeCategory, onSelect }) => {
  return (
    <>
      {/* Desktop vertical left rail */}
      <aside className="hidden w-28 shrink-0 flex-col gap-1.5 overflow-y-auto border-r border-violet-200/80 bg-white/85 p-2.5 lg:flex">
        {CATEGORIES.map((cat) => {
          const Icon = ICONS[cat.id];
          const active = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelect(cat.id)}
              className={`group flex flex-col items-center justify-center gap-1 rounded-2xl px-2 py-2.5 text-center transition-all ${
                active
                  ? 'bg-gradient-to-br from-violet-600 to-purple-700 text-white shadow-md shadow-violet-500/25'
                  : 'text-violet-900/75 hover:bg-violet-50 hover:text-violet-950'
              }`}
            >
              <Icon className={`h-5 w-5 transition-transform group-hover:scale-110 ${active ? 'text-white' : 'text-violet-600'}`} />
              <span className="text-[11px] font-bold leading-tight">{cat.label}</span>
            </button>
          );
        })}
      </aside>

      {/* Mobile & tablet horizontal tab strip */}
      <nav className="flex shrink-0 gap-1.5 overflow-x-auto border-y border-violet-200/80 bg-white/95 px-2.5 py-2 lg:hidden">
        {CATEGORIES.map((cat) => {
          const Icon = ICONS[cat.id];
          const active = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelect(cat.id)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                active
                  ? 'bg-gradient-to-r from-violet-600 to-purple-700 text-white shadow-sm'
                  : 'bg-violet-50 text-violet-800 hover:bg-violet-100'
              }`}
            >
              <Icon className={`h-3.5 w-3.5 ${active ? 'text-white' : 'text-violet-600'}`} />
              <span>{cat.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
