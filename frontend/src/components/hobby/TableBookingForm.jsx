import { useEffect, useMemo, useState } from 'react';
import {
  CalendarDays,
  CalendarPlus,
  CheckCircle2,
  Clock,
  Coffee,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Users,
} from 'lucide-react';
import { useArea } from '../../context/AreaContext';
import { useAuth } from '../../context/AuthContext';
import { useHobby } from '../../context/HobbyContext';
import { Link, useRouter } from '../../context/RouterContext';
import { formatHour } from '../../data/catalog';
import { HOBBY_TABLE_TYPES, TABLE_ADDONS } from '../../data/hobbyData';
import { downloadCalendarEvent, hobbyService } from '../../services/hobbyService';
import AvailabilityGrid from './AvailabilityGrid';
import styles from './TableBookingForm.module.css';

function toDateStr(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function TableBookingForm() {
  const { user, isAuthenticated } = useAuth();
  const { addToCart, notify } = useArea();
  const { reserveHobbyTable } = useHobby();
  const { pathname, search, navigate } = useRouter();

  const [selectedTypeId, setSelectedTypeId] = useState(HOBBY_TABLE_TYPES[0].id);
  const [selectedDate, setSelectedDate] = useState(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  });
  const [startHour, setStartHour] = useState(null);
  const [duration, setDuration] = useState(2);
  const [partySize, setPartySize] = useState(2);
  const [selectedAddOns, setSelectedAddOns] = useState([]);
  const [notes, setNotes] = useState('');
  const [bookedHours, setBookedHours] = useState([]);
  const [availLoading, setAvailLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedRecord, setConfirmedRecord] = useState(null);

  const tableType =
    HOBBY_TABLE_TYPES.find((t) => t.id === selectedTypeId) || HOBBY_TABLE_TYPES[0];

  const dateStr = toDateStr(selectedDate);
  const todayStr = toDateStr(new Date());
  const isClosedDay = tableType.closedWeekdays.includes(selectedDate.getDay());

  const upcomingDays = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return Array.from({ length: 14 }, (_, idx) => {
      const d = new Date(today);
      d.setDate(today.getDate() + idx);
      return d;
    });
  }, []);

  useEffect(() => {
    let active = true;
    setAvailLoading(true);
    setStartHour(null);
    hobbyService
      .getTableAvailability(selectedTypeId, dateStr, user?.email)
      .then((hours) => {
        if (active) setBookedHours(hours);
      })
      .finally(() => {
        if (active) setAvailLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedTypeId, dateStr, user?.email]);

  const allHours = useMemo(
    () =>
      Array.from(
        { length: tableType.endHour - tableType.startHour },
        (_, i) => tableType.startHour + i
      ),
    [tableType]
  );

  const isRangeFree = (start, hrs) => {
    if (start + hrs > tableType.endHour) return false;
    for (let h = start; h < start + hrs; h += 1) {
      if (bookedHours.includes(h)) return false;
    }
    return true;
  };

  const maxDuration = (() => {
    if (startHour === null) return 1;
    let d = 1;
    while (d < 5 && isRangeFree(startHour, d + 1)) {
      d += 1;
    }
    return d;
  })();

  const handleSelectHour = (hour) => {
    if (bookedHours.includes(hour) || isClosedDay) return;
    setError('');
    if (startHour === null) {
      setStartHour(hour);
      setDuration(1);
      return;
    }
    if (hour > startHour) {
      const span = hour - startHour + 1;
      if (span <= 5 && isRangeFree(startHour, span)) {
        setDuration(span);
        return;
      }
    }
    setStartHour(hour);
    setDuration(1);
  };

  const toggleAddOn = (id) => {
    setSelectedAddOns((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const addOnObjects = TABLE_ADDONS.filter((a) => selectedAddOns.includes(a.id));
  const addOnsCost = addOnObjects.reduce((sum, a) => sum + a.price, 0);
  const tableCost = tableType.hourlyPrice * duration;
  const totalPrice = tableCost + addOnsCost;

  const readableDate = selectedDate.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const validate = () => {
    if (isClosedDay) {
      setError(`${tableType.studioName} is closed on this day. Please choose another date.`);
      return false;
    }
    if (startHour === null) {
      setError('Please pick an available start time from the availability grid.');
      return false;
    }
    if (!isRangeFree(startHour, duration)) {
      setError('Selected duration overlaps an existing reservation.');
      return false;
    }
    return true;
  };

  const handleConfirm = async () => {
    if (!isAuthenticated) {
      notify('Please sign in to reserve a hobby table', 'info');
      navigate(
        `/auth?mode=signin&redirect=${encodeURIComponent(`${pathname}${search || ''}`)}`
      );
      return;
    }
    if (!validate()) return;
    setSubmitting(true);
    try {
      const record = await reserveHobbyTable({
        tableTypeId: tableType.id,
        tableTypeName: tableType.name,
        studioName: tableType.studioName,
        dateStr,
        dateLabel: readableDate,
        startHour,
        duration,
        partySize,
        addOnIds: addOnObjects.map((a) => a.id),
        addOnLabels: addOnObjects.map((a) => a.label),
        total: totalPrice,
        notes: notes.trim(),
      });
      setConfirmedRecord(record);
      notify(`${tableType.name} reserved (${record.bookingRef})`);
    } catch (err) {
      setError(err.message || 'Could not confirm your table booking.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddToCart = () => {
    if (!validate()) return;
    addToCart({
      id: `ht-${Date.now()}`,
      kind: 'hobby-table',
      title: `${tableType.name} · ${tableType.studioName}`,
      tableTypeId: tableType.id,
      tableTypeName: tableType.name,
      studioName: tableType.studioName,
      dateStr,
      dateLabel: readableDate,
      startHour,
      duration,
      timeRange: `${formatHour(startHour)} – ${formatHour(startHour + duration)}`,
      partySize,
      addOnIds: addOnObjects.map((a) => a.id),
      addOnLabels: addOnObjects.map((a) => a.label),
      total: totalPrice,
      notes: notes.trim(),
    });
    notify(`${tableType.name} added to cart`);
  };

  if (confirmedRecord) {
    return (
      <div className={styles.confirmCard} aria-live="polite">
        <div className={styles.confirmIcon} aria-hidden="true">
          <CheckCircle2 size={32} />
        </div>
        <h2 className={styles.confirmTitle}>Hobby Table Reserved</h2>
        <p className={styles.confirmRef}>
          Reference: <strong>{confirmedRecord.bookingRef}</strong>
        </p>

        <div className={styles.summaryBox}>
          <div className={styles.summaryRow}>
            <span>Table</span>
            <strong>{confirmedRecord.tableTypeName}</strong>
          </div>
          <div className={styles.summaryRow}>
            <span>Studio</span>
            <strong>{confirmedRecord.studioName}</strong>
          </div>
          <div className={styles.summaryRow}>
            <span>Date &amp; Time</span>
            <strong>
              {confirmedRecord.dateLabel} · {confirmedRecord.timeRange}
            </strong>
          </div>
          <div className={styles.summaryRow}>
            <span>Party Size</span>
            <strong>{confirmedRecord.partySize} makers</strong>
          </div>
          {confirmedRecord.addOnLabels.length > 0 && (
            <div className={styles.summaryRow}>
              <span>Add-ons</span>
              <strong>{confirmedRecord.addOnLabels.join(', ')}</strong>
            </div>
          )}
          <div className={`${styles.summaryRow} ${styles.summaryTotal}`}>
            <span>Total</span>
            <strong>${confirmedRecord.total.toFixed(2)}</strong>
          </div>
        </div>

        <div className={styles.confirmBtns}>
          <button
            type="button"
            onClick={() => {
              downloadCalendarEvent({
                title: `${confirmedRecord.tableTypeName} at ${confirmedRecord.studioName}`,
                dateISO: confirmedRecord.dateStr,
                startTimeLabel: confirmedRecord.startHour,
                durationHours: confirmedRecord.duration,
                location: confirmedRecord.studioName,
                description: `Hobby table booking (${confirmedRecord.bookingRef})`,
              });
              notify('Calendar invite (.ics) downloaded');
            }}
            className={styles.secondaryBtn}
          >
            <CalendarPlus size={15} aria-hidden="true" />
            <span>Add to calendar</span>
          </button>
          <Link to="/account/tables" className={styles.primaryBtn}>
            View in My Table Bookings
          </Link>
          <button
            type="button"
            onClick={() => {
              setConfirmedRecord(null);
              setStartHour(null);
            }}
            className={styles.secondaryBtn}
          >
            Book Another Table
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.layout}>
      {/* Step 1: Table Type */}
      <div className={styles.mainCol}>
        <section className={styles.panel}>
          <h2 className={styles.stepHeading}>
            <Sparkles size={17} aria-hidden="true" />
            <span>1. Choose Table Type</span>
          </h2>

          <div className={styles.tableTypesGrid}>
            {HOBBY_TABLE_TYPES.map((t) => {
              const active = t.id === selectedTypeId;
              return (
                <button
                  key={t.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setSelectedTypeId(t.id);
                    setPartySize((p) => Math.min(p, t.maxSeats));
                    setError('');
                  }}
                  className={`${styles.typeCard} ${active ? styles.typeCardActive : ''}`}
                >
                  <div className={styles.typeTop}>
                    <strong className={styles.typeName}>{t.name}</strong>
                    <span className={styles.typePrice}>${t.hourlyPrice}/hr</span>
                  </div>
                  <p className={styles.typeStudio}>{t.studioName}</p>
                  <p className={styles.typeDesc}>{t.description}</p>
                  <div className={styles.typePills}>
                    {t.highlights.map((hl) => (
                      <span key={hl} className={styles.typePill}>
                        {hl}
                      </span>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Step 2: Date & Availability */}
        <section className={styles.panel}>
          <div className={styles.panelHeaderRow}>
            <h2 className={styles.stepHeading}>
              <CalendarDays size={17} aria-hidden="true" />
              <span>2. Date &amp; Availability</span>
            </h2>
            <input
              type="date"
              min={todayStr}
              value={dateStr}
              onChange={(e) => {
                if (!e.target.value) return;
                const parsed = new Date(`${e.target.value}T00:00:00`);
                if (!Number.isNaN(parsed.getTime())) {
                  setSelectedDate(parsed);
                  setError('');
                }
              }}
              aria-label="Choose custom table reservation date"
              className={styles.dateInput}
            />
          </div>

          <div className={styles.dateStrip}>
            {upcomingDays.map((d) => {
              const ds = toDateStr(d);
              const closed = tableType.closedWeekdays.includes(d.getDay());
              const selected = ds === dateStr;
              return (
                <button
                  key={ds}
                  type="button"
                  disabled={closed}
                  onClick={() => {
                    setSelectedDate(d);
                    setError('');
                  }}
                  className={`${styles.dateChip} ${
                    selected ? styles.dateChipSelected : ''
                  } ${closed ? styles.dateChipClosed : ''}`}
                >
                  <span className={styles.chipDay}>
                    {d.toLocaleDateString('en-US', { weekday: 'short' })}
                  </span>
                  <span className={styles.chipNum}>{d.getDate()}</span>
                  <span className={styles.chipMonth}>
                    {closed
                      ? 'Closed'
                      : d.toLocaleDateString('en-US', { month: 'short' })}
                  </span>
                </button>
              );
            })}
          </div>

          <AvailabilityGrid
            allHours={allHours}
            bookedHours={bookedHours}
            startHour={startHour}
            duration={duration}
            isClosedDay={isClosedDay}
            loading={availLoading}
            onSelectHour={handleSelectHour}
          />

          <div className={styles.steppersRow}>
            <div className={styles.stepperCard}>
              <div>
                <p className={styles.stepperLabel}>
                  <Clock size={14} aria-hidden="true" /> Duration
                </p>
                <p className={styles.stepperSub}>
                  {startHour === null
                    ? 'Select a start slot'
                    : `${formatHour(startHour)} – ${formatHour(startHour + duration)}`}
                </p>
              </div>
              <div className={styles.stepperControls}>
                <button
                  type="button"
                  aria-label="Decrease duration"
                  disabled={startHour === null || duration <= 1}
                  onClick={() => setDuration((d) => Math.max(1, d - 1))}
                  className={styles.stepBtn}
                >
                  <Minus size={14} />
                </button>
                <span className={styles.stepVal}>{duration}h</span>
                <button
                  type="button"
                  aria-label="Increase duration"
                  disabled={startHour === null || duration >= maxDuration}
                  onClick={() => setDuration((d) => Math.min(maxDuration, d + 1))}
                  className={styles.stepBtn}
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>

            <div className={styles.stepperCard}>
              <div>
                <p className={styles.stepperLabel}>
                  <Users size={14} aria-hidden="true" /> Party Size
                </p>
                <p className={styles.stepperSub}>Up to {tableType.maxSeats} makers</p>
              </div>
              <div className={styles.stepperControls}>
                <button
                  type="button"
                  aria-label="Decrease party size"
                  disabled={partySize <= 1}
                  onClick={() => setPartySize((p) => Math.max(1, p - 1))}
                  className={styles.stepBtn}
                >
                  <Minus size={14} />
                </button>
                <span className={styles.stepVal}>{partySize}</span>
                <button
                  type="button"
                  aria-label="Increase party size"
                  disabled={partySize >= tableType.maxSeats}
                  onClick={() =>
                    setPartySize((p) => Math.min(tableType.maxSeats, p + 1))
                  }
                  className={styles.stepBtn}
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Step 3: Add-ons & Notes */}
        <section className={styles.panel}>
          <h2 className={styles.stepHeading}>
            <Coffee size={17} aria-hidden="true" />
            <span>3. Table Add-ons &amp; Notes</span>
          </h2>

          <div className={styles.addonsGrid}>
            {TABLE_ADDONS.map((addon) => {
              const checked = selectedAddOns.includes(addon.id);
              return (
                <label
                  key={addon.id}
                  className={`${styles.addonCard} ${
                    checked ? styles.addonCardChecked : ''
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleAddOn(addon.id)}
                  />
                  <div className={styles.addonInfo}>
                    <strong>{addon.label}</strong>
                    <span>{addon.description}</span>
                  </div>
                  <span className={styles.addonPrice}>+${addon.price}</span>
                </label>
              );
            })}
          </div>

          <label className={styles.notesField}>
            <span>Optional studio notes</span>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Need an extra cutting mat, floor lamp, or quiet corner?"
            />
          </label>
        </section>
      </div>

      {/* Summary sidebar */}
      <aside className={styles.summaryCol} aria-label="Reservation summary">
        <div className={styles.summaryCard}>
          <h2 className={styles.summaryTitle}>Table Summary</h2>
          <div className={styles.summaryList}>
            <div className={styles.summaryRow}>
              <span>Table</span>
              <strong>{tableType.name}</strong>
            </div>
            <div className={styles.summaryRow}>
              <span>Studio</span>
              <strong>{tableType.studioName}</strong>
            </div>
            <div className={styles.summaryRow}>
              <span>Date</span>
              <strong>{readableDate}</strong>
            </div>
            <div className={styles.summaryRow}>
              <span>Time</span>
              <strong>
                {startHour === null
                  ? 'Choose a slot'
                  : `${formatHour(startHour)} – ${formatHour(startHour + duration)} (${duration}h)`}
              </strong>
            </div>
            <div className={styles.summaryRow}>
              <span>Party</span>
              <strong>{partySize} maker{partySize > 1 ? 's' : ''}</strong>
            </div>
            <div className={styles.summaryRow}>
              <span>Table ({duration}h × ${tableType.hourlyPrice})</span>
              <span>${tableCost.toFixed(2)}</span>
            </div>
            {addOnObjects.map((a) => (
              <div key={a.id} className={styles.summaryRow}>
                <span>{a.label}</span>
                <span>${a.price.toFixed(2)}</span>
              </div>
            ))}
          </div>

          <div className={styles.summaryTotalBar}>
            <span>Total</span>
            <strong>${totalPrice.toFixed(2)}</strong>
          </div>

          {error && (
            <p className={styles.errorAlert} role="alert">
              {error}
            </p>
          )}

          <div className={styles.summaryActions}>
            <button
              type="button"
              disabled={submitting}
              onClick={handleConfirm}
              className={styles.primaryBtn}
            >
              {submitting
                ? 'Confirming…'
                : isAuthenticated
                  ? 'Confirm Table Reservation'
                  : 'Sign in to Confirm'}
            </button>
            <button
              type="button"
              onClick={handleAddToCart}
              className={styles.secondaryBtn}
            >
              <ShoppingBag size={15} aria-hidden="true" />
              <span>Add to Cart</span>
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
