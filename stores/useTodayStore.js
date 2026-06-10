import { create } from "zustand";
import { apiFetch } from "../src/services/api";

const useTodayStore = create((set, get) => ({
  messMenu: {
    breakfast: [],
    lunch: [],
    snacks: [],
    dinner: [],
  },
  messMenuDate: null,
  loadingMessMenu: false,
  messMenuError: null,
  messMenuTimings: {},

  todaysEvents: [],
  loadingEvents: false,

  todaysClasses: [],
  loadingClasses: false,
  classesError: null,

  attendance: {
    percentage: 0,
    total: 0,
    attended: 0,
    status: "Good"
  },
  loadingAttendance: false,
  attendanceError: null,

  lectureHistory: [],
  loadingLectureHistory: false,
  lectureHistoryError: null,

  yearCountdown: {
    daysLeft: 45,
    message: "Midterms in 3 weeks!",
    actionText: "Check out study resources",
  },

  fetchMessMenu: async (date) => {
    set({ loadingMessMenu: true, messMenuError: null });
    try {
      // Call our backend
      const res = await apiFetch(`/menu?date=${date}`);
      if (!res.ok) throw new Error("Failed to fetch menu");

      const items = res.data || [];

      // Group by category
      const newMenu = {
        breakfast: items.filter(i => i.category.toLowerCase() === 'breakfast'),
        lunch: items.filter(i => i.category.toLowerCase() === 'lunch'),
        snacks: items.filter(i => i.category.toLowerCase() === 'snacks'),
        dinner: items.filter(i => i.category.toLowerCase() === 'dinner'),
      };

      set({
        messMenu: newMenu,
        messMenuDate: date,
        loadingMessMenu: false,
      });
      return { success: true };
    } catch (err) {
      set({ loadingMessMenu: false, messMenuError: err.message });
      return { success: false, error: err.message };
    }
  },

  fetchEvents: async () => {
    set({ loadingEvents: true });
    try {
      const res = await apiFetch("/events");
      if (res.ok) {
        const events = (res.data || []).map(e => ({
          id: e.id,
          title: e.title,
          time: new Date(e.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          location: e.location,
          description: e.description,
          category: e.category,
          attendees: e.rsvps ? e.rsvps.length : 0,
        }));
        set({ todaysEvents: events });
      }
    } catch (err) {
      console.error(err);
    } finally {
      set({ loadingEvents: false });
    }
  },

  fetchClasses: async (date) => {
    set({ loadingClasses: true, classesError: null });
    try {
      const dateStr = date || new Date().toISOString().split('T')[0];
      console.log('[Store] Fetching classes for date:', dateStr);

      const res = await apiFetch(`/classes?date=${dateStr}`);
      console.log('[Store] Classes API response:', { ok: res.ok, status: res.status, dataLength: res.data?.length });

      if (!res.ok) {
        console.error('[Store] Classes API error:', res.status, res.data);
        throw new Error("Failed to fetch classes");
      }

      const classes = (res.data || []).map(cls => ({
        id: cls.id,
        courseName: cls.courseName,
        fullTitle: cls.fullTitle,
        roomNumber: cls.roomNumber,
        startTime: new Date(cls.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        endTime: new Date(cls.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        timeRange: `${new Date(cls.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - ${new Date(cls.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
        instructorName: cls.instructorName,
        isOffline: cls.isOffline,
        topics: cls.topics,
        status: cls.status,
        rawStartTime: cls.startTime,
      }));

      console.log('[Store] Transformed classes:', classes.length);
      set({ todaysClasses: classes, loadingClasses: false });
      return { success: true };
    } catch (err) {
      set({ loadingClasses: false, classesError: err.message });
      console.error("Classes fetch error:", err);
      return { success: false, error: err.message };
    }
  },

  fetchAttendance: async () => {
    set({ loadingAttendance: true, attendanceError: null });
    try {
      console.log('[Store] Fetching attendance data');

      const res = await apiFetch('/attendance');
      console.log('[Store] Attendance API response:', { ok: res.ok, status: res.status });

      if (!res.ok) {
        console.error('[Store] Attendance API error:', res.status, res.data);
        throw new Error("Failed to fetch attendance");
      }

      const data = res.data || {};
      const attendance = {
        percentage: data.attendancePercentage || 0,
        total: data.totalLectures || 0,
        attended: data.attendedLectures || 0,
        status: data.status || "Good"
      };

      console.log('[Store] Attendance:', attendance);
      set({ attendance, loadingAttendance: false });
      return { success: true };
    } catch (err) {
      set({ loadingAttendance: false, attendanceError: err.message });
      console.error("Attendance fetch error:", err);
      return { success: false, error: err.message };
    }
  },

  fetchLectureHistory: async () => {
    set({ loadingLectureHistory: true, lectureHistoryError: null });
    try {
      console.log('[Store] Fetching lecture history');

      const res = await apiFetch('/attendance/lectures?limit=100');
      console.log('[Store] Lecture history API response:', { ok: res.ok, status: res.status });

      if (!res.ok) {
        console.error('[Store] Lecture history API error:', res.status, res.data);
        throw new Error("Failed to fetch lecture history");
      }

      const lectures = (res.data.lectures || []).map(lecture => ({
        id: lecture.id,
        title: lecture.title,
        courseName: lecture.courseName,
        date: new Date(lecture.startTime).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        time: new Date(lecture.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        attended: lecture.attended,
        watched: lecture.watched,
      }));

      console.log('[Store] Lecture history:', lectures.length);
      set({ lectureHistory: lectures, loadingLectureHistory: false });
      return { success: true };
    } catch (err) {
      set({ loadingLectureHistory: false, lectureHistoryError: err.message });
      console.error("Lecture history fetch error:", err);
      return { success: false, error: err.message };
    }
  },

  rateMenuItem: async (mealType, itemIndex, rating) => {
    const menu = get().messMenu;
    const item = menu[mealType][itemIndex];
    if (!item || !item.id) return;

    // Optimistic update
    const oldMenu = { ...menu };

    // Update local state
    const newMenu = { ...menu };
    newMenu[mealType] = [...newMenu[mealType]];
    newMenu[mealType][itemIndex] = {
      ...item,
      rating: (item.rating * item.ratingCount + rating) / (item.ratingCount + 1),
      ratingCount: (item.ratingCount || 0) + 1
    };
    set({ messMenu: newMenu });

    try {
      await apiFetch(`/menu/${item.id}/rate`, {
        method: "POST",
        body: JSON.stringify({ rating }),
      });
    } catch (err) {
      // Revert on error
      set({ messMenu: oldMenu });
    }
  },

  upcomingTests: [
    { id: 1, subject: "Data Structures", code: "CS201", date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(), type: "Midterm" },
    { id: 2, subject: "Digital Logic", code: "EC204", date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), type: "Quiz" },
    { id: 3, subject: "Linear Algebra", code: "MA102", date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(), type: "Final" },
  ],

  fetchUpcomingTests: async () => {
    // Mock implementation for now
    // In real app, fetch from API
  },

  rsvpEvent: async (eventId) => {
    try {
      await apiFetch(`/events/${eventId}/rsvp`, {
        method: "POST",
        body: JSON.stringify({ status: "GOING" }),
      });
      // Refresh events to get new count
      get().fetchEvents();
    } catch (err) {
      console.error(err);
    }
  },
}));

export default useTodayStore;
