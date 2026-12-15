/*
 * Syncs content/gallery.json with the image files in img/gallery.
 * Drop a new photo (for example class-10.jpg) into img/gallery and run
 * `npm run gallery` (also runs automatically as the Vercel build command);
 * existing captions/alt text/categories are preserved.
 */
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const galleryDir = path.join(root, 'img', 'gallery');
const dataFile = path.join(root, 'content', 'gallery.json');
const IMAGE_RE = /\.(jpe?g|png|webp|gif|avif)$/i;
const CATEGORY_ORDER = ['graduation', 'class', 'campus'];
const CATEGORY_LABELS = {
    graduation: { en: 'Graduation', km: 'បញ្ចប់ការសិក្សា' },
    class: { en: 'Class Activities', km: 'សកម្មភាពថ្នាក់រៀន' },
    campus: { en: 'Our Campus', km: 'បរិវេណសាលារបស់យើង' }
};

function slug(value) {
    return String(value || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

function normalizePath(src) {
    let value = String(src || '').replace(/\\/g, '/').replace(/^\/+/, '');
    if (value.indexOf('img/') === 0) value = value.slice(4);
    return value;
}

function categoryLabel(category) {
    if (CATEGORY_LABELS[category]) return CATEGORY_LABELS[category].en;
    return String(category || 'Other')
        .replace(/[-_]+/g, ' ')
        .replace(/\b[a-z]/g, function (ch) { return ch.toUpperCase(); });
}

function categoryKm(category) {
    return CATEGORY_LABELS[category] ? CATEGORY_LABELS[category].km : '';
}

function readData() {
    try {
        return JSON.parse(fs.readFileSync(dataFile, 'utf8')) || {};
    } catch (err) {
        return {};
    }
}

const data = readData();
const previous = Array.isArray(data.photos) ? data.photos : [];
const meta = new Map();
const external = [];

previous.forEach(function (raw) {
    const item = typeof raw === 'string' ? { image: raw } : raw;
    if (!item || !item.image) return;
    const key = normalizePath(item.image);
    if (key.indexOf('gallery/') === 0) meta.set(key, item);
    else external.push(item);
});

const files = fs.existsSync(galleryDir)
    ? fs.readdirSync(galleryDir).filter(function (name) {
        return IMAGE_RE.test(name) && fs.statSync(path.join(galleryDir, name)).isFile();
    })
    : [];

const scanned = files.map(function (filename) {
    const image = 'gallery/' + filename;
    const old = meta.get(image) || {};
    const base = filename.replace(IMAGE_RE, '');
    const category = slug(old.category || base.split(/[-_\s]+/)[0]) || 'other';
    const numberMatch = base.match(/-(\d+)$/);
    const autoEn = numberMatch
        ? categoryLabel(category) + ' ' + numberMatch[1]
        : base.replace(/[-_\s]+/g, ' ').replace(/^\w/, function (ch) { return ch.toUpperCase(); });
    const autoKm = numberMatch && categoryKm(category)
        ? categoryKm(category) + ' ' + numberMatch[1]
        : '';

    return {
        image: image,
        category: category,
        alt_en: old.alt_en || old.alt || autoEn,
        alt_km: old.alt_km || old.alt || autoKm,
        caption_en: old.caption_en || old.caption || autoEn,
        caption_km: old.caption_km || old.caption || autoKm
    };
});

function rank(item) {
    const index = CATEGORY_ORDER.indexOf(item.category);
    return index === -1 ? CATEGORY_ORDER.length : index;
}

const collator = new Intl.Collator('en', { numeric: true, sensitivity: 'base' });
scanned.sort(function (a, b) {
    return rank(a) - rank(b) ||
        a.category.localeCompare(b.category) ||
        collator.compare(a.image, b.image);
});

const photos = scanned.concat(external);
const previousKeys = new Set(meta.keys());
const currentKeys = new Set(scanned.map(function (item) { return item.image; }));
const added = Array.from(currentKeys).filter(function (key) { return !previousKeys.has(key); });
const removed = Array.from(previousKeys).filter(function (key) { return !currentKeys.has(key); });

const output = Object.assign({}, data, { photos: photos });
fs.writeFileSync(dataFile, JSON.stringify(output, null, 2) + '\n');

console.log('Gallery synced: ' + photos.length + ' photos (' + added.length + ' added, ' + removed.length + ' removed).');
if (added.length) console.log('Added: ' + added.join(', '));
if (removed.length) console.log('Removed: ' + removed.join(', '));
