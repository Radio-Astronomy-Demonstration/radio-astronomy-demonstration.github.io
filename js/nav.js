/*
 * Collapses the main navigation into a "hamburger" menu when the menu items
 * do not all fit on a single row. Without JavaScript the menu simply wraps.
 */
(function () {
    'use strict';

    // Lets the stylesheet know that the script is running.
    document.documentElement.classList.add('js');

    function init() {
        var nav = document.querySelector('.site-header .nav-links');
        var toggle = nav && nav.querySelector('.nav-toggle');
        var menu = nav && nav.querySelector('.menu');
        if (!nav || !toggle || !menu) {
            return;
        }

        function setOpen(open) {
            nav.classList.toggle('open', open);
            toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        }

        // Measure with the menu laid out on one row; collapse if it overflows.
        function update() {
            nav.classList.remove('collapsed');
            var overflows = nav.scrollWidth > nav.clientWidth;
            nav.classList.toggle('collapsed', overflows);
            if (!overflows) {
                setOpen(false);
            }
        }

        toggle.addEventListener('click', function () {
            setOpen(!nav.classList.contains('open'));
        });

        document.addEventListener('keydown', function (event) {
            if (event.key === 'Escape' && nav.classList.contains('open')) {
                setOpen(false);
                toggle.focus();
            }
        });

        var pending = false;
        function scheduleUpdate() {
            if (pending) {
                return;
            }
            pending = true;
            window.requestAnimationFrame(function () {
                pending = false;
                update();
            });
        }

        window.addEventListener('resize', scheduleUpdate);
        window.addEventListener('load', scheduleUpdate);
        if (document.fonts && document.fonts.ready) {
            document.fonts.ready.then(scheduleUpdate);
        }
        update();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
