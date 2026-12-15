(function ($) {
    "use strict";

    // Spinner
    var spinner = function () {
        setTimeout(function () {
            if ($('#spinner').length > 0) {
                $('#spinner').removeClass('show');
            }
        }, 1);
    };
    spinner();
    
    
    // Initiate the wowjs
    new WOW().init();


    // Navbar shadow on scroll (the navbar itself stays pinned at a fixed size)
    $(window).scroll(function () {
        $('.navbar').toggleClass('shadow-sm', $(this).scrollTop() > 45);
    });
    
    
    // Dropdown on mouse hover
    const $dropdown = $(".dropdown");
    const $dropdownToggle = $(".dropdown-toggle");
    const $dropdownMenu = $(".dropdown-menu");
    const showClass = "show";
    
    $(window).on("load resize", function() {
        if (this.matchMedia("(min-width: 992px)").matches) {
            $dropdown.hover(
            function() {
                const $this = $(this);
                $this.addClass(showClass);
                $this.find($dropdownToggle).attr("aria-expanded", "true");
                $this.find($dropdownMenu).addClass(showClass);
            },
            function() {
                const $this = $(this);
                $this.removeClass(showClass);
                $this.find($dropdownToggle).attr("aria-expanded", "false");
                $this.find($dropdownMenu).removeClass(showClass);
            }
            );
        } else {
            $dropdown.off("mouseenter mouseleave");
        }
    });
    
    
    // Back to top button
    $(window).scroll(function () {
        if ($(this).scrollTop() > 300) {
            $('.back-to-top').addClass('show');
        } else {
            $('.back-to-top').removeClass('show');
        }
    });
    $('.back-to-top').click(function () {
        $('html, body').animate({scrollTop: 0}, 1500, 'easeInOutExpo');
        return false;
    });


    // Facts counter
    $('[data-toggle="counter-up"]').counterUp({
        delay: 10,
        time: 2000
    });


    // Modal Video
    $(document).ready(function () {
        var $videoSrc;
        $('.btn-play').click(function () {
            $videoSrc = $(this).data("src");
        });
        console.log($videoSrc);

        $('#videoModal').on('shown.bs.modal', function (e) {
            $("#video").attr('src', $videoSrc + "?autoplay=1&amp;modestbranding=1&amp;showinfo=0");
        })

        $('#videoModal').on('hide.bs.modal', function (e) {
            $("#video").attr('src', $videoSrc);
        })
    });


    // Testimonials carousel
    $(".testimonial-carousel").owlCarousel({
        autoplay: true,
        smartSpeed: 1000,
        center: true,
        margin: 24,
        dots: true,
        loop: true,
        nav : false,
        responsive: {
            0:{
                items:1
            },
            768:{
                items:2
            },
            992:{
                items:3
            }
        }
    });
    
})(jQuery);

/* Local preview fallback: static servers without Vercel's cleanUrls return 404
 * for extensionless page links, so rewrite those links back to .html there. */
(function () {
    "use strict";
    if (typeof fetch !== 'function') return;
    var cleanSupported = false;
    var PAGE_LINK = /^(?![a-z][a-z0-9+.-]*:|\/|#)([A-Za-z0-9_-]+)([?#].*)?$/i;

    function rewriteLink(anchor) {
        if (!anchor || anchor.hasAttribute('data-clean-link')) return;
        var href = anchor.getAttribute('href');
        if (!href) return;
        var match = href.match(PAGE_LINK);
        if (!match) return;
        anchor.setAttribute('href', match[1] + '.html' + (match[2] || ''));
        anchor.setAttribute('data-clean-link', '');
    }

    function rewriteLinks(root) {
        if (cleanSupported || !root) return;
        if (root.matches && root.matches('a[href]')) rewriteLink(root);
        var links = root.querySelectorAll ? root.querySelectorAll('a[href]:not([data-clean-link])') : [];
        for (var i = 0; i < links.length; i++) rewriteLink(links[i]);
    }

    function armFallback() {
        rewriteLinks(document);
        if (typeof MutationObserver === 'undefined' || !document.body) return;
        new MutationObserver(function (mutations) {
            mutations.forEach(function (mutation) {
                if (mutation.type === 'attributes') {
                    rewriteLink(mutation.target);
                    return;
                }
                Array.prototype.forEach.call(mutation.addedNodes, function (node) {
                    if (node.nodeType === 1) rewriteLinks(node);
                });
            });
        }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['href'] });
    }

    fetch(new URL('about', window.location.href).href, { method: 'HEAD', cache: 'no-store' }).then(function (res) {
        if (res.ok) {
            cleanSupported = true;
            return;
        }
        armFallback();
    }).catch(armFallback);
})();

