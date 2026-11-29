import { useState, useEffect, useRef } from 'react';

export function useScrollPosition(threshold: number = 420) {
  const scrollYRef = useRef(0);
  const [isPastThreshold, setIsPastThreshold] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkDimensions = () => {
      const mobile = window.innerWidth < 1024;
      setIsMobile(prev => (prev !== mobile ? mobile : prev));
    };

    checkDimensions();
    window.addEventListener('resize', checkDimensions);

    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const currentScrollY = window.scrollY || window.pageYOffset || 0;
          scrollYRef.current = currentScrollY;
          const past = currentScrollY > threshold;
          setIsPastThreshold(prev => (prev !== past ? past : prev));
          ticking = false;
        });
        ticking = true;
      }
    };

    // Initial check
    handleScroll();

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', checkDimensions);
    };
  }, [threshold]);

  return { scrollY: scrollYRef.current, isPastThreshold, isMobile };
}
