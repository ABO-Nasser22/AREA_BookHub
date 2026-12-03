import { useEffect, useState } from 'react';
import { Bell, CheckCheck, Download } from 'lucide-react';
import { StatusBadge } from '../../components/systemAdmin/DashboardShell';
import { systemAdminService } from '../../services/systemAdminService';
import { SectionHeading } from './SystemAdminSections';
import styles from './SystemAdmin.module.css';

function exportCsv(filename, headers, rows) {
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const csv = [
    headers.map(esc).join(','),
    ...rows.map((r) => r.map(esc).join(',')),
  ].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function ListingsSection({ books, sellListings, search }) {
  const filteredBooks = books.filter((b) => {
    if (!search.trim()) return true;
    const q = search.trim().toLowerCase();
    return (
      b.title.toLowerCase().includes(q) ||
      b.author.toLowerCase().includes(q) ||
      b.category.toLowerCase().includes(q)
    );
  });

  return (
    <div className={styles.stackLg}>
      <SectionHeading
        title="Books & Listings"
        subtitle="Catalog titles and member-submitted second-hand book listings."
      />

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Title & Author</th>
              <th>Category</th>
              <th>Condition</th>
              <th>Buy / Borrow</th>
              <th>Modes</th>
            </tr>
          </thead>
          <tbody>
            {filteredBooks.map((b) => (
              <tr key={b.id}>
                <td>
                  <p style={{ fontWeight: 600 }}>{b.title}</p>
                  <p style={{ color: 'var(--adm-muted-fg)' }}>{b.author}</p>
                </td>
                <td>{b.category}</td>
                <td>
                  <StatusBadge label={b.condition || 'New'} />
                </td>
                <td>
                  ${b.buyPrice ?? '—'} · ${b.weeklyBorrowPrice ?? '—'}/wk
                </td>
                <td>{(b.modes || []).join(', ')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {sellListings.length > 0 && (
        <div className={styles.card}>
          <h3 className={styles.cardTitle}>Member Sell-a-Book Submissions ({sellListings.length})</h3>
          <div className={styles.listStack}>
            {sellListings.map((item) => (
              <div key={item.id} className={styles.listItem}>
                <div>
                  <p style={{ fontWeight: 600 }}>{item.title}</p>
                  <p style={{ color: 'var(--adm-muted-fg)' }}>
                    Seller: {item.ownerEmail} · Asking ${item.askingPrice ?? item.price ?? 0}
                  </p>
                </div>
                <StatusBadge label={item.status || 'Submitted'} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function OrdersSection({ orders }) {
  return (
    <div className={styles.stackMd}>
      <SectionHeading
        title="Orders & Sales"
        subtitle="Platform-wide book purchases and lending transactions."
      />

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Order Ref</th>
              <th>Client</th>
              <th>Book Title</th>
              <th>Format</th>
              <th>Total</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((ord) => (
              <tr key={ord.id}>
                <td>
                  <code>{ord.orderRef}</code>
                </td>
                <td>{ord.ownerEmail}</td>
                <td style={{ fontWeight: 600 }}>{ord.title}</td>
                <td>{ord.format || ord.category}</td>
                <td>${ord.total}</td>
                <td>
                  <StatusBadge label={ord.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function ReservationsSection({ bookings, onUpdateBookingStatus }) {
  return (
    <div className={styles.stackMd}>
      <SectionHeading
        title="Borrowing & Bookings"
        subtitle="Monitor reading space reservations across all neighborhood libraries."
      />

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Client</th>
              <th>Target</th>
              <th>Period</th>
              <th>Total</th>
              <th>Status</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((bk) => (
              <tr key={bk.id}>
                <td>
                  <p style={{ fontWeight: 600 }}>{bk.ownerName}</p>
                  <p style={{ color: 'var(--adm-muted-fg)' }}>{bk.ownerEmail}</p>
                </td>
                <td>
                  {bk.locationName}
                  <p style={{ color: 'var(--adm-muted-fg)' }}>{bk.spotName}</p>
                </td>
                <td>
                  {bk.dateLabel}
                  <p style={{ color: 'var(--adm-muted-fg)' }}>{bk.timeRange}</p>
                </td>
                <td>${bk.total}</td>
                <td>
                  <StatusBadge label={bk.status} />
                </td>
                <td>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.4rem' }}>
                    {bk.status !== 'Confirmed' && (
                      <button
                        type="button"
                        onClick={() => onUpdateBookingStatus(bk, 'Confirmed')}
                        className={styles.outlineBtn}
                      >
                        Confirm
                      </button>
                    )}
                    {bk.status !== 'Cancelled' && (
                      <button
                        type="button"
                        onClick={() => onUpdateBookingStatus(bk, 'Cancelled')}
                        className={styles.dangerOutlineBtn}
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function ComplaintsSection({ complaints, onUpdateComplaint }) {
  const [selectedId, setSelectedId] = useState(complaints[0]?.id || null);
  const [note, setNote] = useState('');
  const selected = complaints.find((c) => c.id === selectedId) || complaints[0] || null;

  const act = (status) => {
    if (!selected) return;
    onUpdateComplaint(selected.id, status, note.trim() || `Marked ${status}`);
    setNote('');
  };

  return (
    <div className={styles.stackMd}>
      <SectionHeading
        title="Complaints & Reported Listings"
        subtitle="Review tickets, log notes, and resolve or dismiss disputes with an audit trail."
      />

      <div
        style={{
          display: 'grid',
          gap: '1.25rem',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        }}
      >
        <div className={styles.stackMd} style={{ gap: '0.625rem' }}>
          {complaints.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setSelectedId(c.id)}
              className={styles.card}
              style={{
                textAlign: 'left',
                cursor: 'pointer',
                borderColor:
                  selected?.id === c.id ? 'var(--adm-primary)' : 'var(--adm-border)',
                background:
                  selected?.id === c.id
                    ? 'color-mix(in oklch, var(--adm-secondary) 50%, transparent)'
                    : 'var(--adm-card)',
              }}
            >
              <div className={styles.cardHead}>
                <p style={{ fontWeight: 600, fontSize: '0.82rem' }}>{c.target}</p>
                <StatusBadge label={c.status} />
              </div>
              <p style={{ marginTop: '0.25rem', fontSize: '0.75rem', color: 'var(--adm-muted-fg)' }}>
                {c.type} · Priority: {c.priority}
              </p>
            </button>
          ))}
        </div>

        {selected && (
          <div className={styles.card}>
            <div className={styles.cardHead}>
              <h3 className={styles.cardTitle}>{selected.target}</h3>
              <StatusBadge label={selected.status} />
            </div>
            <p style={{ marginTop: '0.5rem', fontSize: '0.8rem', color: 'var(--adm-muted-fg)' }}>
              Reported by {selected.reporter} · {selected.createdAt}
            </p>
            <p style={{ marginTop: '0.75rem', fontSize: '0.84rem' }}>{selected.description}</p>

            <div style={{ marginTop: '1rem' }}>
              <p style={{ fontSize: '0.75rem', fontWeight: 600 }}>Audit Trail</p>
              <ul
                style={{
                  marginTop: '0.4rem',
                  paddingLeft: '1.1rem',
                  fontSize: '0.75rem',
                  color: 'var(--adm-muted-fg)',
                }}
              >
                {(selected.auditTrail || []).map((entry, idx) => (
                  <li key={idx}>{entry}</li>
                ))}
              </ul>
            </div>

            <div
              style={{
                marginTop: '1rem',
                display: 'flex',
                flexWrap: 'wrap',
                gap: '0.5rem',
              }}
            >
              <input
                placeholder="Add resolution note..."
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className={styles.input}
                style={{ flex: '1 1 180px' }}
              />
              <button
                type="button"
                onClick={() => act('Resolved')}
                className={styles.primaryBtn}
              >
                Resolve
              </button>
              <button
                type="button"
                onClick={() => act('In review')}
                className={styles.outlineBtn}
              >
                In Review
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function ReportsActivitySection({ activityLogs }) {
  const [filter, setFilter] = useState('');
  const filtered = activityLogs.filter(
    (log) =>
      !filter.trim() ||
      log.actor.toLowerCase().includes(filter.toLowerCase()) ||
      log.action.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div className={styles.stackMd}>
      <SectionHeading
        title="Reports & System Activity"
        subtitle="Audit log of administrative and platform actions with CSV export."
        action={
          <button
            type="button"
            onClick={() =>
              exportCsv(
                'area-activity-log.csv',
                ['Actor', 'Action', 'Target', 'Timestamp'],
                filtered.map((l) => [l.actor, l.action, l.target, l.timestamp])
              )
            }
            className={styles.outlineBtn}
          >
            <Download size={14} />
            <span>Export Activity CSV</span>
          </button>
        }
      />

      <input
        type="search"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        placeholder="Filter activity by actor or action..."
        className={`${styles.input} ${styles.inputCard}`}
        style={{ maxWidth: '24rem' }}
      />

      <div className={styles.tableWrap}>
        {filtered.map((log, i) => (
          <div
            key={log.id}
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.5rem',
              padding: '0.75rem 1rem',
              fontSize: '0.75rem',
              borderBottom:
                i === filtered.length - 1 ? 'none' : '1px solid var(--adm-border)',
            }}
          >
            <div>
              <span style={{ fontWeight: 600 }}>{log.actor}</span> · {log.action}
            </div>
            <div style={{ color: 'var(--adm-muted-fg)' }}>
              {log.target} · {log.timestamp}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PoliciesConfigSection({ actorEmail, policies, onSavePolicies, onNotify }) {
  const [form, setForm] = useState(policies);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    if (!actorEmail) return;
    systemAdminService
      .getPolicies(actorEmail)
      .then((loaded) => {
        if (active && loaded) setForm(loaded);
      })
      .catch(() => {
        // Handled by parent authorization guard
      });
    return () => {
      active = false;
    };
  }, [actorEmail]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const numbersToCheck = [
      { key: 'maxBorrowDays', label: 'Max Borrow Period (days)' },
      { key: 'maxActiveBorrowings', label: 'Max Active Borrowings' },
      { key: 'lateFeePerDay', label: 'Late Fee ($/day)' },
      { key: 'cancellationWindowHours', label: 'Cancellation Window (hours)' },
      { key: 'commissionPercent', label: 'Commission (%)' },
      { key: 'flatPlatformFee', label: 'Flat Platform Fee ($)' },
    ];
    for (const item of numbersToCheck) {
      const val = Number(form[item.key]);
      if (form[item.key] === '' || !Number.isFinite(val) || val < 0) {
        onNotify?.(`${item.label} must be 0 or greater.`, 'error');
        return;
      }
    }
    const commission = Number(form.commissionPercent);
    if (commission < 0 || commission > 100) {
      onNotify?.('Commission (%) must be between 0 and 100.', 'error');
      return;
    }
    if (!String(form.overdueNoticeTemplate || '').trim()) {
      onNotify?.('Overdue Notice Template must not be empty.', 'error');
      return;
    }
    if (!String(form.bookingConfirmationTemplate || '').trim()) {
      onNotify?.('Booking Confirmation Template must not be empty.', 'error');
      return;
    }

    setSaving(true);
    try {
      await onSavePolicies(form);
    } catch (err) {
      onNotify?.(err.message || 'Could not save configuration.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={styles.stackMd}>
      <SectionHeading
        title="Policies & Configuration"
        subtitle="Configure platform-wide borrowing limits, booking windows, fees, and notification templates."
      />

      <form onSubmit={handleSubmit} className={styles.policiesCard} noValidate>
        <div className={styles.policiesGrid3}>
          <div>
            <label htmlFor="policy-max-borrow" className={styles.policyLabel}>
              Max Borrow Period (days)
            </label>
            <input
              id="policy-max-borrow"
              type="number"
              min={0}
              step="1"
              value={form.maxBorrowDays}
              onChange={(e) => setForm({ ...form, maxBorrowDays: e.target.value })}
              className={styles.policyInput}
            />
          </div>

          <div>
            <label htmlFor="policy-max-active" className={styles.policyLabel}>
              Max Active Borrowings
            </label>
            <input
              id="policy-max-active"
              type="number"
              min={0}
              step="1"
              value={form.maxActiveBorrowings}
              onChange={(e) => setForm({ ...form, maxActiveBorrowings: e.target.value })}
              className={styles.policyInput}
            />
          </div>

          <div>
            <label htmlFor="policy-late-fee" className={styles.policyLabel}>
              Late Fee ($/day)
            </label>
            <input
              id="policy-late-fee"
              type="number"
              min={0}
              step="0.5"
              value={form.lateFeePerDay}
              onChange={(e) => setForm({ ...form, lateFeePerDay: e.target.value })}
              className={styles.policyInput}
            />
          </div>
        </div>

        <div className={styles.policiesGrid3}>
          <div>
            <label htmlFor="policy-cancel-window" className={styles.policyLabel}>
              Cancellation Window (hours)
            </label>
            <input
              id="policy-cancel-window"
              type="number"
              min={0}
              step="1"
              value={form.cancellationWindowHours}
              onChange={(e) =>
                setForm({ ...form, cancellationWindowHours: e.target.value })
              }
              className={styles.policyInput}
            />
          </div>

          <div>
            <label htmlFor="policy-commission" className={styles.policyLabel}>
              Commission (%)
            </label>
            <input
              id="policy-commission"
              type="number"
              min={0}
              max={100}
              step="0.5"
              value={form.commissionPercent}
              onChange={(e) => setForm({ ...form, commissionPercent: e.target.value })}
              className={styles.policyInput}
            />
          </div>

          <div>
            <label htmlFor="policy-flat-fee" className={styles.policyLabel}>
              Flat Platform Fee ($)
            </label>
            <input
              id="policy-flat-fee"
              type="number"
              min={0}
              step="0.5"
              value={form.flatPlatformFee}
              onChange={(e) => setForm({ ...form, flatPlatformFee: e.target.value })}
              className={styles.policyInput}
            />
          </div>
        </div>

        <div className={styles.policiesGrid2}>
          <div>
            <label htmlFor="policy-overdue-tpl" className={styles.policyLabel}>
              Overdue Notice Template
            </label>
            <textarea
              id="policy-overdue-tpl"
              rows={2}
              value={form.overdueNoticeTemplate}
              onChange={(e) =>
                setForm({ ...form, overdueNoticeTemplate: e.target.value })
              }
              className={styles.policyTextarea}
            />
          </div>

          <div>
            <label htmlFor="policy-booking-tpl" className={styles.policyLabel}>
              Booking Confirmation Template
            </label>
            <textarea
              id="policy-booking-tpl"
              rows={2}
              value={form.bookingConfirmationTemplate}
              onChange={(e) =>
                setForm({ ...form, bookingConfirmationTemplate: e.target.value })
              }
              className={styles.policyTextarea}
            />
          </div>
        </div>

        <div>
          <label className={styles.policyCheckboxRow}>
            <input
              type="checkbox"
              checked={Boolean(form.maintenanceMode)}
              onChange={(e) =>
                setForm({ ...form, maintenanceMode: e.target.checked })
              }
              className={styles.policyCheckbox}
            />
            <span>Platform Maintenance Mode</span>
          </label>
        </div>

        <button type="submit" disabled={saving} className={styles.policySaveBtn}>
          {saving ? 'Saving...' : 'Save Configuration'}
        </button>
      </form>
    </div>
  );
}

export function NotificationsProfileSection({
  user,
  notifications,
  onMarkAllRead,
  onSaveProfile,
}) {
  const [name, setName] = useState(user?.name || 'Clara Bennett');
  const [email] = useState(user?.email || 'admin@yourdomain.com');
  const [phone, setPhone] = useState(user?.phone || '(555) 201-4400');

  return (
    <div className={styles.stackLg}>
      <SectionHeading
        title="Notifications & Profile"
        subtitle="Recent alerts and personal details for System Administrator."
      />

      <div className={styles.grid2}>
        <div className={styles.card}>
          <div className={styles.cardHead}>
            <h2 className={styles.cardTitle} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Bell size={16} style={{ color: 'var(--adm-primary)' }} />
              <span>Notification Center</span>
            </h2>
            <button type="button" onClick={onMarkAllRead} className={styles.linkBtn}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                <CheckCheck size={13} />
                Mark all read
              </span>
            </button>
          </div>
          <div className={styles.listStack}>
            {notifications.map((n) => (
              <div key={n.id} className={styles.listItem}>
                <div>
                  <p style={{ fontWeight: 600 }}>{n.title}</p>
                  <p style={{ color: 'var(--adm-muted-fg)' }}>{n.detail}</p>
                  <p style={{ marginTop: '0.2rem', fontSize: '11px', color: 'var(--adm-muted-fg)' }}>
                    {n.time}
                  </p>
                </div>
                {!n.read && <StatusBadge label="Open" />}
              </div>
            ))}
          </div>
        </div>

        <form
          className={styles.card}
          onSubmit={(e) => {
            e.preventDefault();
            onSaveProfile({ name, phone });
          }}
        >
          <h2 className={styles.cardTitle}>Administrator Profile</h2>
          <div className={styles.stackMd} style={{ marginTop: '0.85rem', gap: '0.75rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.25rem', fontSize: '0.75rem', fontWeight: 500 }}>
                Full Name
              </label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={styles.input}
                style={{ width: '100%' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.25rem', fontSize: '0.75rem', fontWeight: 500 }}>
                Email Address
              </label>
              <input value={email} disabled className={styles.input} style={{ width: '100%' }} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.25rem', fontSize: '0.75rem', fontWeight: 500 }}>
                Phone
              </label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className={styles.input}
                style={{ width: '100%' }}
              />
            </div>
            <div>
              <button type="submit" className={styles.primaryBtn}>
                Save Profile
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
