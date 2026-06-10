import { create } from "zustand";
import { apiFetch } from "../src/services/api";

const useAdminStore = create((set, get) => ({
  // State
  pendingVerifications: [],
  approvedVerifications: [],
  rejectedVerifications: [],
  reportedPosts: [],
  resolvedReports: [],
  safetyReports: [],
  analytics: {
    totalUsers: 0,
    verifiedUsers: 0,
    pendingVerifications: 0,
    reportedPosts: 0,
    safetyReports: 0,
    activeReports: 0,
  },
  isLoading: false,
  error: null,

  // Actions
  fetchDashboardData: async () => {
    console.log("useAdminStore: fetchDashboardData called");
    set({ isLoading: true, error: null });
    try {
      const [statsRes, verificationsRes, reportsRes, safetyRes] = await Promise.all([
        apiFetch("/admin/stats"),
        apiFetch("/admin/verifications/pending"),
        apiFetch("/admin/reports"),
        apiFetch("/admin/safety-reports"),
      ]);

      if (statsRes.ok && verificationsRes.ok && reportsRes.ok && safetyRes.ok) {
        set({
          analytics: statsRes.data,
          pendingVerifications: verificationsRes.data,
          reportedPosts: reportsRes.data,
          safetyReports: safetyRes.data,
          isLoading: false,
        });
      } else {
        console.error("Failed to fetch some dashboard data");
        set({ error: "Failed to load dashboard data", isLoading: false });
      }
    } catch (error) {
      console.error("Failed to fetch admin dashboard data:", error);
      set({ error: "Failed to load dashboard data", isLoading: false });
    }
  },

  approveVerification: async (userId) => {
    try {
      const res = await apiFetch(`/admin/verifications/${userId}/approve`, { method: "POST" });
      if (!res.ok) throw new Error("Failed to approve");

      // Optimistic update
      set((state) => ({
        pendingVerifications: state.pendingVerifications.filter((v) => v.id !== userId),
        analytics: {
          ...state.analytics,
          verifiedUsers: state.analytics.verifiedUsers + 1,
          pendingVerifications: Math.max(0, state.analytics.pendingVerifications - 1),
        },
      }));
    } catch (error) {
      console.error("Failed to approve verification:", error);
      // Ideally show error toast
    }
  },

  rejectVerification: async (userId, reason) => {
    try {
      const res = await apiFetch(`/admin/verifications/${userId}/reject`, {
        method: "POST",
        body: JSON.stringify({ reason })
      });
      if (!res.ok) throw new Error("Failed to reject");

      set((state) => ({
        pendingVerifications: state.pendingVerifications.filter((v) => v.id !== userId),
        analytics: {
          ...state.analytics,
          pendingVerifications: Math.max(0, state.analytics.pendingVerifications - 1),
        },
      }));
    } catch (error) {
      console.error("Failed to reject verification:", error);
    }
  },

  resolveReport: async (reportId, action) => {
    try {
      const res = await apiFetch(`/admin/reports/${reportId}/resolve`, {
        method: "POST",
        body: JSON.stringify({ action })
      });
      if (!res.ok) throw new Error("Failed to resolve");

      set((state) => ({
        reportedPosts: state.reportedPosts.filter((r) => r.id !== reportId),
        analytics: {
          ...state.analytics,
          reportedPosts: Math.max(0, state.analytics.reportedPosts - 1),
          activeReports: Math.max(0, state.analytics.activeReports - 1),
        },
      }));
    } catch (error) {
      console.error("Failed to resolve report:", error);
    }
  },

  updateSafetyReport: async (reportId, status) => {
    try {
      const res = await apiFetch(`/admin/safety-reports/${reportId}/update`, {
        method: "POST",
        body: JSON.stringify({ status })
      });
      if (!res.ok) throw new Error("Failed to update safety report");

      set((state) => ({
        safetyReports: state.safetyReports.map((r) =>
          r.id === reportId ? { ...r, status: status.toUpperCase() } : r
        ),
      }));

      // If resolved, maybe remove from active count? 
      // For now keeping logic simple
    } catch (error) {
      console.error("Failed to update safety report:", error);
    }
  },
}));

export default useAdminStore;
