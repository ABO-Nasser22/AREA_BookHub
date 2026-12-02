import { useMemo, useState } from 'react';
import { ImagePlus, Sparkles } from 'lucide-react';
import EmptyState from '../../components/account/EmptyState';
import CategoryChips from '../../components/hobby/CategoryChips';
import {
  HobbyErrorState,
  HobbySkeletonGrid,
} from '../../components/hobby/HobbySkeleton';
import ProjectUploadForm from '../../components/hobby/ProjectUploadForm';
import ShowcaseGrid from '../../components/hobby/ShowcaseGrid';
import { useArea } from '../../context/AreaContext';
import { useAuth } from '../../context/AuthContext';
import { useHobby } from '../../context/HobbyContext';
import { useRouter } from '../../context/RouterContext';
import HobbyHubLayout from './HobbyHubLayout';
import styles from './ShowcasePage.module.css';

export default function ShowcasePage() {
  const { isAuthenticated } = useAuth();
  const { notify } = useArea();
  const {
    showcaseProjects,
    likedProjectIds,
    loading,
    error,
    refreshHobbyHub,
    toggleProjectLike,
    submitShowcaseProject,
  } = useHobby();
  const { pathname, navigate } = useRouter();

  const [category, setCategory] = useState('All');
  const [uploadOpen, setUploadOpen] = useState(false);

  const filtered = useMemo(() => {
    if (category === 'All') return showcaseProjects;
    return showcaseProjects.filter((p) => p.hobbyTag === category);
  }, [showcaseProjects, category]);

  const redirectToSignIn = () => {
    notify('Please sign in to share or like projects', 'info');
    navigate(`/auth?mode=signin&redirect=${encodeURIComponent(pathname)}`);
  };

  const handleOpenUpload = () => {
    if (!isAuthenticated) {
      redirectToSignIn();
      return;
    }
    setUploadOpen(true);
  };

  const handleToggleLike = async (item) => {
    if (!isAuthenticated) {
      redirectToSignIn();
      return;
    }
    await toggleProjectLike(item.id);
  };

  const handleUploadSubmit = async (payload) => {
    const created = await submitShowcaseProject(payload);
    notify(`"${created.title}" submitted — Pending review`);
  };

  return (
    <HobbyHubLayout>
      <div className={styles.stack}>
        <header className={styles.headerRow}>
          <div>
            <h1 className={styles.title}>Member Showcase</h1>
            <p className={styles.subtitle}>
              A warm neighborhood gallery of watercolors, visible mends, zines,
              and handmade work from AREA tables.
            </p>
          </div>
          <button
            type="button"
            onClick={handleOpenUpload}
            className={styles.primaryBtn}
          >
            <ImagePlus size={16} aria-hidden="true" />
            <span>Submit a Project</span>
          </button>
        </header>

        <CategoryChips
          includeAll
          selectedCategory={category}
          onSelect={setCategory}
        />

        {error && (
          <HobbyErrorState message={error} onRetry={() => refreshHobbyHub()} />
        )}

        {loading ? (
          <HobbySkeletonGrid count={6} />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Sparkles}
            title="No showcase pieces in this category yet"
            description="Be the first neighbor to share a project from this craft!"
            actionLabel="Submit a Project"
            onAction={handleOpenUpload}
          />
        ) : (
          <ShowcaseGrid
            projects={filtered}
            likedIds={likedProjectIds}
            onToggleLike={handleToggleLike}
          />
        )}

        <ProjectUploadForm
          open={uploadOpen}
          onClose={() => setUploadOpen(false)}
          onSubmit={handleUploadSubmit}
        />
      </div>
    </HobbyHubLayout>
  );
}
