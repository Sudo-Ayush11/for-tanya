/**
 * Custom Cursor Glow Module (Desktop Only)
 */

export function initCursorGlow() {
    if (!window.matchMedia('(pointer: fine)').matches) return;

    const glow = document.getElementById('cursorGlow');
    const dot = document.getElementById('cursorDot');
    if (!glow || !dot) return;

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let glowX = mouseX;
    let glowY = mouseY;

    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
    });

    function render() {
        glowX += (mouseX - glowX) * 0.12;
        glowY += (mouseY - glowY) * 0.12;
        glow.style.transform = `translate3d(${glowX}px, ${glowY}px, 0)`;
        requestAnimationFrame(render);
    }

    render();
}
