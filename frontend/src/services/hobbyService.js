import {
  CLUBS,
  HOBBY_TABLE_TYPES,
  SHOWCASE_ITEMS,
  WORKSHOPS,
} from '../data/hobbyData';
import { formatHour, getDefaultBookedHours } from '../data/catalog';

const HOBBY_DB_KEY = 'area_hobby_hub_v1';

const delay = (ms = 180) => new Promise((resolve) => setTimeout(resolve, ms));

function createEmptyUserState() {
  return {
    registrations: [],
    waitlistedWorkshopIds: [],
    joinedClubIds: [],
    createdClubs: [],
    tableBookings: [],
    likedProjectIds: [],
    userProjects: [],
  };
}

function createDemoUserState() {
  const ws1 = WORKSHOPS[0];
  const ws2 = WORKSHOPS[4];
  const pastIso = (() => {
    const d = new Date();
    d.setDate(d.getDate() - 10);
    return d.toISOString().slice(0, 10);
  })();
  const pastLabel = new Date(`${pastIso}T12:00:00`).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const tomorrowIso = (() => {
    const d = new Date();
    d.setDate(d.getDate() + 3);
    return d.toISOString().slice(0, 10);
  })();
  const tomorrowLabel = new Date(`${tomorrowIso}T12:00:00`).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return {
    registrations: [
      {
        id: 'wreg-demo-1',
        bookingRef: 'HOB-48210',
        workshopId: ws1.id,
        title: ws1.title,
        category: ws1.category,
        host: ws1.host,
        dateISO: ws1.dateISO,
        dateLabel: ws1.dateLabel,
        time: ws1.time,
        duration: ws1.duration,
        location: ws1.location,
        format: ws1.format,
        seats: 1,
        total: ws1.price,
        status: 'Confirmed',
        createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
      },
      {
        id: 'wreg-demo-2',
        bookingRef: 'HOB-47992',
        workshopId: ws2.id,
        title: ws2.title,
        category: ws2.category,
        host: ws2.host,
        dateISO: ws2.dateISO,
        dateLabel: ws2.dateLabel,
        time: ws2.time,
        duration: ws2.duration,
        location: ws2.location,
        format: ws2.format,
        seats: 2,
        total: 0,
        status: 'Confirmed',
        createdAt: new Date(Date.now() - 86400000 * 4).toISOString(),
      },
      {
        id: 'wreg-demo-past',
        bookingRef: 'HOB-41008',
        workshopId: 'ws-slow-stitch-mend',
        title: 'Visible Mending & Linen Embroidery',
        category: 'Crafts',
        host: 'Leila Mansour',
        dateISO: pastIso,
        dateLabel: pastLabel,
        time: '6:00 PM',
        duration: '2 hrs',
        location: 'Hearthside Yarn & Stitch House',
        format: 'In-person',
        seats: 1,
        total: 22,
        status: 'Completed',
        createdAt: new Date(Date.now() - 86400000 * 14).toISOString(),
      },
    ],
    waitlistedWorkshopIds: [],
    joinedClubIds: ['club-hearthside-stitch', 'club-quiet-pages-writers'],
    createdClubs: [],
    tableBookings: [
      {
        id: 'htb-demo-1',
        bookingRef: 'TBL-31940',
        tableTypeId: 'art-nook',
        tableTypeName: 'Art Studio Nook',
        studioName: 'Willow Stitch & Watercolor Atelier',
        dateStr: tomorrowIso,
        dateLabel: tomorrowLabel,
        startHour: 14,
        duration: 2,
        timeRange: '2:00 PM – 4:00 PM',
        partySize: 2,
        addOnIds: ['coffee-tea'],
        addOnLabels: ['Pot of Herbal Tea & Biscuits'],
        total: 33,
        status: 'Confirmed',
        notes: 'Window spot if available.',
        createdAt: new Date(Date.now() - 86400000).toISOString(),
      },
    ],
    likedProjectIds: ['sc-01', 'sc-03'],
    userProjects: [],
  };
}

function loadDb() {
  try {
    const raw = localStorage.getItem(HOBBY_DB_KEY);
    if (!raw) {
      const seed = {
        users: {
          'clara@area.library': createDemoUserState(),
        },
        workshopSeatAdjustments: {},
        clubAnnouncements: {},
      };
      localStorage.setItem(HOBBY_DB_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw);
    if (!parsed.users) parsed.users = {};
    if (!parsed.users['clara@area.library']) {
      parsed.users['clara@area.library'] = createDemoUserState();
    }
    if (!parsed.workshopSeatAdjustments) parsed.workshopSeatAdjustments = {};
    if (!parsed.clubAnnouncements) parsed.clubAnnouncements = {};
    return parsed;
  } catch {
    return {
      users: { 'clara@area.library': createDemoUserState() },
      workshopSeatAdjustments: {},
      clubAnnouncements: {},
    };
  }
}

function saveDb(db) {
  try {
    localStorage.setItem(HOBBY_DB_KEY, JSON.stringify(db));
  } catch {
    // Ignore storage quota errors
  }
}

function getUserBucket(db, email) {
  if (!email) return createEmptyUserState();
  const key = email.trim().toLowerCase();
  if (!db.users[key]) {
    db.users[key] = createEmptyUserState();
  }
  return db.users[key];
}

export const hobbyService = {
  async getWorkshops({ simulateError = false } = {}) {
    await delay(180);
    if (simulateError) {
      throw new Error('Could not reach the AREA Hobby Hub studio schedule right now.');
    }
    const db = loadDb();
    return WORKSHOPS.map((w) => {
      const delta = db.workshopSeatAdjustments[w.id] || 0;
      const seatsLeft = Math.max(0, Math.min(w.seatsTotal, w.seatsLeft + delta));
      return { ...w, seatsLeft };
    });
  },

  async getClubs({ simulateError = false } = {}) {
    await delay(160);
    if (simulateError) {
      throw new Error('Unable to load neighborhood clubs right now.');
    }
    const db = loadDb();
    const createdByAll = Object.values(db.users).flatMap(
      (u) => u.createdClubs || []
    );
    const merged = [...createdByAll, ...CLUBS].map((club) => ({
      ...club,
      announcements: [
        ...(db.clubAnnouncements[club.id] || []),
        ...(club.announcements || []),
      ],
    }));
    return merged;
  },

  async getShowcaseProjects({ simulateError = false } = {}) {
    await delay(170);
    if (simulateError) {
      throw new Error('Unable to load community showcase gallery.');
    }
    const db = loadDb();
    const userSubmitted = Object.values(db.users).flatMap(
      (u) => u.userProjects || []
    );
    return [...userSubmitted, ...SHOWCASE_ITEMS];
  },

  async getUserHobbyState(email) {
    await delay(120);
    if (!email) return createEmptyUserState();
    const db = loadDb();
    const bucket = getUserBucket(db, email);
    return { ...bucket };
  },

  async reserveWorkshop(email, workshop, seats) {
    await delay(220);
    if (!email) throw new Error('Please sign in to reserve a workshop seat.');
    const db = loadDb();
    const key = email.trim().toLowerCase();
    const bucket = getUserBucket(db, key);

    const delta = db.workshopSeatAdjustments[workshop.id] || 0;
    const currentLeft = Math.max(0, workshop.seatsLeft + delta);
    if (currentLeft < seats) {
      throw new Error('Not enough seats remain for this workshop.');
    }

    const ref = `HOB-${Math.floor(10000 + Math.random() * 89999)}`;
    const registration = {
      id: `wreg-${Date.now()}`,
      bookingRef: ref,
      workshopId: workshop.id,
      title: workshop.title,
      category: workshop.category,
      host: workshop.host,
      dateISO: workshop.dateISO,
      dateLabel: workshop.dateLabel,
      time: workshop.time,
      duration: workshop.duration,
      location: workshop.location,
      format: workshop.format,
      seats,
      total: workshop.price * seats,
      status: 'Confirmed',
      createdAt: new Date().toISOString(),
    };

    db.workshopSeatAdjustments[workshop.id] = delta - seats;
    bucket.registrations = [registration, ...(bucket.registrations || [])];
    db.users[key] = bucket;
    saveDb(db);
    return { registration, userState: bucket };
  },

  async cancelWorkshopRegistration(email, registrationId) {
    await delay(180);
    if (!email) throw new Error('Session expired.');
    const db = loadDb();
    const key = email.trim().toLowerCase();
    const bucket = getUserBucket(db, key);

    const target = (bucket.registrations || []).find((r) => r.id === registrationId);
    if (target && target.status !== 'Cancelled') {
      const prevDelta = db.workshopSeatAdjustments[target.workshopId] || 0;
      db.workshopSeatAdjustments[target.workshopId] = prevDelta + (target.seats || 1);
    }
    bucket.registrations = (bucket.registrations || []).map((r) =>
      r.id === registrationId ? { ...r, status: 'Cancelled' } : r
    );
    db.users[key] = bucket;
    saveDb(db);
    return bucket;
  },

  async joinWaitlist(email, workshopId) {
    await delay(180);
    if (!email) throw new Error('Please sign in to join the waitlist.');
    const db = loadDb();
    const key = email.trim().toLowerCase();
    const bucket = getUserBucket(db, key);
    const list = bucket.waitlistedWorkshopIds || [];
    if (!list.includes(workshopId)) {
      bucket.waitlistedWorkshopIds = [workshopId, ...list];
    }
    db.users[key] = bucket;
    saveDb(db);
    return bucket;
  },

  async toggleClubMembership(email, clubId) {
    await delay(160);
    if (!email) throw new Error('Please sign in to join a club.');
    const db = loadDb();
    const key = email.trim().toLowerCase();
    const bucket = getUserBucket(db, key);
    const list = bucket.joinedClubIds || [];
    const joined = list.includes(clubId);
    bucket.joinedClubIds = joined
      ? list.filter((id) => id !== clubId)
      : [clubId, ...list];
    db.users[key] = bucket;
    saveDb(db);
    return { joined: !joined, userState: bucket };
  },

  async createClubRequest(email, userName, { name, category, description, schedule }) {
    await delay(240);
    if (!email) throw new Error('Please sign in to request a new club.');
    const db = loadDb();
    const key = email.trim().toLowerCase();
    const bucket = getUserBucket(db, key);

    const newClub = {
      id: `club-custom-${Date.now()}`,
      name: name.trim(),
      category,
      schedule: schedule.trim(),
      memberCount: 1,
      nextMeetup: schedule.trim(),
      location: 'Central Oakwood Library · Community Room',
      description: description.trim(),
      coverGradient: 'var(--area-gradient-sage)',
      membersPreview: [userName || 'You'],
      meetups: [
        {
          id: `mp-custom-${Date.now()}`,
          title: 'Kickoff Gathering & Tea',
          dateISO: new Date(Date.now() + 86400000 * 7).toISOString().slice(0, 10),
          dateLabel: new Date(Date.now() + 86400000 * 7).toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          }),
          time: '6:00 PM – 7:30 PM',
          location: 'Central Oakwood Library · Community Room',
          topic: 'Meet fellow members & plan our monthly rhythm',
          attendees: 1,
        },
      ],
      announcements: [
        {
          id: `ann-custom-${Date.now()}`,
          author: userName || 'Club Founder',
          role: 'Club Organizer · Pending Review',
          dateLabel: 'Just now',
          message: 'Club proposal submitted! Neighbors can already preview and RSVP.',
        },
      ],
      sharedBookIds: [],
      sharedProjects: [],
      isPendingApproval: true,
    };

    bucket.createdClubs = [newClub, ...(bucket.createdClubs || [])];
    bucket.joinedClubIds = [newClub.id, ...(bucket.joinedClubIds || [])];
    db.users[key] = bucket;
    saveDb(db);
    return { club: newClub, userState: bucket };
  },

  async postClubMessage(clubId, authorName, message) {
    await delay(140);
    const db = loadDb();
    const item = {
      id: `ann-${Date.now()}`,
      author: authorName || 'Member',
      role: 'Club Member',
      dateLabel: 'Just now',
      message: message.trim(),
    };
    db.clubAnnouncements[clubId] = [item, ...(db.clubAnnouncements[clubId] || [])];
    saveDb(db);
    return item;
  },

  async getTableAvailability(tableTypeId, dateStr, email) {
    await delay(260);
    const tableType =
      HOBBY_TABLE_TYPES.find((t) => t.id === tableTypeId) || HOBBY_TABLE_TYPES[0];
    const defaults = getDefaultBookedHours(`hobby-${tableType.id}`, dateStr);
    const db = loadDb();
    const bucket = email ? getUserBucket(db, email) : createEmptyUserState();
    const userHours = (bucket.tableBookings || [])
      .filter(
        (b) =>
          b.tableTypeId === tableType.id &&
          b.dateStr === dateStr &&
          b.status !== 'Cancelled'
      )
      .flatMap((b) =>
        Array.from({ length: b.duration }, (_, idx) => b.startHour + idx)
      );
    return Array.from(new Set([...defaults, ...userHours]));
  },

  async reserveHobbyTable(email, bookingPayload) {
    await delay(220);
    if (!email) throw new Error('Please sign in to confirm a hobby table reservation.');
    const db = loadDb();
    const key = email.trim().toLowerCase();
    const bucket = getUserBucket(db, key);

    const record = {
      id: `htb-${Date.now()}`,
      bookingRef: `TBL-${Math.floor(10000 + Math.random() * 89999)}`,
      ...bookingPayload,
      timeRange: `${formatHour(bookingPayload.startHour)} – ${formatHour(
        bookingPayload.startHour + bookingPayload.duration
      )}`,
      status: 'Confirmed',
      createdAt: new Date().toISOString(),
    };

    bucket.tableBookings = [record, ...(bucket.tableBookings || [])];
    db.users[key] = bucket;
    saveDb(db);
    return { booking: record, userState: bucket };
  },

  async cancelTableBooking(email, bookingId) {
    await delay(160);
    if (!email) throw new Error('Session expired.');
    const db = loadDb();
    const key = email.trim().toLowerCase();
    const bucket = getUserBucket(db, key);
    bucket.tableBookings = (bucket.tableBookings || []).map((b) =>
      b.id === bookingId ? { ...b, status: 'Cancelled' } : b
    );
    db.users[key] = bucket;
    saveDb(db);
    return bucket;
  },

  async toggleProjectLike(email, projectId) {
    await delay(100);
    if (!email) throw new Error('Please sign in to like projects.');
    const db = loadDb();
    const key = email.trim().toLowerCase();
    const bucket = getUserBucket(db, key);
    const list = bucket.likedProjectIds || [];
    const liked = list.includes(projectId);
    bucket.likedProjectIds = liked
      ? list.filter((id) => id !== projectId)
      : [projectId, ...list];
    db.users[key] = bucket;
    saveDb(db);
    return { liked: !liked, userState: bucket };
  },

  async submitShowcaseProject(email, authorName, { title, hobbyTag, description, imageUrl }) {
    await delay(240);
    if (!email) throw new Error('Please sign in to submit a project.');
    const db = loadDb();
    const key = email.trim().toLowerCase();
    const bucket = getUserBucket(db, key);

    const project = {
      id: `sc-user-${Date.now()}`,
      title: title.trim(),
      hobbyTag,
      author: authorName || 'AREA Member',
      description: description.trim(),
      imageUrl: imageUrl || '',
      coverGradient: 'var(--area-gradient-amber-soft)',
      likes: 1,
      aspect: 'medium',
      status: 'Pending review',
      createdAt: new Date().toISOString(),
    };

    bucket.userProjects = [project, ...(bucket.userProjects || [])];
    bucket.likedProjectIds = [project.id, ...(bucket.likedProjectIds || [])];
    db.users[key] = bucket;
    saveDb(db);
    return { project, userState: bucket };
  },
};

/**
 * Generates and downloads an .ics calendar invite for workshops or hobby tables.
 */
export function downloadCalendarEvent({ title, dateISO, startTimeLabel, durationHours = 2, location, description }) {
  const cleanDate = (dateISO || new Date().toISOString().slice(0, 10)).replace(/-/g, '');
  let startHour = 10;
  let startMin = 0;
  if (typeof startTimeLabel === 'number') {
    startHour = startTimeLabel;
  } else if (typeof startTimeLabel === 'string') {
    const match = startTimeLabel.match(/(\d+):(\d+)\s*(AM|PM)?/i);
    if (match) {
      startHour = Number(match[1]);
      startMin = Number(match[2]);
      const mer = (match[3] || '').toUpperCase();
      if (mer === 'PM' && startHour < 12) startHour += 12;
      if (mer === 'AM' && startHour === 12) startHour = 0;
    }
  }
  const endTotalMins = startHour * 60 + startMin + Math.round(durationHours * 60);
  const endHour = Math.floor(endTotalMins / 60) % 24;
  const endMin = endTotalMins % 60;

  const pad = (n) => String(n).padStart(2, '0');
  const dtStart = `${cleanDate}T${pad(startHour)}${pad(startMin)}00`;
  const dtEnd = `${cleanDate}T${pad(endHour)}${pad(endMin)}00`;

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//AREA BookHub//Hobby Hub//EN',
    'BEGIN:VEVENT',
    `UID:area-${Date.now()}@area.library`,
    `DTSTAMP:${cleanDate}T090000`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:${title.replace(/\n/g, ' ')}`,
    `LOCATION:${(location || 'AREA Hobby Hub').replace(/\n/g, ' ')}`,
    `DESCRIPTION:${(description || 'Reserved via AREA Hobby Hub').replace(/\n/g, ' ')}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
