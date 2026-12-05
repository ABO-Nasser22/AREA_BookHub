import { useEffect, useState } from 'react';
import { Bell, CheckCheck, Download, Eye, EyeOff, Lock } from 'lucide-react';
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

function formatOrderDateISO(ord) {
  const raw = ord.createdAt || ord.orderedDate || ord.date;
  if (!raw) return '—';
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return String(raw);
  const y = parsed.getFullYear();
  const m = String(parsed.getMonth() + 1).padStart(2, '0');
  const d = String(parsed.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getOrderTimestamp(ord) {
  const raw = ord.createdAt || ord.orderedDate || ord.date;
  if (!raw) return 0;
  const t = new Date(raw).getTime();
  return Number.isNaN(t) ? 0 : t;
}

function formatOrderItemsText(ord) {
  if (Array.isArray(ord.items) && ord.items.length > 0) {
    return ord.items
      .map((it) => {
        const title = it.title || it.name || 'Item';
        const suffix = it.format || it.condition || it.type || '';
        return suffix ? `${title} (${suffix})` : title;
      })
      .join(' + ');
  }
  const title = ord.title || '—';
  const suffix = ord.format || ord.condition || ord.category || '';
  return suffix ? `${title} (${suffix})` : title;
}

function deriveOrderStatuses(ord) {
  const rawStatus = String(ord.status || '').trim().toLowerCase();
  const rawPayment = String(ord.paymentStatus || '').trim().toLowerCase();

  let orderStatus = 'Processing';
  if (rawStatus === 'cancelled' || rawStatus === 'canceled') {
    orderStatus = 'Cancelled';
  } else if (
    ['completed', 'delivered', 'paid', 'returned'].includes(rawStatus)
  ) {
    orderStatus = 'Completed';
  }

  let paymentStatus = 'Unpaid';
  if (rawPayment === 'paid') {
    paymentStatus = 'Paid';
  } else if (rawPayment === 'unpaid') {
    paymentStatus = 'Unpaid';
  } else if (rawPayment === 'cancelled' || rawPayment === 'canceled') {
    paymentStatus = 'Cancelled';
  } else if (orderStatus === 'Cancelled') {
    paymentStatus = 'Cancelled';
  } else if (orderStatus === 'Completed' || ord.paid === true) {
    paymentStatus = 'Paid';
  }

  return { orderStatus, paymentStatus };
}

function resolveClientDisplayName(ord, users) {
  if (ord.ownerName) return ord.ownerName;
  if (ord.clientName) return ord.clientName;
  const email = String(ord.ownerEmail || '').trim().toLowerCase();
  if (email && Array.isArray(users)) {
    const matched = users.find((u) => String(u.email || '').toLowerCase() === email);
    if (matched?.name) return matched.name;
  }
  return ord.ownerEmail || '—';
}

export function OrdersSection({ orders = [], users = [], loading = false }) {
  const sortedOrders = [...orders].sort(
    (a, b) => getOrderTimestamp(b) - getOrderTimestamp(a)
  );

  const enriched = sortedOrders.map((ord) => {
    const { orderStatus, paymentStatus } = deriveOrderStatuses(ord);
    const refRaw = String(ord.orderRef || ord.id || '—').replace(/^#/, '');
    return {
      ord,
      orderRefDisplay: `#${refRaw}`,
      dateDisplay: formatOrderDateISO(ord),
      clientDisplay: resolveClientDisplayName(ord, users),
      itemsDisplay: formatOrderItemsText(ord),
      totalNum: Number(ord.total || 0),
      orderStatus,
      paymentStatus,
    };
  });

  const totalOrdersCount = enriched.length;
  const paidRevenue = enriched
    .filter((r) => r.orderStatus !== 'Cancelled' && r.paymentStatus === 'Paid')
    .reduce((sum, r) => sum + r.totalNum, 0);
  const unpaidCount = enriched.filter(
    (r) => r.orderStatus !== 'Cancelled' && r.paymentStatus === 'Unpaid'
  ).length;

  const handleExportCsv = () => {
    exportCsv(
      'orders.csv',
      ['Order', 'Date', 'Client', 'Items', 'Total', 'Order Status', 'Payment Status'],
      enriched.map((r) => [
        r.orderRefDisplay,
        r.dateDisplay,
        r.clientDisplay,
        r.itemsDisplay,
        `$${r.totalNum.toFixed(2)}`,
        r.orderStatus,
        r.paymentStatus,
      ])
    );
  };

  return (
    <div className={styles.stackMd}>
      <div className={styles.sectionHeader}>
        <div>
          <h1 className={`${styles.sectionTitle} ${styles.adminTitleBold}`}>
            Orders, Transactions &amp; Sales
          </h1>
          <p className={styles.sectionSub}>
            Platform-wide purchase orders, payment statuses, and revenue export.
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportCsv}
          className={styles.orgPillBtn}
        >
          <Download size={14} />
          <span>Export Orders CSV</span>
        </button>
      </div>

      <div className={styles.ordersSummaryGrid}>
        <div className={styles.ordersStatCard}>
          <p className={styles.ordersStatLabel}>Total Orders</p>
          <p className={styles.ordersStatValue}>{totalOrdersCount}</p>
        </div>
        <div className={styles.ordersStatCard}>
          <p className={styles.ordersStatLabel}>Paid Revenue</p>
          <p className={styles.ordersStatValue}>${paidRevenue.toFixed(2)}</p>
        </div>
        <div className={styles.ordersStatCard}>
          <p className={styles.ordersStatLabel}>Unpaid / Pending</p>
          <p className={styles.ordersStatValue}>{unpaidCount}</p>
        </div>
      </div>

      <div className={styles.ordersTableWrap}>
        {loading ? (
          <div aria-busy="true">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className={styles.orderSkeletonRow} />
            ))}
          </div>
        ) : enriched.length === 0 ? (
          <p style={{ padding: '2.25rem 1rem', textAlign: 'center', color: 'var(--adm-muted-fg)', fontSize: '0.88rem' }}>
            No orders yet.
          </p>
        ) : (
          <table className={styles.ordersTable}>
            <thead>
              <tr>
                <th>Order</th>
                <th>Client</th>
                <th>Items</th>
                <th>Total</th>
                <th>Order</th>
                <th>Payment</th>
              </tr>
            </thead>
            <tbody>
              {enriched.map((row) => (
                <tr key={row.ord.id}>
                  <td>
                    <p style={{ fontWeight: 700, color: 'var(--adm-fg)' }}>
                      {row.orderRefDisplay}
                    </p>
                    <p style={{ fontSize: '0.75rem', color: 'var(--adm-muted-fg)' }}>
                      {row.dateDisplay}
                    </p>
                  </td>
                  <td>{row.clientDisplay}</td>
                  <td>{row.itemsDisplay}</td>
                  <td style={{ fontWeight: 700 }}>${row.totalNum.toFixed(2)}</td>
                  <td>
                    <StatusBadge
                      label={row.orderStatus}
                      tone={
                        row.orderStatus === 'Completed'
                          ? 'sage'
                          : row.orderStatus === 'Cancelled'
                          ? 'muted'
                          : 'amber'
                      }
                    />
                  </td>
                  <td>
                    <StatusBadge
                      label={row.paymentStatus}
                      tone={
                        row.paymentStatus === 'Paid'
                          ? 'sage'
                          : row.paymentStatus === 'Cancelled'
                          ? 'muted'
                          : 'danger'
                      }
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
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

const PROFILE_ROLE_LABELS = {
  system_admin: 'System Admin',
  library_admin: 'Library Admin',
  hub_admin: 'Hub Admin',
  client: 'Client',
};

function getInitials(name) {
  const parts = String(name || 'CB')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'CB';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function NotificationsSection({ notifications = [], loading = false, onMarkAllRead }) {
  return (
    <div className={styles.stackMd}>
      <SectionHeading
        title="Notifications"
        subtitle="Recent alerts and system activity."
      />

      {loading ? (
        <div className={styles.card} aria-busy="true">
          <div className={styles.orderSkeletonRow} />
          <div className={styles.orderSkeletonRow} />
          <div className={styles.orderSkeletonRow} />
        </div>
      ) : (
        <div className={styles.card}>
          <div className={styles.cardHead}>
            <h2
              className={styles.cardTitle}
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
            >
              <Bell size={16} style={{ color: 'var(--adm-primary)' }} />
              <span>Notification Center</span>
            </h2>
            {notifications.length > 0 && (
              <button type="button" onClick={onMarkAllRead} className={styles.linkBtn}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                  <CheckCheck size={13} />
                  Mark all read
                </span>
              </button>
            )}
          </div>

          {notifications.length === 0 ? (
            <p
              style={{
                padding: '2.25rem 1rem',
                textAlign: 'center',
                color: 'var(--adm-muted-fg)',
                fontSize: '0.88rem',
              }}
            >
              You&apos;re all caught up.
            </p>
          ) : (
            <div className={styles.listStack}>
              {notifications.map((n) => (
                <div key={n.id} className={styles.listItem}>
                  <div>
                    <p style={{ fontWeight: 600 }}>{n.title}</p>
                    <p style={{ color: 'var(--adm-muted-fg)' }}>{n.detail}</p>
                    <p
                      style={{
                        marginTop: '0.2rem',
                        fontSize: '11px',
                        color: 'var(--adm-muted-fg)',
                      }}
                    >
                      {n.time}
                    </p>
                  </div>
                  {!n.read && <StatusBadge label="Open" />}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function ProfileSection({ user, loading = false, onSaveProfile, onNotify }) {
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [savingProfile, setSavingProfile] = useState(false);

  const [pwOpen, setPwOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [pwErrors, setPwErrors] = useState({});

  useEffect(() => {
    setName(user?.name || '');
    setPhone(user?.phone || '');
  }, [user?.name, user?.phone]);

  const roleKey = user?.role || user?.userType || 'system_admin';
  const roleDisplay = PROFILE_ROLE_LABELS[roleKey] || roleKey;
  const accountStatus = user?.readerCard?.status || 'Active';
  const memberSince = user?.readerCard?.joinDate;

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await onSaveProfile({ name, phone });
    } finally {
      setSavingProfile(false);
    }
  };

  const resetPasswordForm = () => {
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setPwErrors({});
    setShowCurrent(false);
    setShowNew(false);
    setShowConfirm(false);
  };

  const togglePasswordCard = () => {
    if (pwOpen) {
      resetPasswordForm();
      setPwOpen(false);
    } else {
      setPwOpen(true);
    }
  };

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!currentPassword) {
      nextErrors.currentPassword = 'Current password is required.';
    }
    if (!newPassword) {
      nextErrors.newPassword = 'New password is required.';
    } else if (newPassword.length < 8) {
      nextErrors.newPassword = 'New password must be at least 8 characters.';
    }
    if (!confirmPassword) {
      nextErrors.confirmPassword = 'Please confirm your new password.';
    } else if (confirmPassword !== newPassword) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }
    setPwErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    onNotify?.('Password updated');
    resetPasswordForm();
    setPwOpen(false);
  };

  if (loading || !user) {
    return (
      <div className={styles.stackLg} aria-busy="true">
        <SectionHeading
          title="Profile"
          subtitle="Your personal details and account settings."
        />
        <div className={styles.card}>
          <div className={styles.orderSkeletonRow} />
        </div>
        <div className={styles.profileGrid2}>
          <div className={styles.card}>
            <div className={styles.orderSkeletonRow} />
          </div>
          <div className={styles.card}>
            <div className={styles.orderSkeletonRow} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.stackLg}>
      <SectionHeading
        title="Profile"
        subtitle="Your personal details and account settings."
      />

      <div className={styles.profileHeaderCard}>
        <div className={styles.profileAvatar} aria-hidden="true">
          {getInitials(user.name)}
        </div>
        <div style={{ minWidth: 0, flex: 1 }}>
          <h2
            style={{
              fontFamily: 'var(--adm-font-serif)',
              fontSize: '1.35rem',
              fontWeight: 700,
              color: 'var(--adm-fg)',
            }}
          >
            {user.name}
          </h2>
          <p style={{ fontSize: '0.84rem', color: 'var(--adm-muted-fg)' }}>
            {user.email}
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', marginTop: '0.55rem' }}>
            <StatusBadge label={roleDisplay} tone="amber" />
            <StatusBadge label={accountStatus} />
          </div>
        </div>
      </div>

      <div className={styles.profileGrid2}>
        <form className={styles.card} onSubmit={handleProfileSubmit}>
          <h2 className={styles.cardTitle}>Personal Information</h2>
          <div className={styles.stackMd} style={{ marginTop: '0.9rem', gap: '0.85rem' }}>
            <div>
              <label
                htmlFor="profile-full-name"
                style={{ display: 'block', marginBottom: '0.3rem', fontSize: '0.78rem', fontWeight: 500 }}
              >
                Full Name
              </label>
              <input
                id="profile-full-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={styles.profileInput}
              />
            </div>

            <div>
              <label
                htmlFor="profile-email"
                style={{ display: 'block', marginBottom: '0.3rem', fontSize: '0.78rem', fontWeight: 500 }}
              >
                Email Address
              </label>
              <input
                id="profile-email"
                value={user.email || ''}
                disabled
                className={`${styles.profileInput} ${styles.profileInputReadOnly}`}
              />
            </div>

            <div>
              <label
                htmlFor="profile-phone"
                style={{ display: 'block', marginBottom: '0.3rem', fontSize: '0.78rem', fontWeight: 500 }}
              >
                Phone
              </label>
              <input
                id="profile-phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className={styles.profileInput}
              />
            </div>

            <div>
              <button type="submit" disabled={savingProfile} className={styles.amberPillBtn}>
                {savingProfile ? 'Saving...' : 'Save Profile'}
              </button>
            </div>
          </div>
        </form>

        <div className={styles.card}>
          <h2 className={styles.cardTitle}>Account Details</h2>
          <div className={styles.listStack} style={{ marginTop: '0.9rem' }}>
            <div className={styles.listItem}>
              <span style={{ color: 'var(--adm-muted-fg)' }}>Role</span>
              <span style={{ fontWeight: 600 }}>{roleDisplay}</span>
            </div>
            <div className={styles.listItem}>
              <span style={{ color: 'var(--adm-muted-fg)' }}>Account Status</span>
              <StatusBadge label={accountStatus} />
            </div>
            {memberSince && (
              <div className={styles.listItem}>
                <span style={{ color: 'var(--adm-muted-fg)' }}>Member since</span>
                <span style={{ fontWeight: 600 }}>{memberSince}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className={styles.card}>
        <div className={styles.cardHead}>
          <div>
            <h2 className={styles.cardTitle}>Security</h2>
            <p style={{ fontSize: '0.78rem', color: 'var(--adm-muted-fg)', marginTop: '0.15rem' }}>
              Password
            </p>
          </div>
          <button
            type="button"
            onClick={togglePasswordCard}
            className={styles.orgPillBtn}
            aria-expanded={pwOpen}
          >
            <Lock size={14} />
            <span>Change Password</span>
          </button>
        </div>

        {pwOpen && (
          <form
            onSubmit={handlePasswordSubmit}
            style={{
              marginTop: '1.15rem',
              paddingTop: '1.15rem',
              borderTop: '1px solid var(--adm-border)',
              display: 'grid',
              gap: '0.9rem',
            }}
            noValidate
          >
            <div className={styles.profileGrid2}>
              <div>
                <label
                  htmlFor="sec-current-pw"
                  style={{ display: 'block', marginBottom: '0.3rem', fontSize: '0.78rem', fontWeight: 500 }}
                >
                  Current Password
                </label>
                <div className={styles.pwFieldWrap}>
                  <input
                    id="sec-current-pw"
                    type={showCurrent ? 'text' : 'password'}
                    value={currentPassword}
                    onChange={(e) => {
                      setCurrentPassword(e.target.value);
                      if (pwErrors.currentPassword) {
                        setPwErrors((prev) => ({ ...prev, currentPassword: '' }));
                      }
                    }}
                    className={styles.profileInput}
                    style={{ paddingRight: '2.4rem' }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrent((v) => !v)}
                    className={styles.pwEyeBtn}
                    aria-label={showCurrent ? 'Hide current password' : 'Show current password'}
                  >
                    {showCurrent ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
                {pwErrors.currentPassword && (
                  <p className={styles.fieldErrorText}>{pwErrors.currentPassword}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="sec-new-pw"
                  style={{ display: 'block', marginBottom: '0.3rem', fontSize: '0.78rem', fontWeight: 500 }}
                >
                  New Password
                </label>
                <div className={styles.pwFieldWrap}>
                  <input
                    id="sec-new-pw"
                    type={showNew ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => {
                      setNewPassword(e.target.value);
                      if (pwErrors.newPassword) {
                        setPwErrors((prev) => ({ ...prev, newPassword: '' }));
                      }
                    }}
                    className={styles.profileInput}
                    style={{ paddingRight: '2.4rem' }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowNew((v) => !v)}
                    className={styles.pwEyeBtn}
                    aria-label={showNew ? 'Hide new password' : 'Show new password'}
                  >
                    {showNew ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
                {pwErrors.newPassword && (
                  <p className={styles.fieldErrorText}>{pwErrors.newPassword}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="sec-confirm-pw"
                  style={{ display: 'block', marginBottom: '0.3rem', fontSize: '0.78rem', fontWeight: 500 }}
                >
                  Confirm New Password
                </label>
                <div className={styles.pwFieldWrap}>
                  <input
                    id="sec-confirm-pw"
                    type={showConfirm ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (pwErrors.confirmPassword) {
                        setPwErrors((prev) => ({ ...prev, confirmPassword: '' }));
                      }
                    }}
                    className={styles.profileInput}
                    style={{ paddingRight: '2.4rem' }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((v) => !v)}
                    className={styles.pwEyeBtn}
                    aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                  >
                    {showConfirm ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
                {pwErrors.confirmPassword && (
                  <p className={styles.fieldErrorText}>{pwErrors.confirmPassword}</p>
                )}
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
              <button type="submit" className={styles.amberPillBtn}>
                Update Password
              </button>
              <button
                type="button"
                onClick={() => {
                  resetPasswordForm();
                  setPwOpen(false);
                }}
                className={styles.orgPillBtn}
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
