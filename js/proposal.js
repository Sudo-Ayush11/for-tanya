/**
 * Cute Proposal Section Module
 * Handles evasive 'No' button logic (cursor distance repelling) 
 * and 'Yes' celebration modal trigger.
 */

export function initProposalSection() {
    const noBtn = document.getElementById('proposalNoBtn');
    const yesBtn = document.getElementById('proposalYesBtn');
    const buttonsArea = document.getElementById('proposalButtonsArea');
    const modal = document.getElementById('proposalModal');
    const closeModalBtn = document.getElementById('proposalModalCloseBtn');

    if (!noBtn || !yesBtn || !buttonsArea) return;

    let posX = 0;
    let posY = 0;
    const REPEL_DISTANCE = 110; // Distance threshold in pixels

    // Function to move 'No' button to a random safe offset away from current position
    function dodgeNoButton() {
        const areaRect = buttonsArea.getBoundingClientRect();
        const maxOffset = Math.min(areaRect.width / 2.5, 180);

        // Generate random offsets in [-maxOffset, maxOffset]
        let newX = (Math.random() - 0.5) * maxOffset * 2;
        let newY = (Math.random() - 0.5) * 80;

        // Ensure minimum jump distance so it clearly moves
        if (Math.abs(newX - posX) < 60) newX += (newX > 0 ? 80 : -80);

        posX = newX;
        posY = newY;

        noBtn.style.transform = `translate(${posX}px, ${posY}px)`;
    }

    // Mouse move distance tracking to repel 'No' button
    function handlePointerMove(clientX, clientY) {
        const btnRect = noBtn.getBoundingClientRect();
        const btnCenterX = btnRect.left + btnRect.width / 2;
        const btnCenterY = btnRect.top + btnRect.height / 2;

        const dist = Math.hypot(clientX - btnCenterX, clientY - btnCenterY);

        if (dist < REPEL_DISTANCE) {
            dodgeNoButton();
        }
    }

    document.addEventListener('mousemove', (e) => {
        handlePointerMove(e.clientX, e.clientY);
    });

    noBtn.addEventListener('mouseenter', () => {
        dodgeNoButton();
    });

    noBtn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        dodgeNoButton();
    });

    noBtn.addEventListener('click', (e) => {
        e.preventDefault();
        dodgeNoButton();
    });

    // 'Yes' Button Click Handler
    if (yesBtn) {
        yesBtn.addEventListener('click', () => {
            triggerProposalFireworks();
            if (modal) modal.classList.add('open');
            yesBtn.innerHTML = `Forever & Always! <i class="ri-heart-fill"></i>`;
        });
    }

    if (closeModalBtn && modal) {
        closeModalBtn.addEventListener('click', () => {
            modal.classList.remove('open');
        });
    }

    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('open');
            }
        });
    }
}

function triggerProposalFireworks() {
    const heartContainer = document.getElementById('heartContainer');
    if (!heartContainer) return;

    for (let i = 0; i < 40; i++) {
        setTimeout(() => {
            const heart = document.createElement('div');
            heart.className = 'click-heart';
            heart.textContent = ['💖', '❤️', '💕', '🐶', '✨', '💍'][Math.floor(Math.random() * 6)];
            heart.style.left = `${Math.random() * 100}vw`;
            heart.style.top = `${Math.random() * 100}vh`;
            heart.style.fontSize = `${1.2 + Math.random() * 1.5}rem`;
            heart.style.setProperty('--drift-x', `${(Math.random() - 0.5) * 150}px`);
            heart.style.setProperty('--rot', `${(Math.random() - 0.5) * 60}deg`);

            heartContainer.appendChild(heart);

            setTimeout(() => {
                heart.remove();
            }, 1500);
        }, i * 30);
    }
}
