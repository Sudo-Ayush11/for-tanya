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

    const tl = gsap.timeline();

    if (typeof gsap !== 'undefined') {
        tl.to(step1, { opacity: 1, duration: 1.5, ease: 'power2.out' })
          .to(step1, { opacity: 0, duration: 1, ease: 'power2.in', delay: 1.8 })
          .to(step2, { opacity: 1, duration: 1.5, ease: 'power2.out' })
          .to(step2, { opacity: 0, duration: 1, ease: 'power2.in', delay: 1.8 })
          .to(constellation, { opacity: 1, scale: 1, duration: 1.2, ease: 'back.out(1.7)' })
          .to('.constellation-path', { strokeDashoffset: 0, duration: 2, ease: 'power2.inOut' }, '-=0.8')
          .to(titleWrapper, { opacity: 1, y: 0, duration: 1, ease: 'power3.out' }, '-=0.5');
    }

    ctaBtn.addEventListener('click', () => {
        if (typeof onCompleteAudioStart === 'function') {
            onCompleteAudioStart();
        }

        Storage.setVisited();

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
    });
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
