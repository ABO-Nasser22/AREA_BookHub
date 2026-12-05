import { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Building2,
  CalendarClock,
  Globe,
  LayoutDashboard,
  ListChecks,
  ShoppingBag,
  Tags,
} from 'lucide-react';
import AdminLayout from '../../components/admin/AdminLayout';
import { EmptyState, Skeleton } from '../../components/admin/AdminPrimitives';
import styles from '../../components/admin/AdminTheme.module.css';
import { normalizeRole, ROLES } from '../../config/roles';
import { useArea } from '../../context/AreaContext';
import { useAuth } from '../../context/AuthContext';
import { useRouter } from '../../context/RouterContext';
import { libraryAdminService } from '../../services/libraryAdminService';
import {
  BookCatalogSection,
  BookCategoriesSection,
  DigitalAccessSection,
  LibraryOverviewSection,
  LibraryProfileSection,
  ListingsSection,
} from './LibraryAdminSections';
import {
  BorrowingRentalsSection,
  LibraryReportsSection,
  OrdersTransactionsSection,
} from './LibraryAdminOpsSections';

function sectionFromPath(pathname) {
  if (!pathname || pathname === '/library-admin' || pathname === '/library-admin/') {
    return 'overview';
  }
  return pathname.replace(/^\/library-admin\//, '').split('/')[0] || 'overview';
}

export default function LibraryAdminPortal() {
  const { user } = useAuth();
  const { notify } = useArea();
  const { pathname, searchParams, navigate } = useRouter();
  const venueIdParam = searchParams.get('venueId');
  const isReadOnlyOversight = normalizeRole(user) === ROLES.SYSTEM_ADMIN;

  const [section, setSection] = useState(() => sectionFromPath(pathname));
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setSection(sectionFromPath(pathname));
  }, [pathname]);

  const handleSelectSection = useCallback(
    (id) => {
      setSection(id);
      const next = id === 'overview' ? '/library-admin' : `/library-admin/${id}`;
      const suffix = venueIdParam
        ? `?venueId=${encodeURIComponent(venueIdParam)}&oversight=readonly`
        : '';
      if (pathname !== next) navigate(`${next}${suffix}`, { scrollToTop: false });
    },
    [pathname, venueIdParam, navigate]
  );

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await libraryAdminService.loadDashboard(
        venueIdParam || user?.assignedLibraryId || 'lib-oakwood'
      );
      setData(res);
    } catch (err) {
      setError(err.message || 'Unable to load Library Admin console.');
    } finally {
      setLoading(false);
    }
  }, [venueIdParam, user?.assignedLibraryId]);

  const blockIfReadOnly = () => {
    if (!isReadOnlyOversight) return false;
    notify('Read-only oversight mode: changes are disabled.', 'error');
    return true;
  };

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (loading && !data) {
    return (
      <div style={{ padding: '2rem', maxWidth: '80rem', margin: '0 auto' }}>
        <Skeleton count={4} />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div style={{ padding: '2rem', maxWidth: '40rem', margin: '0 auto' }}>
        <EmptyState
          icon={BookOpen}
          title="Could not load Library Console"
          description={error}
          actionLabel="Retry"
          onAction={loadData}
        />
      </div>
    );
  }

  const overdueCount = data.rents.filter((r) => r.Status === 'Overdue').length;
  const pendingCount = data.rents.filter((r) => r.Status === 'Pending').length;

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'profile', label: 'Library Profile', icon: Building2 },
    { id: 'catalog', label: 'Book Catalog', icon: BookOpen },
    { id: 'listings', label: 'Listings', icon: ListChecks },
    { id: 'categories', label: 'Categories', icon: Tags },
    { id: 'digital', label: 'Digital Access', icon: Globe },
    {
      id: 'borrowing',
      label: 'Borrowing & Rentals',
      icon: CalendarClock,
      badge: overdueCount + pendingCount,
    },
    { id: 'orders', label: 'Orders & Transactions', icon: ShoppingBag },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
  ];

  const activeNav = navItems.find((n) => n.id === section) || navItems[0];

  return (
    <AdminLayout
      roleBadge="Library Admin"
      roleTitle="Library Administrator"
      scopeLabel={data.library.Name}
      pageTitle={activeNav.label}
      breadcrumb={`Library Admin / ${data.library.Name} / ${activeNav.label}`}
      navItems={navItems}
      activeSection={section}
      onSelectSection={handleSelectSection}
      notifications={data.notifications}
      onMarkAllRead={() => {
        const nextNotifs = libraryAdminService.markAllNotificationsRead();
        setData((prev) => ({ ...prev, notifications: nextNotifs }));
        notify('Notifications marked read');
      }}
      onSelectProfile={() => handleSelectSection('profile')}
      onSelectSettings={() => handleSelectSection('profile')}
    >
      {section === 'overview' && (
        <LibraryOverviewSection data={data} onNavigate={handleSelectSection} />
      )}

      {section === 'profile' && (
        <LibraryProfileSection
          library={data.library}
          onSave={async (updates) => {
            if (blockIfReadOnly()) return;
            await libraryAdminService.updateLibraryProfile(data.library.Library_ID, updates);
            notify('Library profile updated');
            await loadData();
          }}
        />
      )}

      {section === 'catalog' && (
        <BookCatalogSection
          books={data.books}
          categories={data.categories}
          listings={data.listings}
          onSaveBook={async (payload, existingId) => {
            if (blockIfReadOnly()) return;
            await libraryAdminService.saveBook(payload, existingId);
            notify(existingId ? 'Book updated' : 'Book added to catalog');
            await loadData();
          }}
          onDeleteBook={async (bookId) => {
            if (blockIfReadOnly()) return;
            await libraryAdminService.deleteBook(bookId);
            notify('Book removed from catalog');
            await loadData();
          }}
        />
      )}

      {section === 'listings' && (
        <ListingsSection
          listings={data.listings}
          books={data.books}
          onUpdateListing={async (id, updates) => {
            if (blockIfReadOnly()) return;
            await libraryAdminService.updateListing(id, updates);
            notify(`Listing ${id} updated`);
            await loadData();
          }}
          onBulkAction={async (ids, action) => {
            if (blockIfReadOnly()) return;
            await libraryAdminService.bulkUpdateListings(ids, action);
            notify(`Updated ${ids.length} listing(s)`);
            await loadData();
          }}
        />
      )}

      {section === 'categories' && (
        <BookCategoriesSection
          categories={data.categories}
          books={data.books}
          onSaveCategory={async (payload, id) => {
            if (blockIfReadOnly()) return;
            await libraryAdminService.saveCategory(payload, id);
            notify(id ? 'Category updated' : 'Category created');
            await loadData();
          }}
          onDeleteCategory={async (id) => {
            if (blockIfReadOnly()) return;
            await libraryAdminService.deleteCategory(id);
            notify('Category deleted');
            await loadData();
          }}
        />
      )}

      {section === 'digital' && (
        <DigitalAccessSection
          books={data.books}
          listings={data.listings}
          onUpdateAccess={async (bookId, payload) => {
            if (blockIfReadOnly()) return;
            await libraryAdminService.updateDigitalAccess(bookId, payload);
            notify('Digital access settings saved');
            await loadData();
          }}
        />
      )}

      {section === 'borrowing' && (
        <BorrowingRentalsSection
          rents={data.rents}
          listings={data.listings}
          books={data.books}
          onUpdateRentStatus={async (rentId, nextStatus) => {
            if (blockIfReadOnly()) return;
            try {
              await libraryAdminService.updateRentStatus(rentId, nextStatus);
              notify(`Rental ${rentId} marked ${nextStatus}`);
              await loadData();
            } catch (err) {
              notify(err.message, 'error');
            }
          }}
          onCreateRent={async (payload) => {
            if (blockIfReadOnly()) return;
            await libraryAdminService.createRentRecord(payload);
            notify('Rental created');
            await loadData();
          }}
        />
      )}

      {section === 'orders' && (
        <OrdersTransactionsSection
          orders={data.orders}
          onCancelOrder={async (orderId) => {
            if (blockIfReadOnly()) return;
            await libraryAdminService.cancelOrder(orderId);
            notify(`Order ${orderId} cancelled`);
            await loadData();
          }}
        />
      )}

      {section === 'reports' && <LibraryReportsSection data={data} />}
    </AdminLayout>
  );
}
