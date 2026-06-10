import { create } from "zustand";
import { apiFetch } from "../src/services/api";

const useVerificationStore = create((set, get) => ({
  verificationStep: 0,
  userData: {
    email: "",
    enrollmentNumber: "",
    fullName: "",
    course: "",
    year: "",
    hostel: "",
    phoneNumber: "",
    idImage: null,
    selfieImage: null,
    // New Profile Fields
    handle: "@student",
    bio: "Student at Rishihood University 🎓 | Tech Enthusiast 💻",
    website: "rishihood.edu.in",
    joinDate: "Joined September 2023",
    following: 89,
    followers: 245,
    bannerImage: "https://images.unsplash.com/photo-1557683316-973673baf926?w=800&q=80", // Default banner
  },

  fetchUser: async () => {
    try {
      const res = await apiFetch("/users/me");
      if (res.ok) {
        const user = res.data;
        set({
          userData: {
            id: user.id,
            email: user.email,
            enrollmentNumber: user.enrollmentNumber,
            fullName: user.name,
            course: user.course,
            year: user.year,
            hostel: user.hostel,
            phoneNumber: "", // Backend might not have this yet
            interests: user.interests,
            privacy: user.privacySettings ? JSON.parse(user.privacySettings) : {},
            // Map new fields or use defaults if not present
            handle: user.handle || `@${user.name ? user.name.replace(/\s+/g, '').toLowerCase() : 'student'}`,
            bio: user.bio || "Student at Rishihood University 🎓 | Tech Enthusiast 💻",
            website: user.website || "rishihood.edu.in",
            joinDate: user.joinDate || "Joined September 2023",
            following: user.following || 89,
            followers: user.followers || 245,
            bannerImage: user.bannerImage || "https://images.unsplash.com/photo-1557683316-973673baf926?w=800&q=80",
            profileImage: user.avatar, // Map avatar to profileImage
            roomNumber: user.roomNumber || "",
          },
          verificationStatus: user.verificationStatus ? user.verificationStatus.toLowerCase() : (user.isVerified ? "approved" : "not_started"),
        });
      }
    } catch (err) {
      console.error("Failed to fetch user", err);
    }
  },
  verificationStatus: "not_started",
  verificationMessage: "",

  updateStep: (step) => set({ verificationStep: step }),

  updateUserData: async (data) => {
    // 1. Optimistic Update
    set((state) => ({
      userData: { ...state.userData, ...data },
    }));

    // 2. Persist to Backend
    try {
      // Map frontend keys to backend keys if needed
      const payload = { ...data };
      if (data.fullName) payload.name = data.fullName; // Backend uses 'name'

      const res = await apiFetch("/users/me", {
        method: "PUT",
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        console.error("Failed to save profile", res.data);
        // Optional: Revert state or show toast
      }
    } catch (err) {
      console.error("Error saving profile", err);
    }
  },

  submitVerification: async () => {
    try {
      console.log("Submitting verification request...");
      const res = await apiFetch("/users/me/verify", { method: "POST" });
      console.log("Verification response:", res);
      if (res.ok) {
        set({
          verificationStatus: "pending",
          verificationMessage:
            "Your verification request has been submitted. Faculty will review it within 24 hours.",
        });
        return { success: true, message: "Verification submitted successfully" };
      } else {
        console.error("Verification failed with status:", res.status, res.data);
        return { success: false, message: "Failed to submit verification" };
      }
    } catch (err) {
      console.error("Verification error", err);
      return { success: false, message: "Error submitting verification" };
    }
  },

  resetVerification: () =>
    set({
      verificationStep: 0,
      userData: {
        email: "",
        enrollmentNumber: "",
        fullName: "",
        course: "",
        year: "",
        hostel: "",
        phoneNumber: "",
        idImage: null,
        selfieImage: null,
      },
      verificationStatus: "not_started",
      verificationMessage: "",
    }),

  approveVerification: (userId) => {
    set({
      verificationStatus: "approved",
      verificationMessage: "Your account has been verified successfully!",
    });
  },

  rejectVerification: (userId, reason) => {
    set({
      verificationStatus: "rejected",
      verificationMessage: `Verification rejected: ${reason}`,
    });
  },
}));

export default useVerificationStore;
