/*
 * Copyright (c) 2015-2026 SugarCRM Inc.
 */

// 1. Create the Panel in DevTools
chrome.devtools.panels.create(
    "SugarDebug",
    "img/sugarcube.png",
    "html/panel.html",
    function(panel) {
        let _window; // Reference to the panel's window object

        // 2. Establish a connection to the background service worker
        const port = chrome.runtime.connect({
            name: 'sugar-devtools-relay'
        });

        // 3. Post the tabId immediately so the background knows where to relay messages
        port.postMessage({
            tabId: chrome.devtools.inspectedWindow.tabId,
            init: true
        });

        // 4. Listen for messages coming FROM the background (relayed from the page)
        port.onMessage.addListener(function(message) {
            if (_window) {
                // If the panel UI is open, send the data to it
                _window.handleSidecarEvent(message);
            }
        });

        // 5. When the user actually clicks the "SugarDebug" tab
        panel.onShown.addListener(function tmp(panelWindow) {
            // Save the window reference so we can update the UI
            _window = panelWindow;

            // Release the listener so we don't keep re-initializing
            // panel.onShown.removeListener(tmp); 
        });
    }
);