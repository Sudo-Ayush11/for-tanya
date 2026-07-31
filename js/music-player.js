/**
 * Spotify-Style Music Player Engine
 * Handles track switching, seek bar control, volume, shuffle, repeat, 
 * playlist drawer modal, and browser-compliant autoplay functionality.
 */

export const PLAYLIST = [
    {
        title: "I Like Me Better",
        artist: "Lauv",
        src: "audio/Lauv - I Like Me Better [Official Audio].mp3",
        cover: "images/Snapchat-1753611111.jpg"
    },
    {
        title: "Perfect",
        artist: "Ed Sheeran",
        src: "audio/Ed Sheeran - Perfect (Lyrics).mp3",
        cover: "images/IMG_20260712_172123774_HDR.jpg"
    },
    {
        title: "Enna Sona",
        artist: "A.R. Rahman & Arijit Singh",
        src: "audio/A.R. Rahman, Arijit Singh - Enna Sona (Lyrics).mp3",
        cover: "images/IMG_20260628_211101684_HDR.jpg"
    },
    {
        title: "Ik Kudi",
        artist: "Diljit Dosanjh",
        src: "audio/Ik Kudi.mp3",
        cover: "images/KAPI_Motorola_260628084423790.jpg"
    }
];

export function initMusicPlayer() {
    const audio = document.getElementById('bgAudio');
    const playerBar = document.getElementById('spotifyPlayerBar');
    const toggleBtn = document.getElementById('musicToggleBtn');
    const toggleIcon = document.getElementById('musicToggleIcon');
    const prevBtn = document.getElementById('playerPrevBtn');
    const nextBtn = document.getElementById('playerNextBtn');
    const shuffleBtn = document.getElementById('playerShuffleBtn');
    const repeatBtn = document.getElementById('playerRepeatBtn');
    const likeBtn = document.getElementById('playerLikeBtn');

    const titleEl = document.getElementById('playerTitle');
    const artistEl = document.getElementById('playerArtist');
    const thumbEl = document.getElementById('playerThumb');

    const seekSlider = document.getElementById('playerSeekSlider');
    const seekProgress = document.getElementById('playerSeekProgress');
    const currentTimeEl = document.getElementById('playerCurrentTime');
    const totalDurationEl = document.getElementById('playerTotalDuration');

    const volumeBtn = document.getElementById('playerVolumeBtn');
    const volumeIcon = document.getElementById('playerVolumeIcon');
    const volumeSlider = document.getElementById('playerVolumeSlider');
    const volumeProgress = document.getElementById('playerVolumeProgress');

    const playlistModal = document.getElementById('spotifyPlaylistModal');
    const openPlaylistBtn = document.getElementById('openPlaylistBtn');
    const closePlaylistBtn = document.getElementById('closePlaylistBtn');
    const trackListContainer = document.getElementById('spotifyTrackList');

    if (!audio || !playerBar) return;

    let currentIndex = 0; // Starts with track 0: "I Like Me Better"
    let isPlaying = false;
    let isShuffle = false;
    let repeatMode = 0; // 0 = off, 1 = repeat all, 2 = repeat one
    let lastVolume = 0.8;
    let userHasInteracted = false;

    // Helper: format seconds to M:SS
    function formatTime(seconds) {
        if (isNaN(seconds) || seconds === Infinity) return "0:00";
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    }

    // Load track by index
    function loadTrack(index) {
        currentIndex = (index + PLAYLIST.length) % PLAYLIST.length;
        const track = PLAYLIST[currentIndex];

        audio.src = track.src;
        if (titleEl) titleEl.textContent = track.title;
        if (artistEl) artistEl.textContent = track.artist;
        if (thumbEl) {
            thumbEl.src = track.cover;
            thumbEl.onerror = () => {
                thumbEl.src = 'images/hero.jpg';
            };
        }

        // Reset seek slider
        if (seekSlider) seekSlider.value = 0;
        if (seekProgress) seekProgress.style.width = '0%';
        if (currentTimeEl) currentTimeEl.textContent = "0:00";

        renderPlaylistItems();
    }

    // Initial load of track 0 ("I Like Me Better")
    loadTrack(0);
    audio.volume = lastVolume;
    updateVolumeUI(lastVolume);

    function playAudio() {
        audio.play().then(() => {
            isPlaying = true;
            userHasInteracted = true;
            playerBar.classList.add('playing');
            if (toggleIcon) toggleIcon.className = 'ri-pause-fill';
        }).catch(err => {
            console.warn('Audio playback delayed or waiting for user interaction:', err);
        });
    }

    function pauseAudio() {
        audio.pause();
        isPlaying = false;
        playerBar.classList.remove('playing');
        if (toggleIcon) toggleIcon.className = 'ri-play-fill';
    }

    function togglePlay() {
        if (isPlaying) {
            pauseAudio();
        } else {
            playAudio();
        }
    }

    function getNextIndex() {
        if (isShuffle) {
            if (PLAYLIST.length <= 1) return 0;
            let rand;
            do {
                rand = Math.floor(Math.random() * PLAYLIST.length);
            } while (rand === currentIndex);
            return rand;
        }
        return (currentIndex + 1) % PLAYLIST.length;
    }

    function getPrevIndex() {
        if (isShuffle) {
            return getNextIndex();
        }
        return (currentIndex - 1 + PLAYLIST.length) % PLAYLIST.length;
    }

    function nextTrack() {
        loadTrack(getNextIndex());
        playAudio();
    }

    function prevTrack() {
        if (audio.currentTime > 3) {
            audio.currentTime = 0;
            if (!isPlaying) playAudio();
            return;
        }
        loadTrack(getPrevIndex());
        playAudio();
    }

    // Seek bar handler
    if (seekSlider) {
        seekSlider.addEventListener('input', (e) => {
            const pct = e.target.value;
            if (seekProgress) seekProgress.style.width = pct + '%';
            if (audio.duration) {
                const targetTime = (pct / 100) * audio.duration;
                if (currentTimeEl) currentTimeEl.textContent = formatTime(targetTime);
            }
        });

        seekSlider.addEventListener('change', (e) => {
            if (audio.duration) {
                audio.currentTime = (e.target.value / 100) * audio.duration;
            }
        });
    }

    // Audio timeupdate event
    audio.addEventListener('timeupdate', () => {
        if (!audio.duration) return;
        const pct = (audio.currentTime / audio.duration) * 100;
        if (seekSlider) seekSlider.value = pct;
        if (seekProgress) seekProgress.style.width = pct + '%';
        if (currentTimeEl) currentTimeEl.textContent = formatTime(audio.currentTime);
    });

    audio.addEventListener('loadedmetadata', () => {
        if (totalDurationEl) totalDurationEl.textContent = formatTime(audio.duration);
    });

    // Auto-advance when track ends
    audio.addEventListener('ended', () => {
        if (repeatMode === 2) {
            // Repeat one track
            audio.currentTime = 0;
            playAudio();
        } else if (repeatMode === 1 || currentIndex < PLAYLIST.length - 1 || isShuffle) {
            nextTrack();
        } else {
            pauseAudio();
        }
    });

    // Volume handlers
    function updateVolumeUI(val) {
        if (volumeSlider) volumeSlider.value = val * 100;
        if (volumeProgress) volumeProgress.style.width = (val * 100) + '%';
        if (volumeIcon) {
            if (val === 0) {
                volumeIcon.className = 'ri-volume-mute-fill';
            } else if (val < 0.5) {
                volumeIcon.className = 'ri-volume-down-fill';
            } else {
                volumeIcon.className = 'ri-volume-up-fill';
            }
        }
    }

    if (volumeSlider) {
        volumeSlider.addEventListener('input', (e) => {
            const val = e.target.value / 100;
            audio.volume = val;
            if (val > 0) lastVolume = val;
            updateVolumeUI(val);
        });
    }

    if (volumeBtn) {
        volumeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (audio.volume > 0) {
                audio.volume = 0;
                updateVolumeUI(0);
            } else {
                audio.volume = lastVolume || 0.8;
                updateVolumeUI(audio.volume);
            }
        });
    }

    // Button event listeners
    if (toggleBtn) toggleBtn.addEventListener('click', (e) => { e.stopPropagation(); togglePlay(); });
    if (nextBtn) nextBtn.addEventListener('click', (e) => { e.stopPropagation(); nextTrack(); });
    if (prevBtn) prevBtn.addEventListener('click', (e) => { e.stopPropagation(); prevTrack(); });

    if (shuffleBtn) {
        shuffleBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            isShuffle = !isShuffle;
            shuffleBtn.classList.toggle('active', isShuffle);
        });
    }

    if (repeatBtn) {
        repeatBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            repeatMode = (repeatMode + 1) % 3; // 0, 1, 2
            if (repeatMode === 0) {
                repeatBtn.classList.remove('active');
                repeatBtn.innerHTML = '<i class="ri-repeat-line"></i>';
            } else if (repeatMode === 1) {
                repeatBtn.classList.add('active');
                repeatBtn.innerHTML = '<i class="ri-repeat-line"></i>';
            } else if (repeatMode === 2) {
                repeatBtn.classList.add('active');
                repeatBtn.innerHTML = '<i class="ri-repeat-one-line"></i>';
            }
        });
    }

    if (likeBtn) {
        likeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            likeBtn.classList.toggle('liked');
            const icon = likeBtn.querySelector('i');
            if (icon) {
                if (likeBtn.classList.contains('liked')) {
                    icon.className = 'ri-heart-fill';
                } else {
                    icon.className = 'ri-heart-line';
                }
            }
        });
    }

    // Playlist Modal Drawer
    function renderPlaylistItems() {
        if (!trackListContainer) return;
        trackListContainer.innerHTML = '';

        PLAYLIST.forEach((track, i) => {
            const isActive = i === currentIndex;
            const item = document.createElement('div');
            item.className = `spotify-track-item ${isActive ? 'active' : ''}`;
            item.innerHTML = `
                <div class="spotify-track-left">
                    <span class="spotify-track-num">${isActive ? '<i class="ri-volume-up-fill" style="color:var(--spotify-green);"></i>' : (i + 1)}</span>
                    <img class="spotify-track-item-thumb" src="${track.cover}" alt="${track.title}" onerror="this.src='images/hero.jpg'">
                    <div class="spotify-track-item-info">
                        <span class="spotify-track-item-title">${track.title}</span>
                        <span class="spotify-track-item-artist">${track.artist}</span>
                    </div>
                </div>
                <div class="spotify-track-right">
                    ${isActive && isPlaying ? `
                        <div class="spotify-equalizer">
                            <div class="spotify-eq-bar"></div>
                            <div class="spotify-eq-bar"></div>
                            <div class="spotify-eq-bar"></div>
                        </div>
                    ` : ''}
                </div>
            `;

            item.addEventListener('click', () => {
                if (currentIndex !== i) {
                    loadTrack(i);
                    playAudio();
                } else {
                    togglePlay();
                }
            });

            trackListContainer.appendChild(item);
        });
    }

    if (openPlaylistBtn && playlistModal) {
        openPlaylistBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            renderPlaylistItems();
            playlistModal.classList.add('open');
        });
    }

    if (closePlaylistBtn && playlistModal) {
        closePlaylistBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            playlistModal.classList.remove('open');
        });
    }

    if (playlistModal) {
        playlistModal.addEventListener('click', (e) => {
            if (e.target === playlistModal) {
                playlistModal.classList.remove('open');
            }
        });
    }

    // Autoplay trigger on user interaction (fallback for browser policy)
    const handleFirstInteraction = () => {
        if (!userHasInteracted) {
            playAudio();
            document.removeEventListener('click', handleFirstInteraction);
            document.removeEventListener('touchstart', handleFirstInteraction);
        }
    };
    document.addEventListener('click', handleFirstInteraction, { once: true });
    document.addEventListener('touchstart', handleFirstInteraction, { once: true });

    return {
        play: playAudio,
        pause: pauseAudio,
        next: nextTrack,
        prev: prevTrack,
        loadTrack: loadTrack
    };
}
