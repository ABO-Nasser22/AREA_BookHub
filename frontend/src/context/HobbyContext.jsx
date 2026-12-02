import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { hobbyService } from '../services/hobbyService';
import { useAuth } from './AuthContext';

const HobbyContext = createContext(null);

export function HobbyProvider({ children }) {
  const { user } = useAuth();
  const [workshops, setWorkshops] = useState([]);
  const [clubs, setClubs] = useState([]);
  const [showcaseProjects, setShowcaseProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [userState, setUserState] = useState({
    registrations: [],
    waitlistedWorkshopIds: [],
    joinedClubIds: [],
    createdClubs: [],
    tableBookings: [],
    likedProjectIds: [],
    userProjects: [],
  });

  const loadAll = useCallback(
    async ({ simulateError = false } = {}) => {
      setLoading(true);
      setError('');
      try {
        const [ws, cl, sc, us] = await Promise.all([
          hobbyService.getWorkshops({ simulateError }),
          hobbyService.getClubs({ simulateError }),
          hobbyService.getShowcaseProjects({ simulateError }),
          hobbyService.getUserHobbyState(user?.email),
        ]);
        setWorkshops(ws);
        setClubs(cl);
        setShowcaseProjects(sc);
        setUserState(us);
      } catch (err) {
        setError(err.message || 'Unable to load Hobby Hub right now.');
      } finally {
        setLoading(false);
      }
    },
    [user?.email]
  );

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const reserveWorkshop = useCallback(
    async (workshop, seats) => {
      const res = await hobbyService.reserveWorkshop(user?.email, workshop, seats);
      setUserState(res.userState);
      const refreshed = await hobbyService.getWorkshops();
      setWorkshops(refreshed);
      return res.registration;
    },
    [user?.email]
  );

  const cancelWorkshopRegistration = useCallback(
    async (registrationId) => {
      const next = await hobbyService.cancelWorkshopRegistration(
        user?.email,
        registrationId
      );
      setUserState(next);
      const refreshed = await hobbyService.getWorkshops();
      setWorkshops(refreshed);
    },
    [user?.email]
  );

  const joinWaitlist = useCallback(
    async (workshopId) => {
      const next = await hobbyService.joinWaitlist(user?.email, workshopId);
      setUserState(next);
    },
    [user?.email]
  );

  const toggleClubMembership = useCallback(
    async (clubId) => {
      const res = await hobbyService.toggleClubMembership(user?.email, clubId);
      setUserState(res.userState);
      return res.joined;
    },
    [user?.email]
  );

  const createClubRequest = useCallback(
    async (payload) => {
      const res = await hobbyService.createClubRequest(
        user?.email,
        user?.name,
        payload
      );
      setUserState(res.userState);
      const refreshedClubs = await hobbyService.getClubs();
      setClubs(refreshedClubs);
      return res.club;
    },
    [user?.email, user?.name]
  );

  const postClubMessage = useCallback(
    async (clubId, message) => {
      const item = await hobbyService.postClubMessage(clubId, user?.name, message);
      const refreshedClubs = await hobbyService.getClubs();
      setClubs(refreshedClubs);
      return item;
    },
    [user?.name]
  );

  const reserveHobbyTable = useCallback(
    async (bookingPayload) => {
      const res = await hobbyService.reserveHobbyTable(user?.email, bookingPayload);
      setUserState(res.userState);
      return res.booking;
    },
    [user?.email]
  );

  const cancelTableBooking = useCallback(
    async (bookingId) => {
      const next = await hobbyService.cancelTableBooking(user?.email, bookingId);
      setUserState(next);
    },
    [user?.email]
  );

  const toggleProjectLike = useCallback(
    async (projectId) => {
      const res = await hobbyService.toggleProjectLike(user?.email, projectId);
      setUserState(res.userState);
      return res.liked;
    },
    [user?.email]
  );

  const submitShowcaseProject = useCallback(
    async (payload) => {
      const res = await hobbyService.submitShowcaseProject(
        user?.email,
        user?.name,
        payload
      );
      setUserState(res.userState);
      const refreshed = await hobbyService.getShowcaseProjects();
      setShowcaseProjects(refreshed);
      return res.project;
    },
    [user?.email, user?.name]
  );

  return (
    <HobbyContext.Provider
      value={{
        workshops,
        clubs,
        showcaseProjects,
        loading,
        error,
        registrations: userState.registrations || [],
        waitlistedWorkshopIds: userState.waitlistedWorkshopIds || [],
        joinedClubIds: userState.joinedClubIds || [],
        createdClubs: userState.createdClubs || [],
        tableBookings: userState.tableBookings || [],
        likedProjectIds: userState.likedProjectIds || [],
        refreshHobbyHub: loadAll,
        reserveWorkshop,
        cancelWorkshopRegistration,
        joinWaitlist,
        toggleClubMembership,
        createClubRequest,
        postClubMessage,
        reserveHobbyTable,
        cancelTableBooking,
        toggleProjectLike,
        submitShowcaseProject,
      }}
    >
      {children}
    </HobbyContext.Provider>
  );
}

export function useHobby() {
  const ctx = useContext(HobbyContext);
  if (!ctx) {
    throw new Error('useHobby must be used inside HobbyProvider');
  }
  return ctx;
}
