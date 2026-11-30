// ==UserScript==
// @name         Example Fragment
// @namespace    http://tampermonkey.net/
// @version      1.1
// @description  Open the troop effectivity calculator as a floating window on Illyriad
// @match        *://*.illyriad.co.uk/*
// @match        *://elgea.illyriad.co.uk/*
// @grant        GM_registerMenuCommand
// @run-at       document-end
// ==/UserScript==

(function () {
    'use strict';

    const CALC_URL = 'https://illy.bazoon.town/calculator/troopEffectivity.html';

    function openCalculator() {
        if (document.getElementById('troop-calc-window')) return;

        const win = document.createElement('div');
        win.id = 'troop-calc-window';
        win.style.cssText = `
            position: fixed;
            top: 40px;
            left: 40px;
            width: 1200px;
            height: 750px;
            background: #1a1a1a;
            border: 2px solid #666;
            border-radius: 6px;
            z-index: 99999;
            box-shadow: 0 8px 32px rgba(0,0,0,0.6);
            display: flex;
            flex-direction: column;
            resize: both;
            overflow: hidden;
        `;

        const header = document.createElement('div');
        header.style.cssText = `
            background: #333;
            color: #eee;
            padding: 8px 12px;
            cursor: move;
            user-select: none;
            display: flex;
            justify-content: space-between;
            align-items: center;
            font-family: sans-serif;
            font-size: 14px;
            gap: 12px;
        `;
        header.innerHTML = `
            <span>Troop Efficiency Calculator</span>
            <span>
                <button id="troop-zoom-out" style="margin-right:6px;">−</button>
                <button id="troop-zoom-in">+</button>
                <span id="troop-calc-close" style="margin-left:12px;cursor:pointer;font-weight:bold;">✕</span>
            </span>
        `;

        const iframeWrap = document.createElement('div');
        iframeWrap.style.cssText = 'flex:1; overflow:auto; background:#fff;';

        const iframe = document.createElement('iframe');
        iframe.src = CALC_URL;
        iframe.style.cssText = 'width:100%; height:100%; border:none; transform-origin: 0 0;';

        iframeWrap.appendChild(iframe);
        win.appendChild(header);
        win.appendChild(iframeWrap);
        document.body.appendChild(win);

        document.getElementById('troop-calc-close').onclick = () => win.remove();

        let scale = 1;
        function applyZoom() {
            iframe.style.transform = `scale(${scale})`;
            iframe.style.width = (100 / scale) + '%';
            iframe.style.height = (100 / scale) + '%';
        }
        document.getElementById('troop-zoom-out').onclick = () => {
            scale = Math.max(0.5, scale - 0.1);
            applyZoom();
        };
        document.getElementById('troop-zoom-in').onclick = () => {
            scale = Math.min(1.5, scale + 0.1);
            applyZoom();
        };

        let isDragging = false, startX, startY, startLeft, startTop;
        header.onmousedown = (e) => {
            if (e.target.tagName === 'BUTTON') return;
            isDragging = true;
            startX = e.clientX;
            startY = e.clientY;
            startLeft = win.offsetLeft;
            startTop = win.offsetTop;
            e.preventDefault();
        };
        document.onmousemove = (e) => {
            if (!isDragging) return;
            win.style.left = (startLeft + e.clientX - startX) + 'px';
            win.style.top = (startTop + e.clientY - startY) + 'px';
        };
        document.onmouseup = () => isDragging = false;
    }

function addMilitaryButton() {
    // Military Overview – after Unit Pool fieldset
    if (!document.getElementById('troop-calc-btn')) {
        const legends = document.querySelectorAll('fieldset legend');
        const poolLegend = Array.from(legends).find(leg => /unit\s*pool/i.test(leg.textContent || ''));
        if (poolLegend) {
            const fieldset = poolLegend.closest('fieldset');
            if (fieldset) {
                const btn = document.createElement('button');
                btn.id = 'troop-calc-btn';
                btn.textContent = 'Troop Efficiency';
                btn.style.cssText = `
                    margin: 10px 0 4px 0;
                    padding: 6px 12px;
                    background: #cc0000;
                    color: #fff;
                    border: 1px solid #990000;
                    border-radius: 4px;
                    cursor: pointer;
                    font-size: 13px;
                    display: block;
                `;
                btn.onclick = openCalculator;
                fieldset.parentNode.insertBefore(btn, fieldset.nextSibling);
            }
        }
    }

    // Military Orders page – above the minimap
    if (!document.getElementById('troop-calc-btn-orders')) {
        const minimap = document.querySelector('#minimap, .minimap, canvas, #mapCanvas, [id*="map"], [class*="map"]');
        if (minimap) {
            const btn = document.createElement('button');
            btn.id = 'troop-calc-btn-orders';
            btn.textContent = 'Troop Efficiency';
            btn.style.cssText = `
                margin: 0 0 10px 0;
                padding: 6px 12px;
                background: #cc0000;
                color: #fff;
                border: 1px solid #990000;
                border-radius: 4px;
                cursor: pointer;
                font-size: 13px;
                display: block;
            `;
            btn.onclick = openCalculator;

            // Insert the button directly above the minimap
            minimap.parentNode.insertBefore(btn, minimap);
        }
    }
}

    GM_registerMenuCommand('Open Troop Efficiency Calculator', openCalculator);

    // Try to add the button on load and when the page updates
    addMilitaryButton();
    new MutationObserver(addMilitaryButton).observe(document.body, { childList: true, subtree: true });
})();
