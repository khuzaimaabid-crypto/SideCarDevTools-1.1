/*
 * Copyright (c) 2015-2026 SugarCRM Inc. Licensed by SugarCRM under the Apache 2.0 license.
 */

// 1. Handle communication between devtools and content script
chrome.runtime.onConnect.addListener(function(port) {
    // Listening to the extension page (DevTools)
    const extensionListener = function(message) {
        // Sending to the content script.
        if (message.tabId) {
            chrome.tabs.sendMessage(message.tabId, message);
        }
    };

    port.onMessage.addListener(extensionListener);

    // Listening to the content script messages
    const contentScriptListener = function(message, sender) {
        // Ensure we only post back to the port if it belongs to the right tab
        port.postMessage(message);
    };

    chrome.runtime.onMessage.addListener(contentScriptListener);

    port.onDisconnect.addListener(function() {
        port.onMessage.removeListener(extensionListener);
        chrome.runtime.onMessage.removeListener(contentScriptListener);
    });
});

// 2. State management (In V3, global variables reset when the worker sleeps)
// We use chrome.storage to persist the 'debug' toggle
let hasAPIs = chrome.webRequest;

// 3. Responds to clicks on the extension's icon (browserAction -> action)
chrome.action.onClicked.addListener(async (tab) => {
    const { debugState } = await chrome.storage.local.get('debugState');
    const newState = !debugState;

    await chrome.storage.local.set({ debugState: newState });

    chrome.action.setTitle({
        title: newState ? 'Sidecar Debug: ON' : 'Sidecar Debug: OFF'
    });
    
    chrome.action.setBadgeText({
        text: newState ? 'ON' : ''
    });

    // Refresh the tab to apply changes
    chrome.tabs.reload(tab.id);

    // webRequest handlers changed (solves caching issues)
    if (hasAPIs) {
        chrome.webRequest.handlerBehaviorChanged();
    }
});

// 4. Injecting the debug script (executeScript -> scripting.executeScript)
if (hasAPIs) {
    chrome.webRequest.onCompleted.addListener(async (details) => {
        const { debugState } = await chrome.storage.local.get('debugState');

        // if we are not in debug mode or the script is a sourcemap, skip
        if (!debugState || details.url.indexOf('sidecar.min.js.map') > 0) {
            return;
        }

        // In V3, you must use the 'scripting' API and have 'scripting' permission in manifest
        chrome.scripting.executeScript({
            target: { tabId: details.tabId },
            files: ['js/debug-mode-injector.js']
        });

    }, {urls: ['*://*/*/sidecar.js*', '*://*/*/sidecar.min.js*']});
}