/*
 * Copyright (c) 2015-2026 SugarCRM Inc. Licensed by SugarCRM under the Apache 2.0 license.
 */

(function() {
  // Use a modern selector or fallback to document.body to ensure reliability
  const container = document.body || document.documentElement;

  const scriptFiles = [
    'js/inject/sidecar.debug.js',
  ];

  for (let i = 0; i < scriptFiles.length; i++) {
    let s = document.createElement('script');
    s.type = 'text/javascript';
    
    // chrome.extension.getURL is deprecated in Manifest V3
    // Use chrome.runtime.getURL instead
    s.src = chrome.runtime.getURL(scriptFiles[i]);

    // Append using native JS to avoid dependency on jQuery at this stage
    container.appendChild(s);
    
    // Optional: Clean up the script tag after it loads to keep the DOM tidy
    s.onload = function() {
        this.remove();
    };
  }
})();