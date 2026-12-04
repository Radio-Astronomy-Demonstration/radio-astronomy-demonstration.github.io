/*
 * Draws a navy box behind each text label of the annotated pictures
 * (see _includes/annotated-image.html). The box is sized to fit the text, so
 * labels can be edited without touching any coordinates. Without JavaScript
 * the labels simply get a navy outline (see css/main.css).
 */
(function () {
    'use strict';

    var PADDING_X = 18;
    var PADDING_Y = 6;
    var CORNER_RADIUS = 8;

    function drawBoxes() {
        var pictures = document.querySelectorAll('svg.annotated-image');
        Array.prototype.forEach.call(pictures, function (picture) {
            var drawn = false;
            var labels = picture.querySelectorAll('.annotation-label');
            Array.prototype.forEach.call(labels, function (label) {
                var text = label.querySelector('text');
                var background = label.querySelector('.annotation-label-bg');
                var box = text.getBBox();
                if (!box.width || !box.height) {
                    return; // not laid out yet
                }
                background.setAttribute('x', box.x - PADDING_X);
                background.setAttribute('y', box.y - PADDING_Y);
                background.setAttribute('width', box.width + 2 * PADDING_X);
                background.setAttribute('height', box.height + 2 * PADDING_Y);
                background.setAttribute('rx', CORNER_RADIUS);
                drawn = true;
            });
            if (drawn) {
                picture.classList.add('labels-boxed');
            }
        });
    }

    function init() {
        drawBoxes();
        window.addEventListener('load', drawBoxes);
        if (document.fonts && document.fonts.ready) {
            document.fonts.ready.then(drawBoxes);
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
