/**
 * GSAP ScrollTrigger Animations & Interactive Effects
 */

import { Storage } from './storage.js';

export function initGSAPAnimations() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
        console.warn('GSAP or ScrollTrigger not loaded.');
        return;
    }

    gsap.registerPlugin(ScrollTrigger);

    const timelineProgress = document.getElementById('timelineProgressLine');
    if (timelineProgress) {
        gsap.to(timelineProgress, {
            height: '100%',
            ease: 'none',
            scrollTrigger: {
                trigger: '#story',
                start: 'top 60%',
                end: 'bottom 80%',
                scrub: 0.5
            }
        });
    }

    const timelineItems = document.querySelectorAll('.timeline-item');
    timelineItems.forEach((item) => {
        ScrollTrigger.create({
            trigger: item,
            start: 'top 70%',
            end: 'bottom 30%',
            onEnter: () => item.classList.add('active'),
            onLeaveBack: () => item.classList.remove('active')
        });
    });

    ScrollTrigger.batch('.memory-card', {
        start: 'top 85%',
        onEnter: (batch) => {
            gsap.fromTo(batch, 
                { opacity: 0, y: 40, scale: 0.95 },
                { opacity: 1, y: 0, scale: 1, duration: 0.8, stagger: 0.15, ease: 'power3.out' }
            );
        },
        once: true
    });

    ScrollTrigger.batch('.polaroid-card', {
        start: 'top 90%',
        onEnter: (batch) => {
            gsap.fromTo(batch,
                { opacity: 0, y: 50 },
                { opacity: 1, y: 0, duration: 0.7, stagger: 0.12, ease: 'power3.out' }
            );
        },
        once: true
    });

    const futureCards = document.querySelectorAll('.future-card');
    if (window.matchMedia('(pointer: fine)').matches) {
        futureCards.forEach(card => {
            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                const centerX = rect.width / 2;
                const centerY = rect.height / 2;

                const rotateX = ((y - centerY) / centerY) * -12;
                const rotateY = ((x - centerX) / centerX) * 12;

                card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.03, 1.03, 1.03)`;
            });

            card.addEventListener('mouseleave', () => {
                card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
            });
        });
    }

    const backToTopBtn = document.getElementById('backToTopBtn');
    if (backToTopBtn) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 500) {
                backToTopBtn.classList.add('visible');
            } else {
                backToTopBtn.classList.remove('visible');
            }
        });

        backToTopBtn.addEventListener('click', () => {
            if (window.lenisInstance) {
                window.lenisInstance.scrollTo(0);
            } else {
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        });
    }

    initLetterEnvelopes();
}

function initLetterEnvelopes() {
    const cards = document.querySelectorAll('.envelope-card');
    const modal = document.getElementById('letterModal');
    const modalTitle = document.getElementById('letterModalTitle');
    const modalBody = document.getElementById('letterModalBody');
    const closeBtn = document.getElementById('letterModalClose');

    if (!cards.length || !modal) return;

    const messages = {
        '1': {
            title: "When You're Sad... ❤️",
            text: `Hey my love,\n\nIf you're reading this right now, I want you to take a deep breath. Remember that whatever is making you feel down is only temporary, but how much I care about you is permanent.\n\nYou don't have to carry everything on your shoulders alone. I'm right here with you, always ready to listen, hug you tight, or just sit quietly beside you until things feel better.\n\nYou make my life brighter every single day. I love you so much!`
        },
        '2': {
            title: "When You Miss Me... 💖",
            text: `My dearest Tanya,\n\nWhenever you miss me, just pause for a second and close your eyes. Know that I'm probably thinking about you at this exact same moment.\n\nDistance or time doesn't change a thing. You're always in my thoughts, in my heart, and in every favorite memory I have.\n\nCan't wait until I get to hold your hand again soon!`
        },
        '3': {
            title: "When You Can't Sleep... 🌙",
            text: `Late nights can feel so quiet, but I hope reading this brings you a little warmth and comfort.\n\nDon't worry about tomorrow or anything stressing your mind right now. Wrap yourself warm, close your eyes, and think of our happiest moments together.\n\nSweet dreams, my sweet girl. I'll see you in the morning ❤️`
        },
        '4': {
            title: "When You Need A Smile... ✨",
            text: `Quick reminder for the most beautiful girl:\n\n1. Your smile is literally my favorite thing in the world.\n2. You are smarter, stronger, and more amazing than you give yourself credit for.\n3. I am the luckiest guy alive because I get to call you mine.\n\nNow put that gorgeous smile on your face! 😊`
        }
    };

    const opened = Storage.getOpenedLetters();
    cards.forEach(card => {
        const id = card.dataset.id;
        if (opened.includes(id)) {
            card.classList.add('opened');
        }

        card.addEventListener('click', () => {
            const data = messages[id];
            if (!data) return;

            modalTitle.textContent = data.title;
            modalBody.textContent = data.text;
            modal.classList.add('open');
            document.body.style.overflow = 'hidden';

            card.classList.add('opened');
            Storage.markLetterOpened(id);
        });
    });

    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            modal.classList.remove('open');
            document.body.style.overflow = '';
        });
    }

    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.remove('open');
            document.body.style.overflow = '';
        }
    });
}
