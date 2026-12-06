/*
 * Lays out the side-by-side pictures (.img-container) of the site:
 *
 *  - Each picture gets a share of the row that depends on its shape: the
 *    wider (landscape) a picture is, the more room it gets. The shares are
 *    set through the --image-weight CSS variable (see css/main.css), so
 *    nothing has to be written by hand in the pages.
 *  - When a row gets too narrow, its pictures are stacked one under the other
 *    instead of side by side (the container gets the "stacked" class).
 *
 * Without JavaScript the pictures simply share the row equally.
 */
(function () {
    'use strict';

    /*
     * How strongly the shape of a picture affects its share of the row.
     *   1    all the pictures in a row get the same height
     *   0    all the pictures in a row get the same width
     * In between, the wider picture gets "a bit more" room than the other one
     * but very wide panoramas do not squeeze their neighbour to nothing.
     */
    var SHAPE_EMPHASIS = 1; //0.75;

    /* Rows narrower than this (in pixels) are stacked instead of side by side. */
    var MIN_SIDE_BY_SIDE_WIDTH = 600;

    function figuresOf(container) {
        return Array.prototype.filter.call(container.children, function (child) {
            return child.tagName === 'FIGURE';
        });
    }

    /* width / height of the picture in a figure, or null if not known (yet) */
    function aspectRatioOf(figure) {
        var drawing = figure.querySelector('svg[viewBox]');
        if (drawing) {
            var box = drawing.viewBox.baseVal;
            return box.height ? box.width / box.height : null;
        }
        var image = figure.querySelector('img');
        if (image && image.naturalWidth && image.naturalHeight) {
            return image.naturalWidth / image.naturalHeight;
        }
        return null;
    }

    function setWeights(container) {
        var figures = figuresOf(container);
        var ratios = figures.map(aspectRatioOf);
        var allKnown = ratios.every(function (ratio) { return ratio !== null; });
        figures.forEach(function (figure, i) {
            if (allKnown) {
                var weight = Math.pow(ratios[i], SHAPE_EMPHASIS);
                figure.style.setProperty('--image-weight', weight.toFixed(3));
            } else {
                figure.style.removeProperty('--image-weight');
            }
        });
    }

    function setStacking(container) {
        // measure the row while it is laid out side by side
        container.classList.remove('stacked');
        var tooNarrow = container.clientWidth < MIN_SIDE_BY_SIDE_WIDTH;
        container.classList.toggle('stacked', tooNarrow && figuresOf(container).length > 1);
    }

    function init() {
        var containers = Array.prototype.slice.call(document.querySelectorAll('.img-container'));

        containers.forEach(function (container) {
            setWeights(container);
            // pictures that are still loading tell us their shape when they arrive
            Array.prototype.forEach.call(container.querySelectorAll('img'), function (image) {
                if (!image.complete) {
                    image.addEventListener('load', function () { setWeights(container); });
                }
            });
        });

        function updateStacking() {
            containers.forEach(setStacking);
        }

        updateStacking();
        if (window.ResizeObserver) {
            var observer = new ResizeObserver(updateStacking);
            observer.observe(document.body);
        } else {
            window.addEventListener('resize', updateStacking);
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
