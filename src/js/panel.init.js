/*
 * Copyright (c) 2015-2026 SugarCRM Inc.
 */
$(function() {

    var BDT = window.BDT;

    // 1. Initialize the Main Panel View
    // Note: Use '#main' or 'body' depending on your panel.html structure
    var panel = new BDT.views.Panel({ el: $('body') });
    panel.render();

    /**
     * 2. The Bridge Receiver
     * This global function is called by devtools.init.js whenever 
     * Sidecar activity is detected on the SugarCRM page.
     */
    window.handleSidecarEvent = function(message) {
        if (!message) return;

        // Route the data to the Backbone Event Bus
        if (message.payload) {
            // This triggers an event that your AppStream or Structure views 
            // should listen for using: this.listenTo(BDT.page, 'sidecar:activity', ...)
            BDT.page.trigger('sidecar:activity', message.payload);
        }
        
        // Handle the 'ready' signal to refresh metadata or connections
        if (message.type === 'ready') {
            console.log('Sidecar Debugger: Connection Established');
            BDT.page.trigger('sidecar:ready');
        }
    };
});