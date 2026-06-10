import { useRef } from 'react';
import useUIStore from '../stores/useUIStore';

const useScrollAnimation = () => {
    const { isTabBarVisible, setTabBarVisible, isNavBarVisible, setNavBarVisible } = useUIStore();
    const lastScrollY = useRef(0);

    // Scroll Handler
    const handleScroll = (event) => {
        const currentScrollY = event.nativeEvent.contentOffset.y;
        const dy = currentScrollY - lastScrollY.current;

        // At the top - always show both
        if (currentScrollY <= 0) {
            if (!isTabBarVisible) setTabBarVisible(true);
            if (!isNavBarVisible) setNavBarVisible(true);
        }
        // Scrolling down - hide both
        else if (dy > 10 && currentScrollY > 50) {
            if (isTabBarVisible) setTabBarVisible(false);
            if (isNavBarVisible) setNavBarVisible(false);
        }
        // Scrolling up - show both
        else if (dy < -10) {
            if (!isTabBarVisible) setTabBarVisible(true);
            if (!isNavBarVisible) setNavBarVisible(true);
        }

        lastScrollY.current = currentScrollY;
    };

    return {
        handleScroll,
    };
};

export default useScrollAnimation;
