/*
 * Copyright (c) 2015-2026 SugarCRM Inc.
 */
(function() {
    var BDT = window.BDT;

    // This runs INSIDE the DevTools panel window context
    window.handleSidecarEvent = function(message) {
        if (!message) return;

        // 1. Route the data to the correct sub-view
        // For example, if it's an AppStream event, send it to the AppStream view
        if (message.payload && message.payload.type) {
            // Trigger a Backbone event that your sub-views (AppStream, Structure) listen for
            BDT.page.trigger('sidecar:activity', message.payload);
        }
        
        // 2. If it's the "ready" signal from our injection, refresh the metadata view
        if (message.type === 'ready') {
            BDT.page.trigger('sidecar:ready');
        }
    };

    BDT.panel = {
        render: function() {
            // Initialize your main Backbone view here
            this.view = new BDT.views.Panel({
                el: $('#main')
            });
            this.view.render();
        }
    };
})();