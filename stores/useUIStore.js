import { create } from 'zustand';

const useUIStore = create((set) => ({
    isTabBarVisible: true,
    setTabBarVisible: (visible) => set({ isTabBarVisible: visible }),
    isNavBarVisible: true,
    setNavBarVisible: (visible) => set({ isNavBarVisible: visible }),
}));

export default useUIStore;
