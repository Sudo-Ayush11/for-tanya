/**
 * Application Entry Point (ES Module)
 * Initializes all modules on DOMContentLoaded
 */

import { initLenis } from './lenis-setup.js';
import { initStarfield, initFireworks } from './stars-particles.js';
import { initIntroSequence } from './intro.js';
import { initCursorGlow } from './cursor-glow.js';
import { initMusicPlayer } from './music-player.js';
import { initRelationshipCounter } from './counter.js';
import { initSecretHeart } from './secret-heart.js';
import { initLightbox } from './lightbox.js';
import { initImageLoader } from './image-loader.js';
import { initGSAPAnimations } from './gsap-animations.js';
import { initProposalSection } from './proposal.js';

document.addEventListener('DOMContentLoaded', async () => {
    initLenis();
    initStarfield();
    initFireworks();
    initCursorGlow();

    const player = initMusicPlayer();

    initIntroSequence(() => {
        if (player && player.play) player.play();
    });

    const lightbox = initLightbox();

    await initImageLoader((galleryItems) => {
        document.querySelectorAll('.polaroid-card').forEach((card) => {
            card.addEventListener('click', () => {
                const idx = parseInt(card.dataset.index, 10);
                if (lightbox && lightbox.open) {
                    lightbox.open(galleryItems, idx);
                }
            });
        });
    });

    initRelationshipCounter();
    initSecretHeart();
    initProposalSection();
    initGSAPAnimations();

    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            const targetEl = document.querySelector(targetId);
            if (targetEl) {
                if (window.lenisInstance) {
                    window.lenisInstance.scrollTo(targetEl);
                } else {
                    targetEl.scrollIntoView({ behavior: 'smooth' });
                }
            }
        });
    });
});
