/**
 * Lightbox Gallery Modal
 * Fullscreen image preview with keyboard + swipe touch navigation
 */

export function initLightbox() {
    const modal = document.getElementById('lightboxModal');
    const imgEl = document.getElementById('lightboxImg');
    const captionEl = document.getElementById('lightboxCaption');
    const closeBtn = document.getElementById('lightboxClose');
    const prevBtn = document.getElementById('lightboxPrev');
    const nextBtn = document.getElementById('lightboxNext');

    if (!modal || !imgEl) return;

    let galleryItems = [];
    let currentIndex = 0;

    function openModal(items, index) {
        galleryItems = items;
        currentIndex = index;
        updateModalContent();
        modal.classList.add('open');
        document.body.style.overflow = 'hidden';
        modal.focus();
    }

    function closeModal() {
        modal.classList.remove('open');
        document.body.style.overflow = '';
    }

    function updateModalContent() {
        if (!galleryItems.length) return;
        const item = galleryItems[currentIndex];
        imgEl.src = item.src;
        imgEl.alt = item.caption || 'Polaroid memory';
        captionEl.textContent = item.caption || '';
    }

    function showNext() {
        if (!galleryItems.length) return;
        currentIndex = (currentIndex + 1) % galleryItems.length;
        updateModalContent();
    }

    function showPrev() {
        if (!galleryItems.length) return;
        currentIndex = (currentIndex - 1 + galleryItems.length) % galleryItems.length;
        updateModalContent();
    }

    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (nextBtn) nextBtn.addEventListener('click', showNext);
    if (prevBtn) prevBtn.addEventListener('click', showPrev);

    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });

    window.addEventListener('keydown', (e) => {
        if (!modal.classList.contains('open')) return;
        if (e.key === 'Escape') closeModal();
        if (e.key === 'ArrowRight') showNext();
        if (e.key === 'ArrowLeft') showPrev();
    });

    let touchStartX = 0;
    let touchEndX = 0;

    modal.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    modal.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
    }, { passive: true });

    function handleSwipe() {
        const threshold = 50;
        if (touchEndX < touchStartX - threshold) {
            showNext();
        } else if (touchEndX > touchStartX + threshold) {
            showPrev();
        }
    }

    return {
        open: openModal,
        close: closeModal
    };
}
