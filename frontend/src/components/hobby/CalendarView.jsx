import { useMemo, useState } from 'react';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  List,
  MapPin,
} from 'lucide-react';
import { Link } from '../../context/RouterContext';
import StatusBadge from '../account/StatusBadge';
import styles from './CalendarView.module.css';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/**
 * Accessible calendar view for workshops supporting Month grid and Agenda list modes.
 */
export default function CalendarView({ workshops }) {
  const [subMode, setSubMode] = useState('month');
  const [cursor, setCursor] = useState(() => {
    const first = workshops[0]?.dateISO
      ? new Date(`${workshops[0].dateISO}T12:00:00`)
      : new Date();
    return new Date(first.getFullYear(), first.getMonth(), 1);
  });

  const year = cursor.getFullYear();
  const month = cursor.getMonth();

  const monthLabel = cursor.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const workshopsByDay = useMemo(() => {
    const map = {};
    workshops.forEach((w) => {
      if (!map[w.dateISO]) map[w.dateISO] = [];
      map[w.dateISO].push(w);
    });
    return map;
  }, [workshops]);

  const cells = useMemo(() => {
    const firstDayOfMonth = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const arr = [];
    for (let i = 0; i < firstDayOfMonth; i += 1) {
      arr.push(null);
    }
    for (let d = 1; d <= daysInMonth; d += 1) {
      const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      arr.push({ day: d, iso, events: workshopsByDay[iso] || [] });
    }
    return arr;
  }, [year, month, workshopsByDay]);

  const sortedAgenda = useMemo(
    () => [...workshops].sort((a, b) => a.dateISO.localeCompare(b.dateISO)),
    [workshops]
  );

  return (
    <section className={styles.wrap} aria-label="Workshop calendar">
      <div className={styles.toolbar}>
        <div className={styles.monthNav}>
          {subMode === 'month' && (
            <>
              <button
                type="button"
                onClick={() => setCursor(new Date(year, month - 1, 1))}
                aria-label="Previous month"
                className={styles.navBtn}
              >
                <ChevronLeft size={16} />
              </button>
              <h2 className={styles.monthTitle}>{monthLabel}</h2>
              <button
                type="button"
                onClick={() => setCursor(new Date(year, month + 1, 1))}
                aria-label="Next month"
                className={styles.navBtn}
              >
                <ChevronRight size={16} />
              </button>
            </>
          )}
          {subMode === 'agenda' && (
            <h2 className={styles.monthTitle}>Upcoming Schedule Agenda</h2>
          )}
        </div>

        <div className={styles.modeToggle} role="tablist" aria-label="Calendar display">
          <button
            type="button"
            role="tab"
            aria-selected={subMode === 'month'}
            onClick={() => setSubMode('month')}
            className={`${styles.toggleBtn} ${subMode === 'month' ? styles.toggleBtnActive : ''}`}
          >
            <CalendarDays size={14} aria-hidden="true" />
            <span>Month</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subMode === 'agenda'}
            onClick={() => setSubMode('agenda')}
            className={`${styles.toggleBtn} ${subMode === 'agenda' ? styles.toggleBtnActive : ''}`}
          >
            <List size={14} aria-hidden="true" />
            <span>Agenda</span>
          </button>
        </div>
      </div>

      {subMode === 'month' ? (
        <div className={styles.gridScroll}>
          <div className={styles.calendarGrid} role="grid" aria-label={monthLabel}>
            {WEEKDAYS.map((wd) => (
              <div key={wd} className={styles.weekdayHead} role="columnheader">
                {wd}
              </div>
            ))}

            {cells.map((cell, idx) =>
              cell === null ? (
                <div key={`empty-${idx}`} className={styles.emptyCell} aria-hidden="true" />
              ) : (
                <div
                  key={cell.iso}
                  role="gridcell"
                  className={`${styles.dayCell} ${
                    cell.events.length > 0 ? styles.dayCellHasEvents : ''
                  }`}
                >
                  <span className={styles.dayNum}>{cell.day}</span>
                  <div className={styles.cellEvents}>
                    {cell.events.map((ev) => (
                      <Link
                        key={ev.id}
                        to={`/hobby-hub/workshops/${ev.id}`}
                        className={`${styles.eventPill} ${
                          ev.seatsLeft === 0 ? styles.eventFull : ''
                        }`}
                      >
                        <span className={styles.eventTime}>{ev.time}</span>
                        <span className={styles.eventTitle}>{ev.title}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )
            )}
          </div>
        </div>
      ) : (
        <div className={styles.agendaList}>
          {sortedAgenda.map((w) => (
            <Link
              key={w.id}
              to={`/hobby-hub/workshops/${w.id}`}
              className={styles.agendaRow}
            >
              <div className={styles.agendaDateBox}>
                <span className={styles.agendaMonth}>
                  {new Date(`${w.dateISO}T12:00:00`).toLocaleDateString('en-US', {
                    month: 'short',
                  })}
                </span>
                <span className={styles.agendaDay}>
                  {new Date(`${w.dateISO}T12:00:00`).getDate()}
                </span>
              </div>

              <div className={styles.agendaMain}>
                <div className={styles.agendaBadges}>
                  <span className={styles.agendaCategory}>{w.category}</span>
                  {w.format === 'Online' && <StatusBadge status="Online" tone="info" />}
                  {w.seatsLeft === 0 ? (
                    <StatusBadge status="Full" tone="danger" />
                  ) : w.seatsLeft <= 3 ? (
                    <StatusBadge status="Almost full" tone="pending" />
                  ) : (
                    <StatusBadge status={`${w.seatsLeft} seats`} tone="confirmed" />
                  )}
                </div>
                <h3 className={styles.agendaTitle}>{w.title}</h3>
                <p className={styles.agendaMeta}>
                  <span>
                    <Clock size={13} aria-hidden="true" /> {w.time} ({w.duration})
                  </span>
                  <span>
                    <MapPin size={13} aria-hidden="true" /> {w.location}
                  </span>
                </p>
              </div>

              <span className={styles.agendaPrice}>
                {w.price === 0 ? 'Free' : `$${w.price}`}
              </span>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
