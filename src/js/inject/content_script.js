/*
 * Copyright (c) 2015-2026 SugarCRM Inc. Licensed by SugarCRM under the Apache 2.0 license.
 */
(function() {

    // 1. Upward Bridge: Listen for messages from the injected Sidecar Debugger
    window.addEventListener("message", (event) => {
        // Only accept messages from our own sidecar.debug.js script
        if (event.data.source && event.data.source === 'sidecar-debug-tool') {
            // Forward the Sidecar activity (renders, events, metadata) to the background worker
            chrome.runtime.sendMessage(event.data);
        }
    });

    // 2. Downward Bridge: Handle requests from background page (e.g., highlighting components)
    chrome.runtime.onMessage.addListener(function(message, sender) {

        if (message.clearAllContext) {
            $('.context-overlay').remove();
            return;
        }

        var $comp = $('[data-debug-cid="' + message.cid + '"]');

        if ($comp.length === 0) {
            return;
        }
        
        if (message.color) {
            // Remove existing overlay if present to avoid stacking
            $comp.find('.context-overlay').remove();
            
            $comp.append('<div class="context-overlay"></div>');
            var $overlay = $comp.find('.context-overlay');
            var position = getOverlayPosition($comp);
            
            // Apply styles for the highighting effect
            $overlay.css({
                'backgroundColor': message.color,
                'height': position.height,
                'width': $comp.width(),
                'top': position.top,
                'left': position.left,
                'position': 'absolute',
                'pointerEvents': 'none', // Ensure user can still click through the overlay
                'zIndex': 9999,
                'opacity': 0.4
            });
        } else {
            $comp.find('.context-overlay').remove();
        }
    });

    // Helper to calculate where to draw the highlight box on the SugarCRM UI
    function getOverlayPosition($comp) {
        var height = 0;
        var top = 0;
        var left = 0;
        $comp.each(function() {
            var $this = $(this);
            height += $this.height();
            if (height && !top) {
                var offset = $this.offset();
                top = offset.top;
                left = offset.left;
            }
        });
        if (height === 0) {
            if ($comp.children().length > 0) {
                return getOverlayPosition($comp.children());
            }
        }
        return {height: height, top: top, left: left};
    }
})();