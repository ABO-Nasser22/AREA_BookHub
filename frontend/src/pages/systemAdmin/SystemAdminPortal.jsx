import { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  BadgeCheck,
  BarChart3,
  Bell,
  BookOpen,
  Building2,
  CalendarClock,
  LayoutDashboard,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  Tags,
  UserCheck,
  UserCog,
  Users,
} from 'lucide-react';
import AdminLayout from '../../components/admin/AdminLayout';
import { Skeleton } from '../../components/admin/AdminPrimitives';
import { useArea } from '../../context/AreaContext';
import { useAuth } from '../../context/AuthContext';
import { useRouter } from '../../context/RouterContext';
import { accountService } from '../../services/accountService';
import { systemAdminService } from '../../services/systemAdminService';
import {
  CategoriesSection,
  DashboardOverviewSection,
  DirectorySection,
  OrgsOversightSection,
  RolesPermissionsSection,
  UsersManagementSection,
  VerificationCenterSection,
} from './SystemAdminSections';
import {
  ComplaintsSection,
  ListingsSection,
  NotificationsProfileSection,
  OrdersSection,
  PoliciesConfigSection,
  ReportsActivitySection,
  ReservationsSection,
} from './SystemAdminMoreSections';

function sectionFromPathname(pathname) {
  if (!pathname || pathname === '/admin' || pathname === '/admin/') return 'dashboard';
  const sub = pathname.replace(/^\/admin\//, '').split('/')[0];
  return sub || 'dashboard';
}

export default function SystemAdminPortal() {
  const { user, updateProfile } = useAuth();
  const { notify } = useArea();
  const { pathname, navigate } = useRouter();
  const [activeSection, setActiveSection] = useState(() => sectionFromPathname(pathname));
  const [search, setSearch] = useState('');
  const [data, setData] = useState(null);

  useEffect(() => {
    setActiveSection(sectionFromPathname(pathname));
  }, [pathname]);

  const handleSelectSection = useCallback(
    (sectionId) => {
      setActiveSection(sectionId);
      const target = sectionId === 'dashboard' ? '/admin' : `/admin/${sectionId}`;
      if (pathname !== target) {
        navigate(target, { scrollToTop: false });
      }
    },
    [pathname, navigate]
  );

  const loadAll = useCallback(async () => {
    if (!user?.email) return;
    try {
      const overview = await systemAdminService.loadOverview(user.email);
      setData(overview);
    } catch (err) {
      notify(err.message || 'Could not load System Administrator data.', 'error');
    }
  }, [user?.email, notify]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  if (!data) {
    return (
      <div style={{ padding: '2rem', maxWidth: '80rem', margin: '0 auto' }}>
        <Skeleton count={4} />
      </div>
    );
  }

  const pendingVerificationsCount = data.oversight.verifications.filter(
    (v) => v.status === 'Pending'
  ).length;
  const openComplaintsCount = data.oversight.complaints.filter(
    (c) => c.status === 'Open' || c.status === 'In review'
  ).length;

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'users', label: 'User Management', icon: Users },
    { id: 'roles', label: 'Roles & Permissions', icon: ShieldCheck },
    { id: 'admins', label: 'Administrators', icon: UserCog },
    { id: 'clients', label: 'Clients', icon: UserCheck },
    {
      id: 'verifications',
      label: 'Verification Center',
      icon: BadgeCheck,
      badge: pendingVerificationsCount,
    },
    { id: 'orgs', label: 'Libraries & Hubs', icon: Building2 },
    { id: 'categories', label: 'Global Categories', icon: Tags },
    { id: 'listings', label: 'Books & Listings', icon: BookOpen },
    { id: 'orders', label: 'Orders & Sales', icon: ShoppingBag },
    { id: 'reservations', label: 'Borrowing & Bookings', icon: CalendarClock },
    {
      id: 'complaints',
      label: 'Complaints',
      icon: AlertTriangle,
      badge: openComplaintsCount,
    },
    { id: 'reports', label: 'Reports & Activity', icon: BarChart3 },
    { id: 'policies', label: 'Policies & Config', icon: SlidersHorizontal },
    { id: 'notifications', label: 'Notifications & Profile', icon: Bell },
  ];

  const handleCreateUser = async (form) => {
    try {
      await accountService.adminProvisionAccount(user.email, {
        name: form.name,
        email: form.email,
        phone: form.phone,
        userType: form.userType,
        assignedLibraryId: form.assignedLibraryId,
        assignedHubIds: form.assignedHubId ? [form.assignedHubId] : [],
      });
      systemAdminService.logActivity(
        user.email,
        user.name,
        'Provisioned account',
        `${form.name} (${form.userType})`
      );
      notify(`Added ${form.name}`);
      loadAll();
      return true;
    } catch (err) {
      notify(err.message || 'Could not create user.', 'error');
      return false;
    }
  };

  const handleUpdateAssignment = async (targetEmail, updates) => {
    try {
      await accountService.adminUpdateUser(user.email, targetEmail, updates);
      systemAdminService.logActivity(
        user.email,
        user.name,
        'Updated venue assignment',
        targetEmail
      );
      notify(`Updated assignment for ${targetEmail}`);
      await loadAll();
      return true;
    } catch (err) {
      notify(err.message || 'Could not update assignment.', 'error');
      return false;
    }
  };

  const handleToggleUserStatus = async (target) => {
    const nextStatus =
      target.readerCard?.status === 'Suspended' ? 'Active' : 'Suspended';
    try {
      await accountService.adminUpdateUser(user.email, target.email, {
        status: nextStatus,
      });
      systemAdminService.logActivity(
        user.email,
        user.name,
        `${nextStatus === 'Active' ? 'Activated' : 'Suspended'} account`,
        target.name
      );
      notify(`${target.name} is now ${nextStatus}.`);
      await loadAll();
      return true;
    } catch (err) {
      notify(err.message || 'Could not update status.', 'error');
      return false;
    }
  };

  const handleDeleteUser = async (target) => {
    if (!window.confirm(`Remove user "${target.name}" (${target.email})?`)) return;
    try {
      await accountService.adminDeleteUser(user.email, target.email);
      systemAdminService.logActivity(
        user.email,
        user.name,
        'Removed account',
        target.name
      );
      notify(`Removed ${target.name}`);
      loadAll();
    } catch (err) {
      notify(err.message || 'Could not remove user.', 'error');
    }
  };

  const handleReassignRole = async (targetEmail, nextRole) => {
    try {
      await accountService.adminUpdateUser(user.email, targetEmail, {
        userType: nextRole,
      });
      systemAdminService.logActivity(
        user.email,
        user.name,
        `Reassigned role to ${nextRole}`,
        targetEmail
      );
      notify(`Updated role for ${targetEmail}`);
      loadAll();
    } catch (err) {
      notify(err.message || 'Could not update role.', 'error');
    }
  };

  const handleVerificationDecision = (id, status, reason) => {
    if (status === 'Rejected' && !String(reason || '').trim()) {
      notify('Please add a short rejection reason.', 'error');
      return;
    }
    const nextOversight = systemAdminService.updateVerification(
      user.email,
      user.name,
      id,
      status,
      reason
    );
    setData((prev) => ({ ...prev, oversight: nextOversight }));
    notify(`Verification marked ${status}.`);
  };

  const handleToggleOrg = (orgId) => {
    const nextOversight = systemAdminService.toggleOrgStatus(
      user.email,
      user.name,
      orgId
    );
    setData((prev) => ({ ...prev, oversight: nextOversight }));
    notify('Venue status updated.');
  };

  const handleAddCategory = (name, kind) => {
    const nextOversight = systemAdminService.addCategory(
      user.email,
      user.name,
      name,
      kind
    );
    setData((prev) => ({ ...prev, oversight: nextOversight }));
    notify(`Added "${name}".`);
  };

  const handleToggleCategory = (catId) => {
    const nextOversight = systemAdminService.toggleCategory(
      user.email,
      user.name,
      catId
    );
    setData((prev) => ({ ...prev, oversight: nextOversight }));
    notify('Category status updated.');
  };

  const handleUpdateBookingStatus = async (bk, status) => {
    try {
      await accountService.adminUpdateBookingStatus(
        user.email,
        bk.ownerEmail,
        bk.id,
        status
      );
      systemAdminService.logActivity(
        user.email,
        user.name,
        `Marked booking ${status}`,
        bk.locationName
      );
      notify(`Booking marked ${status}.`);
      loadAll();
    } catch (err) {
      notify(err.message || 'Could not update booking.', 'error');
    }
  };

  const handleUpdateComplaint = (id, status, note) => {
    const nextOversight = systemAdminService.updateComplaint(
      user.email,
      user.name,
      id,
      status,
      note
    );
    setData((prev) => ({ ...prev, oversight: nextOversight }));
    notify(note);
  };

  const handleSavePolicies = async (policies) => {
    const nextOversight = await systemAdminService.savePolicies(
      user.email,
      user.name,
      policies
    );
    setData((prev) => ({ ...prev, oversight: nextOversight }));
    notify('Platform policies saved.');
  };

  const handleMarkAllRead = () => {
    const nextOversight = systemAdminService.markAllNotificationsRead(user.email);
    setData((prev) => ({ ...prev, oversight: nextOversight }));
    notify('All notifications marked as read.');
  };

  const handleSaveProfile = async (updates) => {
    try {
      await updateProfile(updates);
      notify('Administrator profile updated.');
    } catch (err) {
      notify(err.message || 'Could not save profile.', 'error');
    }
  };

  const activeNav = navItems.find((n) => n.id === activeSection) || navItems[0];

  return (
    <AdminLayout
      roleBadge="System Admin"
      roleTitle="System Administrator"
      scopeLabel="Platform Oversight"
      pageTitle={activeNav?.label || 'Dashboard'}
      breadcrumb={`System Admin / ${activeNav?.label || 'Dashboard'}`}
      navItems={navItems}
      activeSection={activeSection}
      onSelectSection={handleSelectSection}
      searchValue={search}
      onSearchChange={setSearch}
      searchPlaceholder="Search users, libraries, hubs..."
      notifications={data.oversight.notifications}
      onMarkAllRead={handleMarkAllRead}
      onSelectProfile={() => handleSelectSection('notifications')}
      onSelectSettings={() => handleSelectSection('policies')}
    >
      {activeSection === 'dashboard' && (
        <DashboardOverviewSection data={data} onNavigate={handleSelectSection} />
      )}
      {activeSection === 'users' && (
        <UsersManagementSection
          users={data.users}
          orgs={data.oversight.orgs}
          search={search}
          onCreateUser={handleCreateUser}
          onUpdateAssignment={handleUpdateAssignment}
          onToggleStatus={handleToggleUserStatus}
          onDeleteUser={handleDeleteUser}
        />
      )}
      {activeSection === 'roles' && (
        <RolesPermissionsSection
          users={data.users}
          onReassignRole={handleReassignRole}
        />
      )}
      {activeSection === 'admins' && (
        <DirectorySection
          mode="admins"
          users={data.users}
          orgs={data.oversight.orgs}
          onToggleStatus={handleToggleUserStatus}
          onUpdateAssignment={handleUpdateAssignment}
        />
      )}
      {activeSection === 'clients' && (
        <DirectorySection
          mode="clients"
          users={data.users}
          orgs={data.oversight.orgs}
          onToggleStatus={handleToggleUserStatus}
        />
      )}
      {activeSection === 'verifications' && (
        <VerificationCenterSection
          verifications={data.oversight.verifications}
          onDecision={handleVerificationDecision}
        />
      )}
      {activeSection === 'orgs' && (
        <OrgsOversightSection
          orgs={data.oversight.orgs}
          onToggleOrg={handleToggleOrg}
        />
      )}
      {activeSection === 'categories' && (
        <CategoriesSection
          actorEmail={user?.email}
          onNotify={notify}
          onSyncCategories={(updated) =>
            setData((prev) => ({
              ...prev,
              oversight: { ...prev.oversight, categories: updated },
            }))
          }
        />
      )}
      {activeSection === 'listings' && (
        <ListingsSection
          books={data.books}
          sellListings={data.sellListings}
          search={search}
        />
      )}
      {activeSection === 'orders' && <OrdersSection orders={data.orders} />}
      {activeSection === 'reservations' && (
        <ReservationsSection
          bookings={data.bookings}
          onUpdateBookingStatus={handleUpdateBookingStatus}
        />
      )}
      {activeSection === 'complaints' && (
        <ComplaintsSection
          complaints={data.oversight.complaints}
          onUpdateComplaint={handleUpdateComplaint}
        />
      )}
      {activeSection === 'reports' && (
        <ReportsActivitySection activityLogs={data.oversight.activityLogs} />
      )}
      {activeSection === 'policies' && (
        <PoliciesConfigSection
          actorEmail={user?.email}
          policies={data.oversight.policies}
          onSavePolicies={handleSavePolicies}
          onNotify={notify}
        />
      )}
      {activeSection === 'notifications' && (
        <NotificationsProfileSection
          user={user}
          notifications={data.oversight.notifications}
          onMarkAllRead={handleMarkAllRead}
          onSaveProfile={handleSaveProfile}
        />
      )}
    </AdminLayout>
  );
}
