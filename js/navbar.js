(function () {
    var page = (window.location.pathname.split('/').pop() || 'index').toLowerCase().replace(/\.html?$/, '') || 'index';
    // Set to true to restore enrollment sections, links, and the booking page.
    var ENROLLMENT_ENABLED = false;

    if (!ENROLLMENT_ENABLED && page === 'booking') {
        window.location.replace('./');
        return;
    }

    var pages = ['booking', 'team', 'news', 'event', 'promotion', 'partner', 'gallery'];
    var onPages = pages.indexOf(page) !== -1;

    function navLink(href, label, key) {
        var active = page === (key || href);
        return '<a href="' + href + '" class="nav-item nav-link' + (active ? ' active' : '') + '">' + label + '</a>';
    }

    var html = [
        '<nav class="navbar navbar-expand-lg navbar-dark bg-dark">',
        '    <a href="./" class="navbar-brand p-0">',
        '        <div class="brand-logos d-flex justify-content-center align-items-center">',
        '            <img src="img/itech-logo.png" alt="I-Tech Media" class="brand-logo itech-logo">',
        '            <div class="logo-divider"></div>',
        '            <img src="img/pearson-logo-nav.png" alt="Pearson Silver Partner" class="brand-logo pearson-logo">',
        '        </div>',
        '    </a>',
        '    <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarCollapse">',
        '        <span class="fa fa-bars"></span>',
        '    </button>',
        '    <div class="collapse navbar-collapse" id="navbarCollapse">',
        '        <div class="navbar-nav ms-auto py-0 pe-4">',
        '            ' + navLink('./', 'Home', 'index'),
        '            ' + navLink('about', 'About'),
        '            ' + navLink('menu', 'Courses'),
        '            <div class="nav-item dropdown">',
        '                <a href="#" class="nav-link dropdown-toggle' + (onPages ? ' active' : '') + '" data-bs-toggle="dropdown">Pages</a>',
        '                <div class="dropdown-menu m-0">',
        '                    <a href="booking" class="dropdown-item">Enroll</a>',
        '                    <a href="team" class="dropdown-item" hidden>Instructors</a>',
        '                    <a href="testimonial" class="dropdown-item" hidden>Testimonials</a>',
        '                    <a href="news" class="dropdown-item">News &amp; Updates</a>',
        '                    <a href="event" class="dropdown-item">Events</a>',
        '                    <a href="promotion" class="dropdown-item">Promotions</a>',
        '                    <a href="gallery" class="dropdown-item">Gallery</a>',
        '                    <a href="partner" class="dropdown-item">Partners</a>',
        '                </div>',
        '            </div>',
        '            ' + navLink('contact', 'Contact'),
        '            <div class="nav-item dropdown language-switcher">',
        '                <a href="#" class="nav-link dropdown-toggle" data-bs-toggle="dropdown" aria-label="Change language"><i class="fa fa-globe me-1"></i><span class="lang-label">EN</span></a>',
        '                <div class="dropdown-menu m-0">',
        '                    <a href="#" class="dropdown-item" data-lang="en">English</a>',
        '                    <a href="#" class="dropdown-item" data-lang="km">ខ្មែរ</a>',
        '                </div>',
        '            </div>',
        '        </div>',
        '        <a href="booking" class="btn btn-primary py-2 px-4">Enroll Now</a>',
        '    </div>',
        '</nav>'
    ].join('\n');

    var mount = document.getElementById('site-navbar');
    if (!mount) return;

    mount.outerHTML = html;

    var enrollmentSections = document.querySelectorAll('[data-enrollment-section]');
    Array.prototype.forEach.call(enrollmentSections, function (section) {
        section.hidden = !ENROLLMENT_ENABLED;
    });

    var robotsMeta = document.querySelector('meta[name="robots"]');
    if (robotsMeta) {
        robotsMeta.setAttribute('content', ENROLLMENT_ENABLED ? 'index, follow' : 'noindex, follow');
    }

    if (!ENROLLMENT_ENABLED) {
        function hideEnrollmentLinks(root) {
            var links = [];
            if (root.nodeType === 1 && root.matches('a[href]')) links.push(root);
            if (root.querySelectorAll) {
                links = links.concat(Array.prototype.slice.call(root.querySelectorAll('a[href]')));
            }
            links.forEach(function (link) {
                try {
                    var target = new URL(link.getAttribute('href'), window.location.href).pathname
                        .toLowerCase().replace(/\/+$/, '').replace(/\.html?$/, '');
                    if (target === '/booking') link.hidden = true;
                } catch (error) {
                    // Ignore non-URL href values such as malformed links.
                }
            });
        }

        hideEnrollmentLinks(document.body);
        if (window.MutationObserver) {
            var enrollmentLinkObserver = new MutationObserver(function (mutations) {
                mutations.forEach(function (mutation) {
                    Array.prototype.forEach.call(mutation.addedNodes, hideEnrollmentLinks);
                });
            });
            enrollmentLinkObserver.observe(document.body, { childList: true, subtree: true });
        }
    }

    // A sticky element only sticks while its parent is in view. The placeholder
    // sits in a wrapper that ends after the hero, so promote the navbar to the
    // page wrapper so it can stay pinned for the whole page.
    var nav = document.querySelector('.navbar');
    if (nav && nav.parentNode && nav.parentNode.parentNode) {
        var shell = nav.parentNode.parentNode;
        if (shell.firstElementChild !== nav) {
            shell.insertBefore(nav, shell.firstElementChild);
        }
    }
})();
