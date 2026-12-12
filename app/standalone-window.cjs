// Generated from app/standalone-window.cts by npm run compile.
"use strict";
const fs = require('node:fs'), { spawn } = require('node:child_process');
module.exports = function openStandalone(url) {
    const candidates = [
        ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'Microsoft Edge'],
        ['C:/Program Files/Microsoft/Edge/Application/msedge.exe', 'Microsoft Edge'],
        ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'Google Chrome'],
    ];
    const browser = candidates.find(([exe]) => fs.existsSync(exe));
    if (!browser)
        throw Error('לא נמצא דפדפן נתמך. אפשר לפתוח את כתובת האפליקציה בדפדפן חיצוני.');
    return new Promise((resolve, reject) => {
        const child = spawn(browser[0], ['--new-window', url], {
            detached: true,
            stdio: 'ignore',
            windowsHide: false,
        });
        child.once('error', reject);
        child.once('spawn', () => {
            child.unref();
            resolve({ browser: browser[1], url });
        });
    });
};
