/**
 * Storage Helper Module
 * Uses transient in-memory state so every website load starts completely fresh.
 * Clears any legacy localStorage so games, intro sequence, and states reset every time.
 */

// Transient in-memory store for current active session
let memoryStore = {
    visited: false,
    firstVisit: null,
    secretClicks: 0,
    openedLetters: []
};

// Clear any existing stored data immediately on module load
try {
    localStorage.clear();
    sessionStorage.clear();
} catch (e) {
    // Ignore storage restrictions
}

export const Storage = {
    isVisited() {
        return memoryStore.visited;
    },

    setVisited() {
        memoryStore.visited = true;
        if (!memoryStore.firstVisit) {
            memoryStore.firstVisit = new Date().toISOString();
        }
    },

    getSecretClicks() {
        return memoryStore.secretClicks;
    },

    setSecretClicks(count) {
        memoryStore.secretClicks = count;
    },

    getOpenedLetters() {
        return memoryStore.openedLetters;
    },

    markLetterOpened(id) {
        if (!memoryStore.openedLetters.includes(id)) {
            memoryStore.openedLetters.push(id);
        }
    },

    getCachedManifest() {
        return null;
    },

    setCachedManifest(manifest) {
        // no-op
    },

    resetSession() {
        memoryStore = {
            visited: false,
            firstVisit: null,
            secretClicks: 0,
            openedLetters: []
        };
        try {
            localStorage.clear();
            sessionStorage.clear();
        } catch (e) {}
    }
};
