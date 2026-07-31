/**
 * Relationship Counter Module
 * Calculates time elapsed since RELATIONSHIP_START_DATE
 */

export const RELATIONSHIP_START_DATE = '2026-06-21T00:00:00';

export function initRelationshipCounter() {
    const daysEl = document.getElementById('counterDays');
    const hoursEl = document.getElementById('counterHours');
    const minutesEl = document.getElementById('counterMinutes');
    const secondsEl = document.getElementById('counterSeconds');

    if (!daysEl || !hoursEl || !minutesEl || !secondsEl) return;

    const startDate = new Date(RELATIONSHIP_START_DATE);
    let intervalId = null;

    function padZero(num) {
        return num < 10 ? `0${num}` : `${num}`;
    }

    function updateCounter() {
        const now = new Date();
        const diff = now - startDate;

        if (diff < 0) {
            daysEl.textContent = '00';
            hoursEl.textContent = '00';
            minutesEl.textContent = '00';
            secondsEl.textContent = '00';
            return;
        }

        const seconds = Math.floor((diff / 1000) % 60);
        const minutes = Math.floor((diff / (1000 * 60)) % 60);
        const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));

        updateDigit(daysEl, days);
        updateDigit(hoursEl, padZero(hours));
        updateDigit(minutesEl, padZero(minutes));
        updateDigit(secondsEl, padZero(seconds));
    }

    function updateDigit(element, newValue) {
        const strVal = String(newValue);
        if (element.textContent !== strVal) {
            element.textContent = strVal;
            element.style.transform = 'scale(1.15)';
            requestAnimationFrame(() => {
                setTimeout(() => {
                    element.style.transform = 'scale(1)';
                }, 150);
            });
        }
    }

    function startTimer() {
        updateCounter();
        intervalId = setInterval(updateCounter, 1000);
    }

    function stopTimer() {
        if (intervalId) clearInterval(intervalId);
    }

    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            stopTimer();
        } else {
            startTimer();
        }
    });

    startTimer();
}
