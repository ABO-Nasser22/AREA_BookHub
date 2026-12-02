import { useEffect, useState } from 'react';
import {
  ArrowUpDown,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { HOBBY_CATEGORIES } from '../../data/hobbyData';
import styles from './WorkshopFilters.module.css';

const SKILL_LEVELS = ['All', 'Beginner', 'Intermediate', 'All levels'];
const PRICE_OPTIONS = ['All', 'Free', 'Paid'];
const AGE_GROUPS = ['All', 'Adults', 'Teens & Adults', 'Kids (6–12)', 'All ages'];
const FORMATS = ['All', 'In-person', 'Online'];
const DATE_RANGES = [
  { id: 'all', label: 'Any date' },
  { id: 'week', label: 'This week (7 days)' },
  { id: 'two-weeks', label: 'Next 14 days' },
  { id: 'month', label: 'This month (30 days)' },
];

export default function WorkshopFilters({
  filters,
  onChange,
  onReset,
  resultCount,
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    if (!drawerOpen) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKey = (e) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', handleKey);
    };
  }, [drawerOpen]);

  const activeFilterCount = [
    filters.category !== 'All',
    filters.dateRange !== 'all',
    filters.skillLevel !== 'All',
    filters.price !== 'All',
    filters.ageGroup !== 'All',
    filters.format !== 'All',
  ].filter(Boolean).length;

  const filterControls = (
    <div className={styles.filterFields}>
      <label className={styles.field}>
        <span>Category</span>
        <select
          value={filters.category}
          onChange={(e) => onChange({ category: e.target.value })}
        >
          <option value="All">All categories</option>
          {HOBBY_CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
      </label>

      <label className={styles.field}>
        <span>Date range</span>
        <select
          value={filters.dateRange}
          onChange={(e) => onChange({ dateRange: e.target.value })}
        >
          {DATE_RANGES.map((d) => (
            <option key={d.id} value={d.id}>
              {d.label}
            </option>
          ))}
        </select>
      </label>

      <label className={styles.field}>
        <span>Skill level</span>
        <select
          value={filters.skillLevel}
          onChange={(e) => onChange({ skillLevel: e.target.value })}
        >
          {SKILL_LEVELS.map((s) => (
            <option key={s} value={s}>
              {s === 'All' ? 'All skill levels' : s}
            </option>
          ))}
        </select>
      </label>

      <label className={styles.field}>
        <span>Price</span>
        <select
          value={filters.price}
          onChange={(e) => onChange({ price: e.target.value })}
        >
          {PRICE_OPTIONS.map((p) => (
            <option key={p} value={p}>
              {p === 'All' ? 'Free & Paid' : p}
            </option>
          ))}
        </select>
      </label>

      <label className={styles.field}>
        <span>Age group</span>
        <select
          value={filters.ageGroup}
          onChange={(e) => onChange({ ageGroup: e.target.value })}
        >
          {AGE_GROUPS.map((a) => (
            <option key={a} value={a}>
              {a === 'All' ? 'All ages' : a}
            </option>
          ))}
        </select>
      </label>

      <label className={styles.field}>
        <span>Format</span>
        <select
          value={filters.format}
          onChange={(e) => onChange({ format: e.target.value })}
        >
          {FORMATS.map((f) => (
            <option key={f} value={f}>
              {f === 'All' ? 'In-person & Online' : f}
            </option>
          ))}
        </select>
      </label>
    </div>
  );

  return (
    <div className={styles.wrapper}>
      <div className={styles.topRow}>
        <div className={styles.searchWrap}>
          <Search size={16} className={styles.searchIcon} aria-hidden="true" />
          <input
            type="search"
            value={filters.query}
            onChange={(e) => onChange({ query: e.target.value })}
            placeholder="Search workshops, hosts, or techniques..."
            aria-label="Search workshops"
            className={styles.searchInput}
          />
        </div>

        <div className={styles.rightControls}>
          <label className={styles.sortWrap}>
            <ArrowUpDown size={14} aria-hidden="true" />
            <span className="sr-only">Sort workshops</span>
            <select
              value={filters.sort}
              onChange={(e) => onChange({ sort: e.target.value })}
              aria-label="Sort workshops"
              className={styles.sortSelect}
            >
              <option value="soonest">Sort: Soonest</option>
              <option value="popular">Sort: Most Popular</option>
              <option value="price-low">Sort: Price (Low to High)</option>
              <option value="price-high">Sort: Price (High to Low)</option>
            </select>
          </label>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className={styles.mobileFilterBtn}
          >
            <SlidersHorizontal size={15} aria-hidden="true" />
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span className={styles.countPill}>{activeFilterCount}</span>
            )}
          </button>
        </div>
      </div>

      {/* Desktop filter bar */}
      <div className={styles.desktopFilters}>
        {filterControls}
        {activeFilterCount > 0 && (
          <button type="button" onClick={onReset} className={styles.resetBtn}>
            <RotateCcw size={13} aria-hidden="true" />
            <span>Clear filters ({activeFilterCount})</span>
          </button>
        )}
      </div>

      {/* Mobile bottom sheet drawer */}
      {drawerOpen && (
        <div
          className={styles.sheetBackdrop}
          role="dialog"
          aria-modal="true"
          aria-label="Filter workshops"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDrawerOpen(false);
          }}
        >
          <div className={styles.sheet}>
            <div className={styles.sheetHeader}>
              <div>
                <h2 className={styles.sheetTitle}>Filter Workshops</h2>
                <p className={styles.sheetSub}>{resultCount} matching workshops</p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close filters"
                className={styles.closeBtn}
              >
                <X size={18} />
              </button>
            </div>

            <div className={styles.sheetBody}>{filterControls}</div>

            <div className={styles.sheetFooter}>
              <button
                type="button"
                onClick={() => {
                  onReset();
                }}
                className={styles.secondaryBtn}
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className={styles.primaryBtn}
              >
                Show {resultCount} Results
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
