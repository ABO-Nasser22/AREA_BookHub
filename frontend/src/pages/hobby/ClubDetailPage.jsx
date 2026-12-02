import { useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  MapPin,
  MessageSquare,
  Send,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import EmptyState from '../../components/account/EmptyState';
import StatusBadge from '../../components/account/StatusBadge';
import { HobbySkeletonGrid } from '../../components/hobby/HobbySkeleton';
import MeetupList from '../../components/hobby/MeetupList';
import { useArea } from '../../context/AreaContext';
import { useAuth } from '../../context/AuthContext';
import { useHobby } from '../../context/HobbyContext';
import { Link, useRouter } from '../../context/RouterContext';
import { BOOKS } from '../../data/catalog';
import HobbyHubLayout from './HobbyHubLayout';
import styles from './ClubDetailPage.module.css';

export default function ClubDetailPage({ clubId }) {
  const { isAuthenticated } = useAuth();
  const { notify } = useArea();
  const {
    clubs,
    joinedClubIds,
    loading,
    toggleClubMembership,
    postClubMessage,
  } = useHobby();
  const { pathname, navigate } = useRouter();

  const [note, setNote] = useState('');
  const [posting, setPosting] = useState(false);

  const club = clubs.find((c) => c.id === clubId);

  if (loading) {
    return (
      <HobbyHubLayout>
        <HobbySkeletonGrid count={3} />
      </HobbyHubLayout>
    );
  }

  if (!club) {
    return (
      <HobbyHubLayout>
        <EmptyState
          icon={Users}
          title="Club not found"
          description="Browse all active neighborhood hobby circles at AREA."
          actionLabel="Back to Clubs"
          actionTo="/hobby-hub/clubs"
        />
      </HobbyHubLayout>
    );
  }

  const joined = joinedClubIds.includes(club.id);
  const sharedBooks = BOOKS.filter((b) => (club.sharedBookIds || []).includes(b.id));

  const redirectToSignIn = () => {
    notify('Please sign in to participate in this club', 'info');
    navigate(`/auth?mode=signin&redirect=${encodeURIComponent(pathname)}`);
  };

  const handleToggleJoin = async () => {
    if (!isAuthenticated) {
      redirectToSignIn();
      return;
    }
    const nowJoined = await toggleClubMembership(club.id);
    notify(nowJoined ? `Joined ${club.name}` : `Left ${club.name}`);
  };

  const handlePost = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      redirectToSignIn();
      return;
    }
    if (!note.trim()) return;
    setPosting(true);
    try {
      await postClubMessage(club.id, note);
      setNote('');
      notify('Note posted to club board');
    } finally {
      setPosting(false);
    }
  };

  return (
    <HobbyHubLayout>
      <div className={styles.stack}>
        <Link to="/hobby-hub/clubs" className={styles.backLink}>
          <ArrowLeft size={15} aria-hidden="true" />
          <span>Back to all clubs</span>
        </Link>

        <section className={styles.banner} style={{ background: club.coverGradient }}>
          <div className={styles.bannerTop}>
            <span className={styles.categoryPill}>{club.category}</span>
            {club.isPendingApproval && (
              <StatusBadge status="Pending review" tone="pending" />
            )}
          </div>
          <div className={styles.bannerMain}>
            <div>
              <h1 className={styles.title}>{club.name}</h1>
              <p className={styles.meta}>
                <span>
                  <Calendar size={14} aria-hidden="true" /> {club.schedule}
                </span>
                <span>
                  <MapPin size={14} aria-hidden="true" /> {club.location}
                </span>
                <span>
                  <Users size={14} aria-hidden="true" /> {club.memberCount + (joined ? 1 : 0)} members
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={handleToggleJoin}
              className={joined ? styles.leaveBtn : styles.joinBtn}
            >
              {joined ? (
                <>
                  <UserCheck size={16} aria-hidden="true" />
                  <span>Joined · Leave Club</span>
                </>
              ) : (
                <>
                  <UserPlus size={16} aria-hidden="true" />
                  <span>Join Club</span>
                </>
              )}
            </button>
          </div>
        </section>

        <div className={styles.twoCol}>
          <div className={styles.mainCol}>
            <section className={styles.card}>
              <h2 className={styles.cardTitle}>About the Circle</h2>
              <p className={styles.prose}>{club.description}</p>
            </section>

            <section className={styles.card}>
              <h2 className={styles.cardTitle}>Upcoming Meetups</h2>
              <MeetupList meetups={club.meetups} />
            </section>

            <section className={styles.card}>
              <h2 className={styles.cardTitle}>
                <MessageSquare size={18} aria-hidden="true" />
                <span>Announcements &amp; Discussion</span>
              </h2>

              <form onSubmit={handlePost} className={styles.noteForm}>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder={
                    isAuthenticated
                      ? 'Share a pattern tip or ask what to bring...'
                      : 'Sign in to post a note to the club board'
                  }
                  aria-label="Post a club note"
                />
                <button type="submit" disabled={posting} className={styles.postBtn}>
                  <Send size={14} aria-hidden="true" />
                  <span>Post</span>
                </button>
              </form>

              <div className={styles.feed}>
                {(club.announcements || []).map((a) => (
                  <article key={a.id} className={styles.feedItem}>
                    <div className={styles.feedTop}>
                      <strong>{a.author}</strong>
                      <span className={styles.feedRole}>{a.role}</span>
                      <span className={styles.feedDate}>{a.dateLabel}</span>
                    </div>
                    <p className={styles.feedMsg}>{a.message}</p>
                  </article>
                ))}
              </div>
            </section>
          </div>

          <aside className={styles.sideCol}>
            <section className={styles.card}>
              <h2 className={styles.cardTitle}>Members Preview</h2>
              <div className={styles.membersList}>
                {club.membersPreview.map((m) => (
                  <span key={m} className={styles.memberChip}>
                    <span className={styles.memberAvatar} aria-hidden="true">
                      {m.slice(0, 1)}
                    </span>
                    <span>{m}</span>
                  </span>
                ))}
                {joined && (
                  <span className={styles.memberChip}>
                    <span className={styles.memberAvatar} aria-hidden="true">
                      Y
                    </span>
                    <span>You</span>
                  </span>
                )}
              </div>
            </section>

            <section className={styles.card}>
              <h2 className={styles.cardTitle}>
                <BookOpen size={18} aria-hidden="true" />
                <span>Shared Reading &amp; Projects</span>
              </h2>

              {sharedBooks.length > 0 && (
                <div className={styles.sharedStack}>
                  {sharedBooks.map((book) => (
                    <Link key={book.id} to="/books" className={styles.sharedBook}>
                      <span
                        className={styles.bookSwatch}
                        style={{ backgroundColor: book.coverTone }}
                        aria-hidden="true"
                      />
                      <div>
                        <strong>{book.title}</strong>
                        <span>{book.author}</span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}

              {(club.sharedProjects || []).length > 0 && (
                <ul className={styles.projectList}>
                  {club.sharedProjects.map((proj) => (
                    <li key={proj}>{proj}</li>
                  ))}
                </ul>
              )}
            </section>
          </aside>
        </div>
      </div>
    </HobbyHubLayout>
  );
}
