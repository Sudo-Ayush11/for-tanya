/**
 * Lenis Smooth Scroll Setup & GSAP ScrollTrigger Synchronization
 */

export function initLenis() {
    if (typeof Lenis === 'undefined') {
        console.warn('Lenis library not loaded, falling back to standard scroll.');
        return null;
    }

    const lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        direction: 'vertical',
        gestureDirection: 'vertical',
        smoothTouch: false,
        touchMultiplier: 2
    });

    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        lenis.on('scroll', ScrollTrigger.update);

        gsap.ticker.add((time) => {
            lenis.raf(time * 1000);
        });

        gsap.ticker.lagSmoothing(0);
    } else {
        function raf(time) {
            lenis.raf(time);
            requestAnimationFrame(raf);
        }
        requestAnimationFrame(raf);
    }

    window.lenisInstance = lenis;
    return lenis;
}
