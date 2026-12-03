import { useEffect, useState } from 'react';
import AdminHeader from './AdminHeader';
import AdminSidebar from './AdminSidebar';
import styles from './AdminTheme.module.css';

/**
 * Unified AdminLayout shell shared by System Admin, Library Admin, and Hub Admin.
 */
export default function AdminLayout({
  roleBadge,
  roleTitle,
  scopeLabel,
  pageTitle,
  breadcrumb,
  navItems,
  activeSection,
  onSelectSection,
  searchValue,
  onSearchChange,
  searchPlaceholder,
  notifications,
  onMarkAllRead,
  onSelectProfile,
  onSelectSettings,
  children,
}) {
  const [collapsed, setCollapsed] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 && window.innerWidth < 1024 : false
  );
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 768 && window.innerWidth < 1024) {
        setCollapsed(true);
      } else if (window.innerWidth >= 1024) {
        setCollapsed(false);
      }
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return (
    <div className={styles.adminRoot}>
      <AdminSidebar
        roleTitle={roleTitle}
        scopeLabel={scopeLabel}
        navItems={navItems}
        activeSection={activeSection}
        onSelectSection={onSelectSection}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((c) => !c)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className={styles.mainCol}>
        <AdminHeader
          roleBadge={roleBadge}
          pageTitle={pageTitle}
          breadcrumb={breadcrumb}
          searchValue={searchValue}
          onSearchChange={onSearchChange}
          searchPlaceholder={searchPlaceholder}
          notifications={notifications}
          onMarkAllRead={onMarkAllRead}
          onOpenMobileMenu={() => setMobileOpen(true)}
          onSelectProfile={onSelectProfile}
          onSelectSettings={onSelectSettings}
        />
        <main className={styles.mainContent}>{children}</main>
      </div>
    </div>
  );
}
