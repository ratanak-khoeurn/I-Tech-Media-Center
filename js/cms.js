/*
 * Content rendering for the Pages CMS collections in /content.
 * Each page keeps its HTML as a static fallback; when the JSON loads,
 * the marked containers are re-rendered in the active language.
 */
(function () {
    'use strict';

    var LABELS = {
        en: {
            duration: 'Duration',
            classSize: 'Class Size',
            contactUs: 'Contact Us',
            viewDetails: 'View Details',
            programs: 'Programs',
            certifications: 'Certifications',
            selectCourse: 'Select a course',
            otherCourse: 'Other / Not sure',
            viewProfile: 'View profile',
            galleryAll: 'All',
            galleryCategories: {
                graduation: 'Graduation',
                class: 'Class Activities',
                campus: 'Our Campus',
                other: 'Other'
            }
        },
        km: {
            duration: 'រយៈពេល',
            classSize: 'ចំនួនសិស្សក្នុងថ្នាក់',
            contactUs: 'ទំនាក់ទំនងមកកាន់ពួកយើង',
            viewDetails: 'មើលព័ត៌មានលម្អិត',
            programs: 'កម្មវិធី',
            certifications: 'វិញ្ញាបនបត្រ',
            selectCourse: 'ជ្រើសរើសវគ្គសិក្សា',
            otherCourse: 'ផ្សេងៗ / មិនប្រាកដ',
            viewProfile: 'មើលប្រវត្តិរូប',
            galleryAll: 'ទាំងអស់',
            galleryCategories: {
                graduation: 'បញ្ចប់ការសិក្សា',
                class: 'សកម្មភាពថ្នាក់រៀន',
                campus: 'បរិវេណសាលារបស់យើង',
                other: 'ផ្សេងៗ'
            }
        }
    };

    var SOCIAL = {
        facebook_url: 'https://www.facebook.com/itechmediaschool',
        youtube_url: 'https://www.youtube.com/@i-techmedia_school',
        linkedin_url: 'https://www.linkedin.com/company/itechmediacam/'
    };

    var lang = document.documentElement.lang === 'km' ? 'km' : 'en';
    var cache = {};

    function esc(value) {
        return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
        });
    }

    function text(item, key) {
        var value = item[key + '_' + lang];
        if (value == null || value === '') value = item[key + '_en'];
        return value == null ? '' : value;
    }

    function lines(value) {
        return String(value || '').split(/\r?\n/).map(function (s) {
            return s.trim();
        }).filter(Boolean);
    }

    function media(src) {
        if (!src) return '';
        if (/^(https?:)?\/\//.test(src) || src.charAt(0) === '/' || src.indexOf('img/') === 0) return src;
        return 'img/' + src;
    }

    function slug(value) {
        return String(value || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    }

    function courseCategory(course) {
        if (course.group === 'international') return 'certification';
        return slug(course.tag_en || course.tag || '') || 'local';
    }

    function load(name) {
        return fetch('content/' + name + '.json', { cache: 'no-store' })
            .then(function (res) { return res.ok ? res.json() : null; })
            .catch(function () { return null; });
    }

    function mount(name) {
        return document.querySelector('[data-cms="' + name + '"]');
    }

    function nodes(html) {
        var box = document.createElement('div');
        box.innerHTML = html;
        return Array.prototype.slice.call(box.children);
    }

    function fill(row, html, keepSelector) {
        if (!row) return;
        var keep = keepSelector ? row.querySelector(keepSelector) : null;
        var items = nodes(html);
        if (keep) keep = keep.closest('[class*="col-"]') || keep;
        while (row.firstChild) row.removeChild(row.firstChild);
        items.forEach(function (node) { row.appendChild(node); });
        if (keep) row.appendChild(keep);
    }

    /* ------------------------------------------------------------- courses */
    function courseCard(course) {
        var points = lines(text(course, 'points')).map(function (point) {
            return '<li>' + esc(point) + '</li>';
        }).join('');
        return [
            '<div class="col-xl-4 col-md-6" data-filter-item data-category="' + esc(courseCategory(course)) + '">',
            '  <article class="course-card">',
            '    <div class="course-card-top">',
            '      <div class="course-card-icon"><i class="' + esc(course.icon || 'fa fa-book') + '" aria-hidden="true"></i></div>',
            '      <span class="course-code">' + esc(course.code) + '</span>',
            '    </div>',
            '    <div class="course-card-body">',
            '      <span class="course-tag">' + esc(text(course, 'tag')) + '</span>',
            '      <h4 class="course-title">' + esc(text(course, 'title')) + '</h4>',
            '      <p class="course-curriculum">' + esc(text(course, 'curriculum')) + '</p>',
            '      <ul class="course-points">' + points + '</ul>',
            '      <div class="course-meta">',
            '        <span><i class="fa fa-clock" aria-hidden="true"></i><strong>' + esc(text(course, 'duration')) + '</strong><small>' + esc(LABELS[lang].duration) + '</small></span>',
            '        <span><i class="fa fa-users" aria-hidden="true"></i><strong>' + esc(text(course, 'class_size')) + '</strong><small>' + esc(LABELS[lang].classSize) + '</small></span>',
            '      </div>',
            '    </div>',
            '    <div class="course-actions">',
            '      <button type="button" class="course-detail-btn" data-course-detail data-course-code="' + esc(course.code) + '">' + esc(LABELS[lang].viewDetails) + '</button>',
            '      <a class="course-cta" href="contact">' + esc(LABELS[lang].contactUs) + ' <i class="fa fa-arrow-right" aria-hidden="true"></i></a>',
            '    </div>',
            '  </article>',
            '</div>'
        ].join('\n');
    }

    function fillCourseOptions(list) {
        var selects = document.querySelectorAll('[data-cms="course-options"], [data-cms="contact-course"]');
        for (var i = 0; i < selects.length; i++) {
            var select = selects[i];
            var selected = select.value;
            var options = list.map(function (course) {
                var title = text(course, 'title');
                var value = course.title_en || title;
                return '<option value="' + esc(value) + '">' + esc(title) + '</option>';
            }).join('');
            if (select.hasAttribute('data-course-other')) {
                options += '<option value="' + esc(LABELS.en.otherCourse) + '">' + esc(LABELS[lang].otherCourse) + '</option>';
            }
            select.innerHTML = '<option value="" selected disabled>' + esc(LABELS[lang].selectCourse) + '</option>' + options;
            select.selectedIndex = -1;
            if (selected) select.value = selected;
            if (select.selectedIndex === -1) select.selectedIndex = 0;
        }
    }

    function renderCourses(list) {
        var groups = { local: [], international: [] };
        list.forEach(function (course) {
            (groups[course.group] || groups.local).push(course);
        });
        fill(mount('courses-local'), groups.local.map(courseCard).join(''));
        fill(mount('courses-intl'), groups.international.map(courseCard).join(''));

        var counts = [
            ['local', groups.local.length, 'programs'],
            ['intl', groups.international.length, 'certifications']
        ];
        counts.forEach(function (entry) {
            var el = document.querySelector('[data-cms_count="' + entry[0] + '"]');
            if (el) el.textContent = entry[1] + ' ' + LABELS[lang][entry[2]];
        });

        fillCourseOptions(list);
        enhanceCourseCards();
    }

    /* ---------------------------------------------------------------- news */
    function newsFeatured(post) {
        var badge = text(post, 'badge');
        var second = text(post, 'second_link_label');
        return [
            '<div class="col-12" data-filter-item>',
            '  <article class="news-card news-featured rounded overflow-hidden bg-white shadow-sm">',
            '    <div class="row g-0">',
            '      <div class="col-lg-6 news-media">',
            '        <img src="' + esc(media(post.image)) + '" alt="' + esc(text(post, 'title')) + '" loading="lazy">',
            badge ? '        <span class="news-badge">' + esc(badge) + '</span>' : '',
            '      </div>',
            '      <div class="col-lg-6 p-4 p-lg-5 d-flex flex-column justify-content-center">',
            '        <div class="news-date"><i class="fa fa-calendar-alt me-2"></i>' + esc(text(post, 'date')) + '</div>',
            '        <h3 class="mb-3">' + esc(text(post, 'title')) + '</h3>',
            '        <p class="mb-4">' + esc(text(post, 'excerpt')) + '</p>',
            '        <div class="d-flex flex-wrap gap-3">',
            '          <a class="btn btn-primary py-2 px-4" href="' + esc(post.link) + '">' + esc(text(post, 'link_label')) + '</a>',
            second ? '          <a class="btn btn-outline-primary py-2 px-4" href="' + esc(post.second_link) + '">' + esc(second) + '</a>' : '',
            '        </div>',
            '      </div>',
            '    </div>',
            '  </article>',
            '</div>'
        ].join('\n');
    }

    function newsCard(post) {
        return [
            '<div class="col-lg-4 col-md-6" data-filter-item>',
            '  <article class="news-card h-100 rounded overflow-hidden bg-white shadow-sm d-flex flex-column">',
            '    <div class="news-media">',
            '      <img src="' + esc(media(post.image)) + '" alt="' + esc(text(post, 'title')) + '" loading="lazy">',
            '    </div>',
            '    <div class="p-4 d-flex flex-column flex-grow-1">',
            '      <div class="news-date"><i class="fa fa-calendar-alt me-2"></i>' + esc(text(post, 'date')) + '</div>',
            '      <h4 class="mb-3">' + esc(text(post, 'title')) + '</h4>',
            '      <p class="mb-3 flex-grow-1">' + esc(text(post, 'excerpt')) + '</p>',
            '      <a class="news-link" href="' + esc(post.link) + '">' + esc(text(post, 'link_label')) + ' <i class="fa fa-arrow-right ms-1"></i></a>',
            '    </div>',
            '  </article>',
            '</div>'
        ].join('\n');
    }

    function renderNews(list) {
        var featured = list.filter(function (p) { return p.featured; })[0] || list[0];
        var rest = list.filter(function (p) { return p !== featured; });
        var html = (featured ? newsFeatured(featured) : '') + rest.map(newsCard).join('');
        fill(mount('news'), html, '.news-cta');
    }

    /* -------------------------------------------------------------- events */
    function eventItem(event) {
        var cta = text(event, 'cta');
        return [
            '<div class="col-12">',
            '  <article class="event-item overflow-hidden bg-white shadow-sm">',
            '    <div class="event-date">',
            '      <span class="event-day">' + esc(event.day) + '</span>',
            '      <span class="event-month">' + esc(text(event, 'month')) + '</span>',
            '    </div>',
            '    <div class="event-body">',
            '      <div class="event-meta">',
            '        <span><i class="fa fa-clock me-2"></i>' + esc(text(event, 'time')) + '</span>',
            '        <span><i class="fa fa-map-marker-alt me-2"></i>' + esc(text(event, 'location')) + '</span>',
            '      </div>',
            '      <h3 class="mb-2">' + esc(text(event, 'title')) + '</h3>',
            '      <p class="mb-3">' + esc(text(event, 'description')) + '</p>',
            cta ? '      <a class="btn btn-primary py-2 px-4" href="' + esc(event.link || 'booking') + '">' + esc(cta) + '</a>' : '',
            '    </div>',
            '  </article>',
            '</div>'
        ].join('\n');
    }

    function renderEvents(list) {
        fill(mount('events'), list.map(eventItem).join(''), '.event-visit');
    }

    /* ---------------------------------------------------------- promotions */
    function promotionCard(slide) {
        var cta = text(slide, 'cta');
        var secondary = text(slide, 'secondary');
        return [
            '<div class="col-lg-6">',
            '  <article class="promotion-card h-100">',
            '    <div class="promotion-media">',
            '      <img src="' + esc(media(slide.image)) + '" alt="' + esc(text(slide, 'image_alt') || text(slide, 'title')) + '" loading="lazy">',
            '    </div>',
            '    <div class="promotion-body">',
            '      <span class="promotion-eyebrow">' + esc(text(slide, 'eyebrow')) + '</span>',
            '      <h3 class="promotion-title">' + esc(text(slide, 'title')) + '</h3>',
            '      <p class="promotion-text">' + esc(text(slide, 'text')) + '</p>',
            '      <div class="promotion-actions">',
            cta ? '        <a class="btn btn-primary py-2 px-4" href="' + esc(slide.cta_url || 'booking') + '">' + esc(cta) + '</a>' : '',
            secondary ? '        <a class="btn btn-outline-primary py-2 px-4" href="' + esc(slide.secondary_url || 'menu') + '">' + esc(secondary) + '</a>' : '',
            '      </div>',
            '    </div>',
            '  </article>',
            '</div>'
        ].join('\n');
    }

    function renderPromotions(promotions) {
        var list = (promotions && promotions.slides) || [];
        fill(mount('promotions'), list.map(promotionCard).join(''), '.promotion-help');
    }

    /* -------------------------------------------------------------- partners */
    function partnerCard(partner, wide) {
        var name = partner.name || text(partner, 'name');
        var badge = text(partner, 'badge');
        var cta = text(partner, 'cta');
        var secondary = text(partner, 'secondary');
        var points = lines(text(partner, 'points')).map(function (point) {
            return '<li><i class="fa fa-check" aria-hidden="true"></i>' + esc(point) + '</li>';
        }).join('');
        return [
            '<div class="' + (wide ? 'col-12' : 'col-lg-6') + '">',
            '  <article class="partner-card h-100">',
            '    <div class="partner-media">',
            '      <img src="' + esc(media(partner.logo)) + '" alt="' + esc(text(partner, 'alt') || name) + '" loading="lazy">',
            '    </div>',
            '    <div class="partner-body">',
            badge ? '      <span class="partner-badge">' + esc(badge) + '</span>' : '',
            '      <h3 class="partner-title">' + esc(name) + '</h3>',
            '      <p class="partner-text">' + esc(text(partner, 'description')) + '</p>',
            points ? '      <ul class="partner-points">' + points + '</ul>' : '',
            '      <div class="partner-actions">',
            cta ? '        <a class="btn btn-primary py-2 px-4" href="' + esc(partner.cta_url || 'menu') + '">' + esc(cta) + '</a>' : '',
            secondary ? '        <a class="btn btn-outline-primary py-2 px-4" href="' + esc(partner.secondary_url || 'contact') + '">' + esc(secondary) + '</a>' : '',
            '      </div>',
            '    </div>',
            '  </article>',
            '</div>'
        ].join('\n');
    }

    function renderPartners(list) {
        var wide = list.length === 1;
        fill(mount('partners'), list.map(function (partner) {
            return partnerCard(partner, wide);
        }).join(''));
    }

    /* ------------------------------------------------------------- gallery */
    var GALLERY_ORDER = ['graduation', 'class', 'campus'];
    var GALLERY_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'avif'];
    var GALLERY_MAX_NEW = 100;

    function galleryPhoto(raw) {
        return typeof raw === 'string' ? { image: raw } : (raw || {});
    }

    function galleryBase(photo) {
        return String(galleryPhoto(photo).image || '').split('/').pop().replace(/\.[^.]+$/, '');
    }

    function galleryImageKey(photo) {
        var value = String(galleryPhoto(photo).image || '').replace(/^\/+/, '');
        if (value.indexOf('img/') === 0) value = value.slice(4);
        return value;
    }

    function galleryCategory(photo) {
        if (photo.category) return slug(photo.category) || 'other';
        var base = galleryBase(photo);
        return slug(base.split(/[-_\s]+/)[0]) || 'other';
    }

    function galleryLabel(category) {
        var labels = LABELS[lang].galleryCategories || {};
        if (labels[category]) return labels[category];
        return String(category || 'Other')
            .replace(/[-_]+/g, ' ')
            .replace(/\b[a-z]/g, function (ch) { return ch.toUpperCase(); });
    }

    function galleryDefaultCaption(photo, category) {
        var base = galleryBase(photo);
        var number = base.match(/-(\d+)$/);
        if (number) return galleryLabel(category) + ' ' + number[1];
        return base.replace(/[-_]+/g, ' ').replace(/^\w/, function (ch) { return ch.toUpperCase(); });
    }

    function galleryItem(raw) {
        var photo = galleryPhoto(raw);
        if (!photo.image) return '';
        var category = galleryCategory(photo);
        var caption = text(photo, 'caption') || galleryDefaultCaption(photo, category);
        var alt = text(photo, 'alt') || caption;
        return [
            '<figure class="gallery-item" data-filter-item data-category="' + esc(category) + '">',
            '  <div class="gallery-media">',
            '    <img src="' + esc(media(photo.image)) + '" alt="' + esc(alt) + '" loading="lazy" decoding="async">',
            '  </div>',
            '  <figcaption>' + esc(caption) + '</figcaption>',
            '</figure>'
        ].join('\n');
    }

    function sortGallery(photos) {
        return photos.slice().sort(function (a, b) {
            var pa = galleryPhoto(a);
            var pb = galleryPhoto(b);
            var ca = galleryCategory(pa);
            var cb = galleryCategory(pb);
            var ai = GALLERY_ORDER.indexOf(ca);
            var bi = GALLERY_ORDER.indexOf(cb);
            var ar = ai === -1 ? GALLERY_ORDER.length : ai;
            var br = bi === -1 ? GALLERY_ORDER.length : bi;
            if (ar !== br) return ar - br;
            if (ca !== cb) return ca.localeCompare(cb);
            return galleryBase(pa).localeCompare(galleryBase(pb), undefined, { numeric: true, sensitivity: 'base' });
        });
    }

    function galleryExtensions(photos, category) {
        var list = [];
        photos.forEach(function (raw) {
            var photo = galleryPhoto(raw);
            if (!photo.image || galleryCategory(photo) !== category) return;
            var match = String(photo.image).match(/\.([a-z0-9]+)(?:[?#].*)?$/i);
            if (!match) return;
            var ext = match[1].toLowerCase();
            if (list.indexOf(ext) === -1) list.push(ext);
        });
        GALLERY_EXTENSIONS.forEach(function (ext) {
            if (list.indexOf(ext) === -1) list.push(ext);
        });
        return list;
    }

    function probeGalleryImage(url) {
        if (typeof fetch !== 'function') return Promise.resolve(false);
        return fetch(url, { method: 'HEAD', cache: 'no-store' }).then(function (res) {
            if (!res.ok) return false;
            var type = (res.headers && res.headers.get('content-type')) || '';
            return !type || type.indexOf('image/') === 0;
        }).catch(function () { return false; });
    }

    function probeGalleryIndex(category, index, extensions) {
        var position = 0;
        function next() {
            if (position >= extensions.length) return Promise.resolve('');
            var ext = extensions[position++];
            var url = 'img/gallery/' + encodeURIComponent(category) + '-' + index + '.' + ext;
            return probeGalleryImage(url).then(function (ok) {
                return ok ? 'gallery/' + category + '-' + index + '.' + ext : next();
            });
        }
        return next();
    }

    function discoverGalleryCategory(category, startIndex, extensions, limit) {
        var found = [];
        function next(index) {
            if (index >= limit) return Promise.resolve(found);
            return probeGalleryIndex(category, index, extensions).then(function (image) {
                if (!image) return found;
                found.push({ image: image, category: category });
                return next(index + 1);
            });
        }
        return next(startIndex);
    }

    function discoverGallery(photos) {
        var categories = GALLERY_ORDER.slice();
        photos.forEach(function (raw) {
            var photo = galleryPhoto(raw);
            if (!photo.image) return;
            var category = galleryCategory(photo);
            if (categories.indexOf(category) === -1) categories.push(category);
        });

        var jobs = categories.map(function (category) {
            var max = 0;
            photos.forEach(function (raw) {
                var photo = galleryPhoto(raw);
                if (!photo.image || galleryCategory(photo) !== category) return;
                var base = galleryBase(photo);
                var match = base.match(/-(\d+)$/);
                if (!match) return;
                if (slug(base.split(/[-_\s]+/)[0]) !== category) return;
                max = Math.max(max, parseInt(match[1], 10));
            });
            return discoverGalleryCategory(category, max + 1, galleryExtensions(photos, category), max + 1 + GALLERY_MAX_NEW);
        });

        return Promise.all(jobs).then(function (groups) {
            var merged = photos.slice();
            var seen = {};
            merged.forEach(function (raw) {
                var key = galleryImageKey(raw).toLowerCase();
                if (key) seen[key] = true;
            });
            groups.forEach(function (group) {
                group.forEach(function (photo) {
                    var key = photo.image.toLowerCase();
                    if (seen[key]) return;
                    seen[key] = true;
                    merged.push(photo);
                });
            });
            return sortGallery(merged);
        });
    }

    function renderGalleryTabs(photos) {
        var tabs = document.querySelector('[data-cms="gallery-tabs"]');
        if (!tabs) return;
        var categories = [];
        photos.forEach(function (raw) {
            var photo = galleryPhoto(raw);
            if (!photo.image) return;
            var category = galleryCategory(photo);
            if (categories.indexOf(category) === -1) categories.push(category);
        });
        categories.sort(function (a, b) {
            var ai = GALLERY_ORDER.indexOf(a);
            var bi = GALLERY_ORDER.indexOf(b);
            if (ai === -1 && bi === -1) return a.localeCompare(b);
            if (ai === -1) return 1;
            if (bi === -1) return -1;
            return ai - bi;
        });
        var list = ['all'].concat(categories);
        tabs.innerHTML = list.map(function (category, i) {
            var label = category === 'all' ? LABELS[lang].galleryAll : galleryLabel(category);
            return '<button type="button" class="gallery-tab" role="tab" aria-selected="' + (i === 0 ? 'true' : 'false') +
                '" data-filter-category="' + esc(category) + '">' + esc(label) + '</button>';
        }).join('');
    }

    function renderGallery(list) {
        var grid = mount('gallery');
        if (!grid) return;
        var photos = (list || []).filter(function (raw) {
            var photo = galleryPhoto(raw);
            return !!photo.image;
        });
        renderGalleryTabs(photos);
        grid.innerHTML = photos.map(galleryItem).join('');
    }

    /* ---------------------------------------------------------- instructors */
    function instructorCard(person) {
        var site = cache.settings || SOCIAL;
        var name = text(person, 'name');
        var role = text(person, 'role');
        var subject = text(person, 'subject');
        var bio = text(person, 'bio');
        var photo = media(person.photo);

        return [
            '<div class="col-lg-3 col-md-6" data-filter-item data-search="' + esc([name, role, subject, bio].join(' ')) + '">',
            '  <article class="team-item text-center" role="button" tabindex="0" aria-haspopup="dialog" data-instructor',
            '    data-name="' + esc(name) + '" data-role="' + esc(role) + '" data-subject="' + esc(subject) + '"',
            '    data-photo="' + esc(photo) + '" data-bio="' + esc(bio) + '">',
            '    <div class="team-photo">',
            '      <img class="img-fluid" src="' + esc(photo) + '" alt="' + esc(text(person, 'alt') || name || role) + '" loading="lazy">',
            '    </div>',
            '    <h5 class="team-name mb-1">' + esc(name || role) + '</h5>',
            '    <span class="team-role">' + esc(role) + '</span>',
            '    <span class="team-subject">' + esc(subject) + '</span>',
            '    <span class="team-more">' + esc(LABELS[lang].viewProfile) + ' <i class="fa fa-arrow-right" aria-hidden="true"></i></span>',
            '  </article>',
            '</div>'
        ].join('\n');
    }

    function renderInstructors(list) {
        fill(mount('instructors'), list.map(instructorCard).join(''));
    }

    /* ------------------------------------------------------------- settings */
    function settingValue(site, key) {
        var value = site[key + '_' + lang] || site[key + '_en'] || site[key];
        return value == null ? '' : value;
    }

    function renderSettings(site) {
        if (!site) return;
        document.querySelectorAll('[data-setting]').forEach(function (el) {
            var value = settingValue(site, el.getAttribute('data-setting'));
            if (value) el.textContent = value;
        });
        document.querySelectorAll('[data-setting-href]').forEach(function (el) {
            var key = el.getAttribute('data-setting-href');
            var value = site[key];
            if (value) el.setAttribute('href', key === 'email' ? 'mailto:' + value : value);
        });
        document.querySelectorAll('[data-setting-src]').forEach(function (el) {
            var value = settingValue(site, el.getAttribute('data-setting-src'));
            if (value) el.setAttribute('src', media(value));
        });
        document.querySelectorAll('[data-setting-alt]').forEach(function (el) {
            var value = settingValue(site, el.getAttribute('data-setting-alt'));
            if (value) el.setAttribute('alt', value);
        });
    }

    /* --------------------------------------------------------------- video */
    function videoSource(url) {
        var value = String(url || '').trim();
        if (!value) return null;
        var youtube = value.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
        if (youtube) return { type: 'iframe', src: 'https://www.youtube.com/embed/' + youtube[1] + '?autoplay=1&rel=0' };
        var vimeo = value.match(/vimeo\.com\/(?:video\/)?(\d+)/);
        if (vimeo) return { type: 'iframe', src: 'https://player.vimeo.com/video/' + vimeo[1] + '?autoplay=1' };
        if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(value)) return { type: 'video', src: media(value) };
        return null;
    }

    function renderVideo(site) {
        if (!site) return;
        var banner = document.querySelector('[data-video-highlight]');
        var background = banner && banner.querySelector('[data-video-bg]');
        if (background) {
            var bgSource = videoSource(site.video_url);
            var mediaBox = banner.querySelector('.video-highlight-media');
            if (bgSource && bgSource.type === 'video') {
                var poster = settingValue(site, 'video_poster');
                if (poster) background.setAttribute('poster', media(poster));
                if (background.getAttribute('src') !== bgSource.src) background.setAttribute('src', bgSource.src);
            } else {
                background.remove();
                var soundBtn = banner.querySelector('[data-video-sound]');
                if (soundBtn) soundBtn.remove();
                var fallback = settingValue(site, 'video_poster');
                if (mediaBox && fallback && !mediaBox.querySelector('img')) {
                    var img = document.createElement('img');
                    img.src = media(fallback);
                    img.alt = settingValue(site, 'video_poster_alt');
                    mediaBox.insertBefore(img, mediaBox.firstChild);
                }
            }
        }
        var trigger = banner && banner.querySelector('[data-video-play]');
        if (!trigger || banner.getAttribute('data-video-ready') === '1') return;
        banner.setAttribute('data-video-ready', '1');

        var modalEl = document.getElementById('videoHighlightModal');
        var frame = modalEl && modalEl.querySelector('[data-video-frame]');

        trigger.addEventListener('click', function (event) {
            event.preventDefault();
            var source = videoSource(site.video_url);
            if (!source) {
                window.open(site.youtube_url || SOCIAL.youtube_url, '_blank', 'noopener');
                return;
            }
            if (!modalEl || !frame || typeof bootstrap === 'undefined') {
                window.open(source.src, '_blank', 'noopener');
                return;
            }
            frame.innerHTML = source.type === 'video'
                ? '<video src="' + esc(source.src) + '" controls autoplay playsinline></video>'
                : '<iframe src="' + esc(source.src) + '" title="' + esc(settingValue(site, 'video_title')) + '" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>';
            (bootstrap.Modal.getInstance(modalEl) || new bootstrap.Modal(modalEl)).show();
        });

        if (modalEl && frame) {
            modalEl.addEventListener('hidden.bs.modal', function () {
                frame.innerHTML = '';
            });
        }
    }

    /* ------------------------------------------------------------- pipeline */
    function renderAll() {
        if (cache.settings) renderSettings(cache.settings.site);
        if (cache.settings) renderVideo(cache.settings.site);
        if (cache.settings) renderPromotions(cache.settings.promotions);
        if (cache.courses) renderCourses(cache.courses.courses || []);
        if (cache.news) renderNews(cache.news.news || []);
        if (cache.events) renderEvents(cache.events.events || []);
        if (cache.partners) renderPartners(cache.partners.partners || []);
        if (cache.gallery) renderGallery(cache.gallery.photos || []);
        if (cache.instructors) renderInstructors(cache.instructors.instructors || []);
        enhanceCourseCards();
        document.dispatchEvent(new CustomEvent('cms:rendered'));
    }

    var collections = ['settings', 'courses', 'news', 'events', 'partners', 'gallery', 'instructors'];

    function needed(name) {
        if (name === 'settings') return true;
        if (name === 'courses') return !!(mount('courses-local') || mount('courses-intl') || mount('course-options') || mount('contact-course'));
        return !!mount(name);
    }

    var wanted = collections.filter(needed);

    Promise.all(wanted.map(function (name) {
        return load(name).then(function (data) {
            if (data) cache[name] = data;
        });
    })).then(function () {
        if (!cache.gallery) return null;
        return discoverGallery(cache.gallery.photos || []).then(function (photos) {
            cache.gallery.photos = photos;
        });
    }).then(function () {
        lang = document.documentElement.lang === 'km' ? 'km' : 'en';
        renderAll();
    });

    document.addEventListener('sitelangchange', function (e) {
        lang = (e.detail && e.detail.lang) || (document.documentElement.lang === 'km' ? 'km' : 'en');
        renderAll();
    });

    function ensureCourseDetailModal() {
        var modal = document.getElementById('courseDetailModal');
        if (modal) return modal;

        modal = document.createElement('div');
        modal.id = 'courseDetailModal';
        modal.className = 'modal fade course-detail-modal';
        modal.tabIndex = -1;
        modal.setAttribute('aria-hidden', 'true');
        modal.setAttribute('aria-labelledby', 'courseDetailModalTitle');
        modal.innerHTML = [
            '<div class="modal-dialog modal-dialog-centered modal-lg">',
            '  <div class="modal-content">',
            '    <div class="modal-header">',
            '      <div>',
            '        <span class="course-detail-tag"></span>',
            '        <h3 class="modal-title mb-0" id="courseDetailModalTitle"></h3>',
            '      </div>',
            '      <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>',
            '    </div>',
            '    <div class="modal-body">',
            '      <p class="course-detail-curriculum"></p>',
            '      <ul class="course-detail-points"></ul>',
            '      <div class="course-detail-meta"></div>',
            '    </div>',
            '    <div class="modal-footer">',
            '      <a class="btn btn-primary course-detail-enroll" href="booking"></a>',
            '    </div>',
            '  </div>',
            '</div>'
        ].join('');
        document.body.appendChild(modal);
        return modal;
    }

    function enhanceCourseCards() {
        document.querySelectorAll('.course-card').forEach(function (card) {
            var existingActions = card.querySelector(':scope > .course-actions');
            if (!existingActions) {
                var cta = card.querySelector(':scope > .course-cta');
                if (cta) {
                    var actions = document.createElement('div');
                    actions.className = 'course-actions';
                    var detail = document.createElement('button');
                    detail.type = 'button';
                    detail.className = 'course-detail-btn';
                    detail.setAttribute('data-course-detail', '');
                    var code = card.querySelector('.course-code');
                    if (code) detail.setAttribute('data-course-code', code.textContent.trim());
                    detail.textContent = LABELS[lang].viewDetails;
                    cta.parentNode.insertBefore(actions, cta);
                    actions.appendChild(detail);
                    actions.appendChild(cta);
                }
            }

            var detailButton = card.querySelector('[data-course-detail]');
            if (detailButton && detailButton.dataset.enhanced) return;
            if (detailButton) detailButton.dataset.enhanced = 'true';
        });

        var modal = ensureCourseDetailModal();
        var modalTitle = modal.querySelector('.modal-title');
        var modalTag = modal.querySelector('.course-detail-tag');
        var modalCurriculum = modal.querySelector('.course-detail-curriculum');
        var modalPoints = modal.querySelector('.course-detail-points');
        var modalMeta = modal.querySelector('.course-detail-meta');
        var modalEnroll = modal.querySelector('.course-detail-enroll');

        document.querySelectorAll('[data-course-detail]').forEach(function (button) {
            if (button.dataset.modalBound) return;
            button.dataset.modalBound = 'true';
            button.addEventListener('click', function () {
                var card = button.closest('.course-card');
                if (!card) return;

                var title = card.querySelector('.course-title');
                var tag = card.querySelector('.course-tag');
                var curriculum = card.querySelector('.course-curriculum');
                var points = card.querySelectorAll('.course-points li');
                var meta = card.querySelectorAll('.course-meta strong');

                modalTitle.textContent = title ? title.textContent : '';
                modalTag.textContent = tag ? tag.textContent : '';
                modalCurriculum.textContent = curriculum ? curriculum.textContent : '';
                modalPoints.innerHTML = '';
                points.forEach(function (point) {
                    var item = document.createElement('li');
                    item.textContent = point.textContent;
                    modalPoints.appendChild(item);
                });
                modalMeta.innerHTML = '';
                meta.forEach(function (value) {
                    var item = document.createElement('span');
                    item.textContent = value.textContent;
                    modalMeta.appendChild(item);
                });
                modalEnroll.textContent = LABELS[lang].enroll;

                var courseCode = button.getAttribute('data-course-code') || '';
                var courseTitle = title ? title.textContent : '';
                var courseSlug = courseTitle.toLowerCase()
                    .replace(/[^a-z0-9]+/g, '-')
                    .replace(/^-+|-+$/g, '');
                var query = courseCode
                    ? 'code=' + encodeURIComponent(courseCode)
                    : 'course=' + encodeURIComponent(courseSlug);
                window.location.href = 'course-detail.html?' + query;
            });
        });
    }
})();
