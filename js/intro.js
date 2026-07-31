/**
 * Intro Sequence Module
 * Handles GSAP timeline for sequential intro text, constellation drawing, and gesture tap
 */

import { Storage } from './storage.js';

export function initIntroSequence(onCompleteAudioStart) {
    const introSection = document.getElementById('intro');
    const step1 = document.getElementById('introStep1');
    const step2 = document.getElementById('introStep2');
    const constellation = document.querySelector('.constellation-wrapper');
    const titleWrapper = document.querySelector('.intro-title-wrapper');
    const ctaBtn = document.getElementById('introCtaBtn');

    if (!introSection) return;

    document.body.style.overflow = 'hidden';

    const isReturning = Storage.isVisited();

    if (isReturning) {
        showWelcomeToast();
    }

    // Helper function to exit intro safely
    function exitIntro() {
        if (typeof onCompleteAudioStart === 'function') {
            onCompleteAudioStart();
        }

        Storage.setVisited();

        if (typeof gsap !== 'undefined') {
            gsap.to(introSection, {
                opacity: 0,
                duration: 1,
                ease: 'power3.inOut',
                onComplete: () => {
                    introSection.style.display = 'none';
                    document.body.style.overflow = '';
                    const heroBg = document.querySelector('.hero-bg-wrapper');
                    if (heroBg) heroBg.classList.add('kenburns');
                }
            });
        } else {
            // Fallback if GSAP is not available
            introSection.style.display = 'none';
            document.body.style.overflow = '';
            const heroBg = document.querySelector('.hero-bg-wrapper');
            if (heroBg) heroBg.classList.add('kenburns');
        }
    }

    // Create and play timeline with error handling
    if (typeof gsap !== 'undefined') {
        try {
            const tl = gsap.timeline();
            
            tl.to(step1, { opacity: 1, duration: 1.5, ease: 'power2.out' })
              .to(step1, { opacity: 0, duration: 1, ease: 'power2.in', delay: 1.8 })
              .to(step2, { opacity: 1, duration: 1.5, ease: 'power2.out' })
              .to(step2, { opacity: 0, duration: 1, ease: 'power2.in', delay: 1.8 })
              .to(constellation, { opacity: 1, scale: 1, duration: 1.2, ease: 'back.out(1.7)' })
              .to('.constellation-path', { strokeDashoffset: 0, duration: 2, ease: 'power2.inOut' }, '-=0.8')
              .to(titleWrapper, { opacity: 1, y: 0, duration: 1, ease: 'power3.out' }, '-=0.5');

            // Safety timeout: if intro takes too long, allow manual skip
            const timeoutId = setTimeout(() => {
                console.warn('Intro animation timeout - allowing manual progression');
                ctaBtn.style.pointerEvents = 'auto';
            }, 15000); // 15 seconds max

            tl.eventCallback('onComplete', () => {
                clearTimeout(timeoutId);
                ctaBtn.style.pointerEvents = 'auto';
            });
        } catch (error) {
            console.error('Error in intro timeline:', error);
            // Allow button to work even if animation fails
            ctaBtn.style.pointerEvents = 'auto';
        }
    } else {
        console.warn('GSAP not loaded, skipping intro animations');
        // Show all elements immediately if GSAP isn't available
        step1.style.opacity = '0';
        step2.style.opacity = '0';
        constellation.style.opacity = '1';
        constellation.style.scale = '1';
        titleWrapper.style.opacity = '1';
        titleWrapper.style.transform = 'translateY(0)';
    }

    // Button click handler
    ctaBtn.addEventListener('click', exitIntro);

    // Keyboard shortcut to skip intro (Escape key)
    const handleKeyDown = (e) => {
        if (e.key === 'Escape' && introSection.style.display !== 'none') {
            exitIntro();
            document.removeEventListener('keydown', handleKeyDown);
        }
    };
    document.addEventListener('keydown', handleKeyDown);
}

function showWelcomeToast() {
    const toast = document.createElement('div');
    toast.className = 'welcome-toast';
    toast.innerHTML = `<i class="ri-heart-3-fill" style="color: var(--accent-pink);"></i> Welcome back, Tanya ❤️`;
    document.body.appendChild(toast);

    setTimeout(() => {
        toast.classList.add('hide');
        setTimeout(() => toast.remove(), 500);
    }, 3500);
}
