import { useEffect, useMemo, useState } from 'react';
import { CalendarDays, LayoutGrid, List } from 'lucide-react';
import EmptyState from '../../components/account/EmptyState';
import CalendarView from '../../components/hobby/CalendarView';
import {
  HobbyErrorState,
  HobbySkeletonGrid,
} from '../../components/hobby/HobbySkeleton';
import WorkshopCard from '../../components/hobby/WorkshopCard';
import WorkshopFilters from '../../components/hobby/WorkshopFilters';
import { useHobby } from '../../context/HobbyContext';
import { useRouter } from '../../context/RouterContext';
import HobbyHubLayout from './HobbyHubLayout';
import styles from './WorkshopsPage.module.css';

function createDefaultFilters(initialCategory = 'All') {
  return {
    query: '',
    category: initialCategory,
    dateRange: 'all',
    skillLevel: 'All',
    price: 'All',
    ageGroup: 'All',
    format: 'All',
    sort: 'soonest',
  };
}

export default function WorkshopsPage() {
  const { searchParams } = useRouter();
  const { workshops, loading, error, refreshHobbyHub } = useHobby();

  const initialCat = searchParams.get('category') || 'All';
  const [viewMode, setViewMode] = useState('grid');
  const [filters, setFilters] = useState(() => createDefaultFilters(initialCat));

  useEffect(() => {
    const paramCat = searchParams.get('category');
    if (paramCat) {
      setFilters((prev) => ({ ...prev, category: paramCat }));
    }
  }, [searchParams]);

  const updateFilters = (patch) => {
    setFilters((prev) => ({ ...prev, ...patch }));
  };

  const resetFilters = () => {
    setFilters(createDefaultFilters('All'));
  };

  const filteredWorkshops = useMemo(() => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);

    const list = workshops.filter((w) => {
      if (filters.category !== 'All' && w.category !== filters.category) return false;
      if (filters.skillLevel !== 'All' && w.skillLevel !== filters.skillLevel) return false;
      if (filters.ageGroup !== 'All' && w.ageGroup !== filters.ageGroup) return false;
      if (filters.format !== 'All' && w.format !== filters.format) return false;
      if (filters.price === 'Free' && w.price > 0) return false;
      if (filters.price === 'Paid' && w.price === 0) return false;

      if (filters.dateRange !== 'all') {
        const eventDate = new Date(`${w.dateISO}T12:00:00`);
        const diffDays = Math.ceil((eventDate - now) / 86400000);
        if (filters.dateRange === 'week' && (diffDays < 0 || diffDays > 7)) return false;
        if (filters.dateRange === 'two-weeks' && (diffDays < 0 || diffDays > 14)) return false;
        if (filters.dateRange === 'month' && (diffDays < 0 || diffDays > 30)) return false;
      }

      if (filters.query.trim()) {
        const q = filters.query.trim().toLowerCase();
        const hit =
          w.title.toLowerCase().includes(q) ||
          w.host.toLowerCase().includes(q) ||
          w.category.toLowerCase().includes(q) ||
          w.description.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (filters.sort === 'popular') return b.popularity - a.popularity;
      if (filters.sort === 'price-low') return a.price - b.price;
      if (filters.sort === 'price-high') return b.price - a.price;
      return a.dateISO.localeCompare(b.dateISO);
    });
  }, [workshops, filters]);

  return (
    <HobbyHubLayout>
      <div className={styles.stack}>
        <header className={styles.headerRow}>
          <div>
            <h1 className={styles.title}>Workshops &amp; Events</h1>
            <p className={styles.subtitle}>
              Filter by craft, schedule, skill level, or format — and save your seat at the table.
            </p>
          </div>

          <div className={styles.viewToggle} role="tablist" aria-label="View layout">
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'grid'}
              onClick={() => setViewMode('grid')}
              className={`${styles.viewBtn} ${viewMode === 'grid' ? styles.viewBtnActive : ''}`}
            >
              <LayoutGrid size={15} aria-hidden="true" />
              <span>Grid</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'list'}
              onClick={() => setViewMode('list')}
              className={`${styles.viewBtn} ${viewMode === 'list' ? styles.viewBtnActive : ''}`}
            >
              <List size={15} aria-hidden="true" />
              <span>List</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'calendar'}
              onClick={() => setViewMode('calendar')}
              className={`${styles.viewBtn} ${viewMode === 'calendar' ? styles.viewBtnActive : ''}`}
            >
              <CalendarDays size={15} aria-hidden="true" />
              <span>Calendar</span>
            </button>
          </div>
        </header>

        <WorkshopFilters
          filters={filters}
          onChange={updateFilters}
          onReset={resetFilters}
          resultCount={filteredWorkshops.length}
        />

        {error && (
          <HobbyErrorState message={error} onRetry={() => refreshHobbyHub()} />
        )}

        {loading ? (
          <HobbySkeletonGrid count={6} />
        ) : filteredWorkshops.length === 0 ? (
          <EmptyState
            icon={CalendarDays}
            title="No workshops match those filters"
            description="Try widening your date range, clearing a skill level filter, or exploring all categories."
            actionLabel="Reset all filters"
            onAction={resetFilters}
          />
        ) : viewMode === 'calendar' ? (
          <CalendarView workshops={filteredWorkshops} />
        ) : (
          <div className={viewMode === 'list' ? styles.listStack : styles.grid}>
            {filteredWorkshops.map((ws) => (
              <WorkshopCard key={ws.id} workshop={ws} layout={viewMode} />
            ))}
          </div>
        )}
      </div>
    </HobbyHubLayout>
  );
}
