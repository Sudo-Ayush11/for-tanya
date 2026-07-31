/**
 * Secret Message & Heart Click Counter
 */

import { Storage } from './storage.js';

export function initSecretHeart() {
    const heartBtn = document.getElementById('secretHeartBtn');
    const countText = document.getElementById('secretCountText');
    const revealedCard = document.getElementById('secretRevealedCard');
    const heartContainer = document.getElementById('heartContainer');

    if (!heartBtn) return;

    let clicks = Storage.getSecretClicks();
    const TARGET_CLICKS = 5;

    function updateUI() {
        if (clicks >= TARGET_CLICKS) {
            countText.textContent = 'Unlocked ❤️';
            if (revealedCard) revealedCard.classList.add('unlocked');
        } else {
            countText.textContent = `${clicks} / ${TARGET_CLICKS} Clicks`;
            if (revealedCard) revealedCard.classList.remove('unlocked');
        }
    }

    updateUI();

    heartBtn.addEventListener('click', (e) => {
        if (clicks >= TARGET_CLICKS) return;

        clicks++;
        Storage.setSecretClicks(clicks);

        heartBtn.classList.remove('pop');
        void heartBtn.offsetWidth;
        heartBtn.classList.add('pop');

        spawnClickHeart(e.clientX, e.clientY);

        updateUI();

        if (clicks === TARGET_CLICKS) {
            triggerHeartBurst(e.clientX, e.clientY);
        }
    });

    document.addEventListener('click', (e) => {
        if (!e.target.closest('button, a, input, textarea, .polaroid-card, .envelope-card')) {
            spawnClickHeart(e.clientX, e.clientY);
        }
    });

    function spawnClickHeart(x, y) {
        if (!heartContainer) return;
        const heart = document.createElement('div');
        heart.className = 'click-heart';
        heart.textContent = ['❤️', '💖', '💕', '✨'][Math.floor(Math.random() * 4)];
        heart.style.left = `${x}px`;
        heart.style.top = `${y}px`;
        heart.style.setProperty('--drift-x', `${(Math.random() - 0.5) * 80}px`);
        heart.style.setProperty('--rot', `${(Math.random() - 0.5) * 40}deg`);

        heartContainer.appendChild(heart);

        setTimeout(() => {
            heart.remove();
        }, 1200);
    }

    function triggerHeartBurst(centerX, centerY) {
        for (let i = 0; i < 25; i++) {
            setTimeout(() => {
                const offsetX = centerX + (Math.random() - 0.5) * 200;
                const offsetY = centerY + (Math.random() - 0.5) * 200;
                spawnClickHeart(offsetX, offsetY);
            }, i * 35);
        }
    }
}
