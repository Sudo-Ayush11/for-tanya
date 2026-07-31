/**
 * Manifest Generator for Images
 * Run using node: node generate-manifest.js
 * Scans the /images folder, measures dimensions, and writes /images/manifest.json
 */
const fs = require('fs');
const path = require('path');

const imgDir = path.join(__dirname, 'images');
const outputFile = path.join(imgDir, 'manifest.json');

if (!fs.existsSync(imgDir)) {
    console.error('Images directory does not exist!');
    process.exit(1);
}

const files = fs.readdirSync(imgDir);
const manifest = [];

// Lightweight image header inspector in pure JS
function getDimensions(filePath) {
    const buffer = fs.readFileSync(filePath);
    // PNG
    if (buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4E && buffer[3] === 0x47) {
        const width = buffer.readUInt32BE(16);
        const height = buffer.readUInt32BE(20);
        return { width, height };
    }
    // JPEG
    if (buffer[0] === 0xFF && buffer[1] === 0xD8) {
        let offset = 2;
        while (offset < buffer.length) {
            const marker = buffer.readUInt16BE(offset);
            const length = buffer.readUInt16BE(offset + 2);
            if (marker >= 0xFFC0 && marker <= 0xFFC3 || marker >= 0xFFC5 && marker <= 0xFFC7 || marker >= 0xFFC9 && marker <= 0xFFCB || marker >= 0xFFCD && marker <= 0xFFCF) {
                const height = buffer.readUInt16BE(offset + 5);
                const width = buffer.readUInt16BE(offset + 7);
                return { width, height };
            }
            offset += 2 + length;
        }
    }
    return { width: 800, height: 600 };
}

files.forEach(file => {
    const ext = path.extname(file).toLowerCase();
    if (['.jpg', '.jpeg', '.png', '.webp', '.gif'].includes(ext) && file !== 'favicon.png') {
        const fullPath = path.join(imgDir, file);
        try {
            const dims = getDimensions(fullPath);
            const ratio = dims.height > dims.width ? 'portrait' : (dims.width > dims.height ? 'landscape' : 'square');
            manifest.push({
                filename: file,
                path: `images/${file}`,
                width: dims.width,
                height: dims.height,
                aspectRatio: ratio
            });
        } catch (e) {
            console.warn(`Could not measure ${file}:`, e.message);
        }
    }
});

fs.writeFileSync(outputFile, JSON.stringify(manifest, null, 2));
console.log(`Successfully generated manifest with ${manifest.length} images.`);
