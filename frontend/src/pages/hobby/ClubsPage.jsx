import { useMemo, useState } from 'react';
import { Plus, Search, Users, X } from 'lucide-react';
import EmptyState from '../../components/account/EmptyState';
import CategoryChips from '../../components/hobby/CategoryChips';
import ClubCard from '../../components/hobby/ClubCard';
import {
  HobbyErrorState,
  HobbySkeletonGrid,
} from '../../components/hobby/HobbySkeleton';
import { useArea } from '../../context/AreaContext';
import { useAuth } from '../../context/AuthContext';
import { useHobby } from '../../context/HobbyContext';
import { useRouter } from '../../context/RouterContext';
import { HOBBY_CATEGORIES } from '../../data/hobbyData';
import HobbyHubLayout from './HobbyHubLayout';
import styles from './ClubsPage.module.css';

export default function ClubsPage() {
  const { isAuthenticated } = useAuth();
  const { notify } = useArea();
  const {
    clubs,
    joinedClubIds,
    loading,
    error,
    refreshHobbyHub,
    toggleClubMembership,
    createClubRequest,
  } = useHobby();
  const { pathname, search, navigate } = useRouter();

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [createOpen, setCreateOpen] = useState(false);

  const [name, setName] = useState('');
  const [newCategory, setNewCategory] = useState(HOBBY_CATEGORIES[0].id);
  const [schedule, setSchedule] = useState('');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const filteredClubs = useMemo(() => {
    return clubs.filter((c) => {
      if (category !== 'All' && c.category !== category) return false;
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        return (
          c.name.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q) ||
          c.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [clubs, category, query]);

  const redirectToSignIn = () => {
    notify('Please sign in to join or start a club', 'info');
    navigate(
      `/auth?mode=signin&redirect=${encodeURIComponent(`${pathname}${search || ''}`)}`
    );
  };

  const handleToggleJoin = async (club) => {
    if (!isAuthenticated) {
      redirectToSignIn();
      return;
    }
    const joined = await toggleClubMembership(club.id);
    notify(joined ? `Joined ${club.name}` : `Left ${club.name}`);
  };

  const handleOpenCreate = () => {
    if (!isAuthenticated) {
      redirectToSignIn();
      return;
    }
    setCreateOpen(true);
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !schedule.trim() || !description.trim()) {
      setFormError('Please fill in club name, meeting schedule, and description.');
      return;
    }
    setFormError('');
    setSubmitting(true);
    try {
      const created = await createClubRequest({
        name,
        category: newCategory,
        schedule,
        description,
      });
      notify(`"${created.name}" submitted and added to your clubs!`);
      setName('');
      setSchedule('');
      setDescription('');
      setCreateOpen(false);
    } catch (err) {
      setFormError(err.message || 'Could not submit club request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <HobbyHubLayout>
      <div className={styles.stack}>
        <header className={styles.headerRow}>
          <div>
            <h1 className={styles.title}>Clubs &amp; Community</h1>
            <p className={styles.subtitle}>
              Pull up a chair at recurring neighborhood circles — or propose a new club around a craft you love.
            </p>
          </div>
          <button
            type="button"
            onClick={handleOpenCreate}
            className={styles.primaryBtn}
          >
            <Plus size={16} aria-hidden="true" />
            <span>Request a New Club</span>
          </button>
        </header>

        <div className={styles.controls}>
          <div className={styles.searchWrap}>
            <Search size={16} className={styles.searchIcon} aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search clubs by name, craft, or schedule..."
              aria-label="Search clubs"
              className={styles.searchInput}
            />
          </div>
          <CategoryChips
            includeAll
            selectedCategory={category}
            onSelect={setCategory}
          />
        </div>

        {error && (
          <HobbyErrorState message={error} onRetry={() => refreshHobbyHub()} />
        )}

        {loading ? (
          <HobbySkeletonGrid count={6} />
        ) : filteredClubs.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No clubs match your filter"
            description="Try selecting All Hobbies or start a new neighborhood club for this craft."
            actionLabel="Reset filters"
            onAction={() => {
              setCategory('All');
              setQuery('');
            }}
          />
        ) : (
          <div className={styles.grid}>
            {filteredClubs.map((club) => (
              <ClubCard
                key={club.id}
                club={club}
                joined={joinedClubIds.includes(club.id)}
                onToggleJoin={handleToggleJoin}
              />
            ))}
          </div>
        )}

        {createOpen && (
          <div
            className={styles.backdrop}
            role="dialog"
            aria-modal="true"
            aria-label="Request a new club"
            onClick={(e) => {
              if (e.target === e.currentTarget) setCreateOpen(false);
            }}
          >
            <div className={styles.modal}>
              <div className={styles.modalHeader}>
                <div>
                  <p className={styles.eyebrow}>Community Proposal</p>
                  <h2 className={styles.modalTitle}>Start a Neighborhood Club</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  aria-label="Close form"
                  className={styles.closeBtn}
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleCreateSubmit} className={styles.form}>
                <label className={styles.field}>
                  <span>Club Name *</span>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Sunday Botanical Embroidery Circle"
                    required
                  />
                </label>

                <label className={styles.field}>
                  <span>Category *</span>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                  >
                    {HOBBY_CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className={styles.field}>
                  <span>Preferred Schedule *</span>
                  <input
                    type="text"
                    value={schedule}
                    onChange={(e) => setSchedule(e.target.value)}
                    placeholder="e.g., Bi-weekly Thursdays · 6:30 PM – 8:00 PM"
                    required
                  />
                </label>

                <label className={styles.field}>
                  <span>What will members do together? *</span>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe the vibe, who is welcome, and what to bring..."
                    required
                  />
                </label>

                {formError && (
                  <p className={styles.errorText} role="alert">
                    {formError}
                  </p>
                )}

                <div className={styles.modalActions}>
                  <button
                    type="button"
                    onClick={() => setCreateOpen(false)}
                    className={styles.secondaryBtn}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className={styles.primaryBtn}
                  >
                    {submitting ? 'Submitting…' : 'Submit Club Request'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </HobbyHubLayout>
  );
}
