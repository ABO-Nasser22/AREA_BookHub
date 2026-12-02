import {
  Camera,
  Feather,
  Languages,
  Palette,
  PenTool,
  Puzzle,
  Scissors,
  Sparkles,
  Sun,
} from 'lucide-react';
import { HOBBY_CATEGORIES } from '../../data/hobbyData';
import styles from './CategoryChips.module.css';

const ICON_MAP = {
  Scissors,
  Sparkles,
  Palette,
  PenTool,
  Puzzle,
  Camera,
  Feather,
  Languages,
  Sun,
};

/**
 * Clickable hobby category chip bar.
 */
export default function CategoryChips({
  selectedCategory = 'All',
  onSelect,
  includeAll = false,
}) {
  return (
    <div className={styles.row} role="group" aria-label="Hobby categories">
      {includeAll && (
        <button
          type="button"
          onClick={() => onSelect?.('All')}
          aria-pressed={selectedCategory === 'All'}
          className={`${styles.chip} ${
            selectedCategory === 'All' ? styles.chipActive : ''
          }`}
        >
          <span>All Hobbies</span>
        </button>
      )}

      {HOBBY_CATEGORIES.map((cat) => {
        const Icon = ICON_MAP[cat.icon] || Sparkles;
        const active = selectedCategory === cat.id;
        return (
          <button
            key={cat.id}
            type="button"
            onClick={() => onSelect?.(cat.id)}
            aria-pressed={active}
            className={`${styles.chip} ${active ? styles.chipActive : ''}`}
          >
            <Icon size={14} aria-hidden="true" />
            <span>{cat.label}</span>
          </button>
        );
      })}
    </div>
  );
}
