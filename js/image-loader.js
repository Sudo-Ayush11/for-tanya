/**
 * Image Loader & Classification Engine
 * Fetches /images/manifest.json or measures client-side, classifies images deterministically, and populates DOM
 */

import { Storage } from './storage.js';

export async function initImageLoader(onGalleryReady) {
    let manifest = Storage.getCachedManifest();

    if (!manifest) {
        try {
            const res = await fetch('images/manifest.json');
            if (res.ok) {
                manifest = await res.json();
                Storage.setCachedManifest(manifest);
            }
        } catch (e) {
            console.warn('Could not fetch /images/manifest.json:', e);
        }
    }

    if (!manifest || !manifest.length) {
        manifest = await measureImagesClientSide();
    }

    const classification = classifyImages(manifest);

    console.group('🖼️ Image Classification Manifest');
    console.table(classification.summary);
    console.groupEnd();

    injectHeroImage(classification.hero);
    injectPhotoboothImage(classification.photobooth);
    injectEndingImage(classification.ending);
    const galleryItems = injectGalleryPolaroids(classification.gallery);

    if (typeof onGalleryReady === 'function') {
        onGalleryReady(galleryItems);
    }
}

function classifyImages(manifest) {
    if (!manifest || manifest.length === 0) {
        return { hero: null, photobooth: null, ending: null, gallery: [], summary: [] };
    }

    if (manifest.length === 1) {
        const item = manifest[0];
        return {
            hero: item, photobooth: item, ending: item, gallery: [item],
            summary: [{ Role: 'All Roles (Single Image)', Path: item.path }]
        };
    }

    const remaining = [...manifest];
    let hero = null;
    let photobooth = null;
    let ending = null;

    const findByHint = (hint) => {
        const idx = remaining.findIndex(img => img.filename.toLowerCase().includes(hint));
        if (idx !== -1) return remaining.splice(idx, 1)[0];
        return null;
    };

    hero = findByHint('hero');
    photobooth = findByHint('booth') || findByHint('strip');
    ending = findByHint('ending') || findByHint('final');

    if (!hero) {
        const heroIdx = remaining.findIndex(img => img.aspectRatio === 'landscape');
        if (heroIdx !== -1) {
            hero = remaining.splice(heroIdx, 1)[0];
        } else {
            hero = remaining.shift();
        }
    }

    if (!photobooth) {
        const boothIdx = remaining.findIndex(img => (img.height / img.width) >= 1.7);
        if (boothIdx !== -1) {
            photobooth = remaining.splice(boothIdx, 1)[0];
        } else {
            const portraitIdx = remaining.findIndex(img => img.aspectRatio === 'portrait');
            if (portraitIdx !== -1) {
                photobooth = remaining.splice(portraitIdx, 1)[0];
            }
        }
    }

    if (!ending) {
        let endingIdx = -1;
        for (let i = remaining.length - 1; i >= 0; i--) {
            if (remaining[i].aspectRatio === 'landscape') {
                endingIdx = i;
                break;
            }
        }
        if (endingIdx !== -1) {
            ending = remaining.splice(endingIdx, 1)[0];
        } else {
            ending = remaining.pop() || hero;
        }
    }

    const gallery = remaining.length > 0 ? remaining : [hero, photobooth, ending].filter(Boolean);

    const summary = [
        { Role: 'Hero Image', Path: hero ? hero.path : 'Placeholder' },
        { Role: 'Photobooth Strip', Path: photobooth ? photobooth.path : 'Placeholder' },
        { Role: 'Ending Image', Path: ending ? ending.path : 'Placeholder' },
        ...gallery.map((g, i) => ({ Role: `Gallery Polaroid #${i + 1}`, Path: g.path }))
    ];

    return { hero, photobooth, ending, gallery, summary };
}

function injectHeroImage(heroItem) {
    const heroBgImg = document.getElementById('heroBgImg');
    const miniPlayerThumb = document.getElementById('playerThumb');
    if (!heroBgImg) return;

    if (heroItem) {
        heroBgImg.src = heroItem.path;
        heroBgImg.alt = 'Tanya & Ayush Hero';
        if (miniPlayerThumb) miniPlayerThumb.src = heroItem.path;
    } else {
        heroBgImg.src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800"><rect width="100%" height="100%" fill="%23121319"/></svg>';
    }
}

function injectPhotoboothImage(boothItem) {
    const boothImg = document.getElementById('photoboothImg');
    if (!boothImg) return;
    if (boothItem) {
        boothImg.src = boothItem.path;
        boothImg.alt = 'Photobooth memory';
    }
}

function injectEndingImage(endingItem) {
    const endingImg = document.getElementById('endingPhoto');
    if (!endingImg) return;
    if (endingItem) {
        endingImg.src = endingItem.path;
        endingImg.alt = 'Together Forever';
    }
}

function injectGalleryPolaroids(galleryItems) {
    const grid = document.getElementById('galleryGrid');
    if (!grid) return [];

    grid.innerHTML = '';
    const formatted = [];

    const defaultCaptions = [
        'My favorite smile.',
        'The prettiest girl.',
        'Forever my comfort.',
        'Moments I’ll never forget.',
        'You make everything brighter.',
        'Sunsets with you.',
        'Our happiest memories.'
    ];

    if (!galleryItems || galleryItems.length === 0) {
        grid.innerHTML = `<div class="glass-card" style="padding: 2rem; text-align: center; color: var(--text-muted);">
            <p>No photos added yet. Add your favorite photos to <code>/images</code>!</p>
        </div>`;
        return [];
    }

    galleryItems.forEach((item, idx) => {
        const caption = defaultCaptions[idx % defaultCaptions.length];
        formatted.push({ src: item.path, caption });

        const card = document.createElement('div');
        card.className = 'polaroid-card';
        card.dataset.index = idx;
        card.innerHTML = `
            <div class="polaroid-img-wrapper">
                <img src="${item.path}" alt="${caption}" class="polaroid-img" loading="lazy" />
            </div>
            <div class="polaroid-caption">${caption}</div>
        `;
        grid.appendChild(card);
    });

    return formatted;
}

async function measureImagesClientSide() {
    const paths = [
        'images/IMG_20260617_235342_691.jpg',
        'images/IMG_20260628_211101684_HDR.jpg',
        'images/IMG_20260712_143432348_HDR.jpg',
        'images/IMG_20260712_172123774_HDR.jpg',
        'images/KAPI_Motorola_260628084423790.jpg',
        'images/Screenshot 2026-07-30 163001.png',
        'images/Snapchat-1753611111.jpg'
    ];

    const results = [];
    for (const p of paths) {
        try {
            const dims = await loadImageDims(p);
            results.push({
                filename: p.split('/').pop(),
                path: p,
                width: dims.width,
                height: dims.height,
                aspectRatio: dims.height > dims.width ? 'portrait' : (dims.width > dims.height ? 'landscape' : 'square')
            });
        } catch (e) {
            // ignore non-existent
        }
    }
    return results;
}

function loadImageDims(src) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
        img.onerror = reject;
        img.src = src;
    });
}
