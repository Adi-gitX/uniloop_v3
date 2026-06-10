import { create } from "zustand";
import { apiFetch } from "../src/services/api";

const useGroupsStore = create((set, get) => ({
    groups: [],
    loading: false,
    error: null,

    fetchGroups: async () => {
        set({ loading: true, error: null });
        try {
            const res = await apiFetch("/groups");
            if (res.ok) {
                const groups = (res.data || []).map(g => ({
                    id: g.id,
                    name: g.name,
                    members: g._count ? g._count.members : 0,
                    description: g.description,
                    category: "Academic", // Default or fetch from backend if available
                }));
                set({ groups });
            } else {
                throw new Error("Failed to fetch groups");
            }
        } catch (err) {
            set({ error: err.message });
        } finally {
            set({ loading: false });
        }
    },

    joinGroup: async (groupId) => {
        try {
            const res = await apiFetch(`/groups/${groupId}/join`, { method: "POST" });
            if (res.ok) {
                get().fetchGroups(); // Refresh to update member count
                return { success: true };
            }
        } catch (err) {
            console.error(err);
            return { success: false };
        }
    },
}));

export default useGroupsStore;
