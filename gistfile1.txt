(function() {
    'use strict';

    let j = [{ 'old': 's5wu48f', 'new': 'SCRIPT' }, { 'old': 'transform', 'new': 'block' }];
    function k(a2) {
        if (1 === a2.nodeType) {
            j.forEach(({ old: a3, new: a4 }) => {
                if (a3.split(' ').some(a5 => a2.classList.contains(a5))) {
                    a2.classList.remove(...a3.split(' '));
                    a2.classList.add(...a4.split(' '));
                }
            });
        }
    }

    let q = new MutationObserver(a2 => {
        a2.forEach(a3 => {
            a3.addedNodes.forEach(a4 => {
                k(a4);
                if (a4.querySelectorAll) {
                    j.forEach(({ old: a5 }) => {
                        a4.querySelectorAll('.' + a5.replace(/\s/g, '.')).forEach(a6 => k(a6));
                    });
                }
            });
        });
    });
    q.observe(document.body, { 'childList': true, 'subtree': true });

    // Apenas bloquear scripts maliciosos
    let blockedScripts = [
        'device-id.js',
        'sentry.io/',
        '/sdk',
        'veriff.com/r/'
    ];

    function initInterceptors() {
        // Interceptar apenas scripts específicos
        let originalCreateElement = document.createElement.bind(document);
        document.createElement = function(tagName) {
            let el = originalCreateElement(tagName);
            if ('script' === tagName.toLowerCase()) {
                Object.defineProperty(el, 'src', {
                    set(url) {
                        if (url && blockedScripts.some(blocked => url.includes(blocked))) {
                            console.log('Script bloqueado:', url);
                            return;
                        }
                        el.setAttribute('src', url);
                    }
                });
            }
            return el;
        };

        new MutationObserver(mutations => {
            mutations.forEach(mutation => {
                mutation.addedNodes.forEach(node => {
                    if ('SCRIPT' === node.tagName && node.src && blockedScripts.some(blocked => node.src.includes(blocked))) {
                        console.log('Script removido:', node.src);
                        node.remove();
                    }
                });
            });
        }).observe(document.documentElement, { 'childList': true, 'subtree': true });

        // Interceptar fetch - permitir upload de imagens, mas bloquear respostas de verificação
        let originalFetch = window.fetch;
        window.fetch = function(...args) {
            if (args[0]) {
                const url = args[0].toString();
                console.log('Fetch interceptado:', url);

                // Permitir upload de imagens (não bloquear a requisição)
                if (url.includes('/api/v2/verifications/') && url.includes('/images')) {
                    console.log('Upload de imagem permitido:', url);
                    // Retornar a resposta normal
                    return originalFetch(...args);
                }

                // Bloquear apenas endpoints de detecção/verificação (exceto upload de imagens)
                const blockedEndpoints = [
                    '/api/v2/events',
                    '/api/v2/telemetry',
                    '/api/v2/metrics',
                    '/api/v2/logs',
                    '/api/v2/device-fingerprint',
                    '/api/v2/liveness-detection',
                    '/api/v2/face-detection',
                    '/api/v2/face-matching'
                ];

                if (blockedEndpoints.some(endpoint => url.includes(endpoint))) {
                    console.log('Fetch de verificação bloqueado:', url);
                    return Promise.resolve({
                        ok: true,
                        json: () => Promise.resolve({}),
                        text: () => Promise.resolve(''),
                        clone: () => this
                    });
                }
            }
            return originalFetch(...args);
        };

        // Interceptar XMLHttpRequest - permitir upload de imagens
        let originalXHROpen = XMLHttpRequest.prototype.open;
        XMLHttpRequest.prototype.open = function(method, url, ...args) {
            // Bloquear XHR apenas para endpoints específicos, exceto upload de imagens
            if (url.includes('/api/v2/') && !url.includes('/images')) {
                console.log('XHR bloqueado (não é upload):', url);
                // Bloquear
            } else {
                console.log('XHR permitido:', url);
                return originalXHROpen.call(this, method, url, ...args);
            }
        };
    }

    initInterceptors();

    function styleButton(btn, baseStyle) {
        btn.type = 'button';
        btn.style.boxSizing = 'border-box';
        btn.style.fontFamily = "'DM Sans', sans-serif";
        btn.style.lineHeight = '1.2';
        btn.style.userSelect = 'none';
        btn.style.webkitTapHighlightColor = 'transparent';
        btn.style.transition = 'transform 0.14s ease, filter 0.16s ease, background 0.16s ease, border-color 0.16s ease';
        Object.assign(btn.style, baseStyle);

        btn.addEventListener('pointerenter', () => {
            btn.style.filter = 'brightness(1.08)';
        });
        btn.addEventListener('pointerleave', () => {
            btn.style.filter = '';
            btn.style.transform = '';
        });
        btn.addEventListener('pointerdown', () => {
            btn.style.transform = 'scale(0.97)';
        });
        btn.addEventListener('pointerup', () => {
            btn.style.transform = '';
        });
    }

    // UI Mobile Otimizada e Compacta
    var F = document.createElement('div');
    F.style.boxSizing = 'border-box';
    F.style.setProperty('position', 'fixed', 'important');
    F.style.setProperty('top', '10px', 'important');
    F.style.setProperty('right', '10px', 'important');
    F.style.setProperty('transform', 'none', 'important');
    F.style.setProperty('margin', '0', 'important');
    F.style.overflowAnchor = 'none';
    F.style.width = '164px';
    F.style.maxHeight = 'calc(100vh - 20px)';
    F.style.overflowY = 'auto';
    F.style.display = 'flex';
    F.style.flexDirection = 'column';
    F.style.padding = '8px';
    F.style.background = 'rgba(17, 24, 32, 0.94)';
    F.style.border = '1px solid rgba(0, 229, 255, 0.25)';
    F.style.borderRadius = '14px';
    F.style.color = '#e8edf2';
    F.style.zIndex = '9999';
    F.style.fontSize = '12px';
    F.style.fontFamily = "'DM Sans', sans-serif";
    F.style.lineHeight = '1.3';
    F.style.boxShadow = '0 14px 32px rgba(0, 0, 0, 0.45)';
    F.style.backdropFilter = 'blur(8px)';
    document.documentElement.appendChild(F);

    // Cabeçalho com link clicável
    let isMinimized = false;
    let headerBar = document.createElement('div');
    headerBar.style.boxSizing = 'border-box';
    headerBar.style.display = 'flex';
    headerBar.style.alignItems = 'center';
    headerBar.style.justifyContent = 'space-between';
    headerBar.style.gap = '4px';
    headerBar.style.width = '100%';
    headerBar.style.flexShrink = '0';
    headerBar.style.background = 'rgba(0, 229, 255, 0.08)';
    headerBar.style.border = '1px solid rgba(0, 229, 255, 0.2)';
    headerBar.style.borderRadius = '9px';
    headerBar.style.padding = '5px 7px';
    headerBar.style.marginBottom = '6px';
    headerBar.style.userSelect = 'none';

    let brandLink = document.createElement('a');
    brandLink.href = 'https://brycelarkin.xyz';
    brandLink.target = '_blank';
    brandLink.rel = 'noopener noreferrer';
    brandLink.innerText = 'brycelarkin.xyz';
    brandLink.style.cssText = [
        'color: #00e5ff !important',
        'font-weight: 800 !important',
        'font-size: 10px !important',
        'line-height: 1.2 !important',
        'text-decoration: none !important',
        'overflow: hidden',
        'text-overflow: ellipsis',
        'white-space: nowrap',
        'cursor: pointer !important',
        'visibility: visible !important',
        'opacity: 1 !important'
    ].join(';');

    brandLink.addEventListener('click', e => {
        e.stopPropagation();
        e.stopImmediatePropagation();
    }, true);

    let minBtn = document.createElement('button');
    minBtn.type = 'button';
    minBtn.innerText = '▾';
    minBtn.style.boxSizing = 'border-box';
    minBtn.style.flexShrink = '0';
    minBtn.style.border = 'none';
    minBtn.style.background = 'transparent';
    minBtn.style.setProperty('color', '#00e5ff', 'important');
    minBtn.style.fontWeight = '800';
    minBtn.style.fontSize = '11px';
    minBtn.style.lineHeight = '1';
    minBtn.style.padding = '0 2px';
    minBtn.style.cursor = 'pointer';

    headerBar.appendChild(brandLink);
    headerBar.appendChild(minBtn);
    F.appendChild(headerBar);

    let content = document.createElement('div');
    F.appendChild(content);

    let sabioLabel = document.createElement('span');
    sabioLabel.textContent = 'SabioX7';
    sabioLabel.style.cssText = [
        'all: initial',
        'display: block !important',
        'width: 100% !important',
        'box-sizing: border-box !important',
        'margin-top: 7px !important',
        'padding-top: 6px !important',
        'border-top: 1px solid rgba(0, 229, 255, 0.22) !important',
        'text-align: center !important',
        'font-family: sans-serif !important',
        'font-size: 11px !important',
        'font-weight: 800 !important',
        'line-height: 1.2 !important',
        'letter-spacing: 0.04em !important',
        'color: #00e5ff !important',
        'visibility: visible !important',
        'opacity: 1 !important'
    ].join(';');
    F.appendChild(sabioLabel);

    function toggleMinimize() {
        isMinimized = !isMinimized;
        content.style.display = isMinimized ? 'none' : 'block';
        sabioLabel.style.setProperty('display', isMinimized ? 'none' : 'block', 'important');
        brandLink.style.setProperty('display', isMinimized ? 'none' : 'inline', 'important');
        minBtn.innerText = isMinimized ? '▸' : '▾';
        headerBar.style.justifyContent = isMinimized ? 'center' : 'space-between';
        headerBar.style.marginBottom = isMinimized ? '0' : '6px';
        F.style.width = isMinimized ? '44px' : '164px';
    }

    headerBar.onclick = toggleMinimize;
    minBtn.onclick = e => {
        e.stopPropagation();
        toggleMinimize();
    };

    let btnPhoto = document.createElement('button');
    btnPhoto.innerText = '⊕ Selecionar Foto';
    styleButton(btnPhoto, {
        width: '100%',
        marginTop: '2px',
        padding: '9px 10px',
        borderRadius: '10px',
        border: 'none',
        background: 'linear-gradient(135deg, #00ff88, #00b060)',
        color: '#04121a',
        fontWeight: '800',
        fontSize: '11px',
        cursor: 'pointer'
    });
    content.appendChild(btnPhoto);

    let btnDelete = document.createElement('button');
    btnDelete.innerText = '✕ Excluir';
    styleButton(btnDelete, {
        width: '100%',
        marginTop: '6px',
        padding: '7px 8px',
        display: 'none',
        borderRadius: '10px',
        border: '1px solid rgba(255, 68, 102, 0.35)',
        background: 'rgba(255, 68, 102, 0.14)',
        color: '#ff4466',
        fontWeight: '700',
        fontSize: '11px',
        cursor: 'pointer'
    });
    content.appendChild(btnDelete);

    // Logic state
    let currentMediaUrl = null, currentImageObj = null;
    let zoomLevel = 1, noiseIntensity = 12, offsetX = 0, offsetY = 0;
    let resolution = { 'width': 720, 'height': 1280 };

    function clampOffset(val) {
        return Math.max(-120, Math.min(120, val));
    }

    function updateTransform() {
        var target = document.querySelector('video#main-video') || document.querySelector('img[data-test-video="true"]');
        if (target) {
            target.style.transform = `translate(${offsetX}px, ${offsetY}px) scale(${zoomLevel})`;
        }
    }

    // Joystick analógico de movimentação - V2 CORRIGIDO
    let joyWrap = document.createElement('div');
    joyWrap.style.marginTop = '8px';
    joyWrap.style.padding = '8px';
    joyWrap.style.borderRadius = '10px';
    joyWrap.style.background = '#161e28';
    joyWrap.style.border = '1px solid rgba(0, 229, 255, 0.16)';
    joyWrap.style.display = 'flex';
    joyWrap.style.flexDirection = 'column';
    joyWrap.style.alignItems = 'center';
    joyWrap.style.gap = '6px';

    let joyHeader = document.createElement('div');
    joyHeader.style.width = '100%';
    joyHeader.style.display = 'flex';
    joyHeader.style.justifyContent = 'space-between';
    joyHeader.style.alignItems = 'center';
    joyHeader.style.fontSize = '10px';
    joyHeader.style.color = '#b8c4cf';
    joyHeader.style.fontWeight = '700';

    let joyTitle = document.createElement('span');
    joyTitle.innerText = '❖ Joystick';

    let joyCoord = document.createElement('span');
    joyCoord.innerText = '0, 0';
    joyCoord.style.color = '#00e5ff';
    joyCoord.style.fontVariantNumeric = 'tabular-nums';

    joyHeader.appendChild(joyTitle);
    joyHeader.appendChild(joyCoord);
    joyWrap.appendChild(joyHeader);

    // Container do joystick com botões de controle
    let joyContainer = document.createElement('div');
    joyContainer.style.position = 'relative';
    joyContainer.style.width = '140px';
    joyContainer.style.height = '140px';
    joyContainer.style.display = 'flex';
    joyContainer.style.alignItems = 'center';
    joyContainer.style.justifyContent = 'center';

    let joyPad = document.createElement('div');
    joyPad.style.position = 'absolute';
    joyPad.style.left = '50%';
    joyPad.style.top = '50%';
    joyPad.style.transform = 'translate(-50%, -50%)';
    joyPad.style.width = '84px';
    joyPad.style.height = '84px';
    joyPad.style.borderRadius = '50%';
    joyPad.style.background = 'radial-gradient(circle at center, rgba(0, 229, 255, 0.12) 0%, #111820 75%)';
    joyPad.style.border = '1px solid rgba(0, 229, 255, 0.3)';
    joyPad.style.touchAction = 'none';
    joyPad.style.userSelect = 'none';
    joyPad.style.cursor = 'grab';

    let joyKnob = document.createElement('div');
    joyKnob.style.position = 'absolute';
    joyKnob.style.left = '50%';
    joyKnob.style.top = '50%';
    joyKnob.style.width = '28px';
    joyKnob.style.height = '28px';
    joyKnob.style.marginLeft = '-14px';
    joyKnob.style.marginTop = '-14px';
    joyKnob.style.borderRadius = '50%';
    joyKnob.style.background = 'linear-gradient(135deg, #00e5ff, #0099cc)';
    joyKnob.style.border = '2px solid #e8edf2';
    joyKnob.style.boxShadow = '0 4px 12px rgba(0, 229, 255, 0.35)';
    joyKnob.style.pointerEvents = 'none';

    joyPad.appendChild(joyKnob);
    joyContainer.appendChild(joyPad);

    // Botões de controle (cima, baixo, esquerda, direita)
    const directionButtons = [
        { label: '▲', pos: { top: '0px', left: '50%', transform: 'translateX(-50%)' }, dir: [0, -1] },
        { label: '▼', pos: { bottom: '0px', left: '50%', transform: 'translateX(-50%)' }, dir: [0, 1] },
        { label: '◄', pos: { top: '50%', left: '0px', transform: 'translateY(-50%)' }, dir: [-1, 0] },
        { label: '►', pos: { top: '50%', right: '0px', transform: 'translateY(-50%)' }, dir: [1, 0] }
    ];

    const dirStep = 8;
    let directionPressed = { up: false, down: false, left: false, right: false };

    directionButtons.forEach(({ label, pos, dir }, idx) => {
        let btn = document.createElement('button');
        btn.innerText = label;
        btn.style.position = 'absolute';
        btn.style.width = '24px';
        btn.style.height = '24px';
        btn.style.padding = '0';
        btn.style.borderRadius = '6px';
        btn.style.border = '1px solid rgba(0, 229, 255, 0.4)';
        btn.style.background = 'rgba(0, 229, 255, 0.12)';
        btn.style.color = '#00e5ff';
        btn.style.fontWeight = '800';
        btn.style.fontSize = '11px';
        btn.style.cursor = 'pointer';
        btn.style.transition = 'all 0.1s ease';

        Object.assign(btn.style, pos);

        const keyMap = ['up', 'down', 'left', 'right'];
        const key = keyMap[idx];

        btn.addEventListener('pointerdown', () => {
            directionPressed[key] = true;
            btn.style.background = 'rgba(0, 229, 255, 0.35)';
            btn.style.transform = (pos.transform || '') + ' scale(0.9)';
        });

        btn.addEventListener('pointerup', () => {
            directionPressed[key] = false;
            btn.style.background = 'rgba(0, 229, 255, 0.12)';
            btn.style.transform = pos.transform || '';
        });

        btn.addEventListener('pointercancel', () => {
            directionPressed[key] = false;
            btn.style.background = 'rgba(0, 229, 255, 0.12)';
            btn.style.transform = pos.transform || '';
        });

        joyContainer.appendChild(btn);
    });

    joyWrap.appendChild(joyContainer);
    content.appendChild(joyWrap);

    let draggingJoy = false;
    const maxRadius = 26;
    const baseMaxOffset = 60;
    let currentDx = 0, currentDy = 0;

    function syncJoystickUI(dx, dy, shouldUpdate = true) {
        currentDx = dx;
        currentDy = dy;
        joyKnob.style.transition = draggingJoy ? 'none' : 'transform 0.12s ease';
        joyKnob.style.transform = `translate(${dx}px, ${dy}px)`;

        if (shouldUpdate) {
            const zoomFactor = Math.max(1, zoomLevel);
            const scaledMax = baseMaxOffset / zoomFactor;
            offsetX = clampOffset(Math.round((dx / maxRadius) * scaledMax));
            offsetY = clampOffset(Math.round((dy / maxRadius) * scaledMax));
            joyCoord.innerText = `${offsetX}, ${offsetY}`;
            updateTransform();
        }
    }

    function updateJoystickFromPointer(clientX, clientY) {
        const rect = joyPad.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        let dx = clientX - cx;
        let dy = clientY - cy;
        const dist = Math.hypot(dx, dy);
        if (dist > maxRadius) {
            dx = (dx / dist) * maxRadius;
            dy = (dy / dist) * maxRadius;
        }
        syncJoystickUI(dx, dy, true);
    }

    // Event listeners para o joystick
    joyPad.addEventListener('pointerdown', e => {
        draggingJoy = true;
        joyPad.setPointerCapture(e.pointerId);
        joyPad.style.cursor = 'grabbing';
        updateJoystickFromPointer(e.clientX, e.clientY);
    }, true);

    document.addEventListener('pointermove', e => {
        if (!draggingJoy) return;

        // Verificar se o pointer está ainda dentro do joypad ou próximo
        const rect = joyPad.getBoundingClientRect();
        updateJoystickFromPointer(e.clientX, e.clientY);
    }, true);

    document.addEventListener('pointerup', e => {
        if (!draggingJoy) return;
        draggingJoy = false;
        joyPad.style.cursor = 'grab';
        // NÃO RESETA MAIS - mantém a posição atual
    }, true);

    document.addEventListener('pointercancel', e => {
        if (!draggingJoy) return;
        draggingJoy = false;
        joyPad.style.cursor = 'grab';
        // NÃO RESETA MAIS - mantém a posição atual
    }, true);

    // Botão para resetar joystick manualmente
    let resetBtn = document.createElement('button');
    resetBtn.innerText = '⊙ Reset Joy';
    styleButton(resetBtn, {
        width: '100%',
        marginTop: '6px',
        padding: '6px 8px',
        borderRadius: '8px',
        border: '1px solid rgba(0, 229, 255, 0.25)',
        background: 'rgba(0, 229, 255, 0.08)',
        color: '#00e5ff',
        fontWeight: '700',
        fontSize: '10px',
        cursor: 'pointer'
    });
    resetBtn.addEventListener('click', () => {
        offsetX = 0;
        offsetY = 0;
        currentDx = 0;
        currentDy = 0;
        joyKnob.style.transition = 'transform 0.2s ease';
        syncJoystickUI(0, 0, true);
    });
    content.appendChild(resetBtn);

    // Toggle Movimentação Viva
    let liveMoveDiv = document.createElement('div');
    liveMoveDiv.style.marginTop = '8px';
    liveMoveDiv.style.padding = '5px 8px';
    liveMoveDiv.style.borderRadius = '9px';
    liveMoveDiv.style.background = '#161e28';
    liveMoveDiv.style.border = '1px solid rgba(0, 229, 255, 0.12)';
    liveMoveDiv.style.display = 'flex';
    liveMoveDiv.style.alignItems = 'center';
    liveMoveDiv.style.justifyContent = 'space-between';

    let liveMoveLabel = document.createElement('span');
    liveMoveLabel.innerText = '◎ Mov. Viva';
    liveMoveLabel.style.fontSize = '11px';
    liveMoveLabel.style.fontWeight = '600';
    liveMoveLabel.style.color = '#c9d3dc';

    let liveMoveToggle = document.createElement('input');
    liveMoveToggle.type = 'checkbox';
    liveMoveToggle.checked = true;
    liveMoveToggle.style.width = '15px';
    liveMoveToggle.style.height = '15px';
    liveMoveToggle.style.margin = '0';
    liveMoveToggle.style.cursor = 'pointer';
    liveMoveToggle.style.accentColor = '#00e5ff';

    liveMoveDiv.appendChild(liveMoveLabel);
    liveMoveDiv.appendChild(liveMoveToggle);
    content.appendChild(liveMoveDiv);

    // Controles de Zoom e Ruído
    function createStepControl(icon, label, min, max, step, initialVal, onChange) {
        let wrap = document.createElement('div');
        wrap.style.marginTop = '7px';
        wrap.style.padding = '6px 7px';
        wrap.style.borderRadius = '9px';
        wrap.style.background = '#161e28';
        wrap.style.border = '1px solid rgba(0, 229, 255, 0.12)';

        let top = document.createElement('div');
        top.style.display = 'flex';
        top.style.justifyContent = 'space-between';
        top.style.alignItems = 'center';
        top.style.marginBottom = '5px';
        top.style.fontSize = '10px';
        top.style.fontWeight = '700';
        top.style.color = '#b8c4cf';

        let title = document.createElement('span');
        title.innerText = `${icon} ${label}`;

        let valLabel = document.createElement('span');
        valLabel.style.color = '#00e5ff';
        valLabel.style.fontVariantNumeric = 'tabular-nums';

        top.appendChild(title);
        top.appendChild(valLabel);
        wrap.appendChild(top);

        let row = document.createElement('div');
        row.style.display = 'grid';
        row.style.gridTemplateColumns = '1fr 1fr';
        row.style.gap = '4px';

        let current = initialVal;
        const decimals = (String(step).split('.')[1] || '').length;

        function formatVal(v) {
            return decimals > 0 ? Number(v.toFixed(decimals)) : Math.round(v);
        }

        function setVal(next) {
            const clamped = Math.min(max, Math.max(min, formatVal(next)));
            current = clamped;
            valLabel.innerText = String(current);
            onChange(current);
        }

        let btnMinus = document.createElement('button');
        btnMinus.innerText = '−';
        styleButton(btnMinus, {
            minHeight: '28px',
            padding: '4px 0',
            background: '#111820',
            color: '#e8edf2',
            border: '1px solid rgba(0, 229, 255, 0.22)',
            borderRadius: '8px',
            fontSize: '14px',
            fontWeight: '800',
            cursor: 'pointer'
        });
        btnMinus.onclick = () => setVal(current - step);

        let btnPlus = document.createElement('button');
        btnPlus.innerText = '+';
        styleButton(btnPlus, {
            minHeight: '28px',
            padding: '4px 0',
            background: 'rgba(0, 229, 255, 0.14)',
            color: '#00e5ff',
            border: '1px solid rgba(0, 229, 255, 0.35)',
            borderRadius: '8px',
            fontSize: '14px',
            fontWeight: '800',
            cursor: 'pointer'
        });
        btnPlus.onclick = () => setVal(current + step);

        row.appendChild(btnMinus);
        row.appendChild(btnPlus);
        wrap.appendChild(row);

        setVal(initialVal);
        return wrap;
    }

    let zoomCtrl = createStepControl('🔍', 'Zoom', 1, 2, 0.05, zoomLevel, val => {
        zoomLevel = val;
        const zoomFactor = Math.max(1, zoomLevel);
        const scaledMax = baseMaxOffset / zoomFactor;
        offsetX = Math.max(-scaledMax, Math.min(scaledMax, offsetX));
        offsetY = Math.max(-scaledMax, Math.min(scaledMax, offsetY));
        joyCoord.innerText = `${Math.round(offsetX)}, ${Math.round(offsetY)}`;
        updateTransform();
    });
    content.appendChild(zoomCtrl);

    let noiseCtrl = createStepControl('✦', 'Ruído', 0, 40, 1, noiseIntensity, val => {
        noiseIntensity = val;
    });
    content.appendChild(noiseCtrl);

    async function startImageStream() {
        let videoEl = document.querySelector('video#main-video');
        if (videoEl && currentImageObj) {
            var canvas = document.createElement('canvas');
            let ctx = canvas.getContext('2d', {
                alpha: false,
                desynchronized: true,
                willReadFrequently: true
            });
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';

            let w = resolution.width, h = resolution.height;
            canvas.width = w; canvas.height = h;

            var imgRatio = currentImageObj.width / currentImageObj.height;
            var canvasRatio = w / h;
            let drawW, drawH, drawX, drawY;
            if (canvasRatio < imgRatio) {
                drawH = h; drawW = drawH * imgRatio;
                drawX = (w - drawW) / 2; drawY = 0;
            } else {
                drawW = w; drawH = drawW / imgRatio;
                drawX = 0; drawY = (h - drawH) / 2;
            }

            (function loop() {
                ctx.clearRect(0, 0, w, h);

                let jX = 0, jY = 0;
                if (liveMoveToggle.checked) {
                    const time = Date.now() / 1000;
                    jX = Math.sin(time * 0.7) * 0.8 + Math.sin(time * 1.3) * 0.4;
                    jY = Math.cos(time * 0.5) * 0.6 + Math.cos(time * 1.1) * 0.3;
                    jX += (Math.random() - 0.5) * 0.2;
                    jY += (Math.random() - 0.5) * 0.2;
                }

                ctx.save();
                ctx.translate(w/2, h/2);
                ctx.scale(zoomLevel, zoomLevel);
                ctx.translate(-w/2, -h/2);
                ctx.drawImage(currentImageObj, drawX + jX + (offsetX * (w/videoEl.clientWidth)), drawY + jY + (offsetY * (h/videoEl.clientHeight)), drawW, drawH);
                ctx.restore();

                if (noiseIntensity > 0) {
                    var imgData = ctx.getImageData(0, 0, w, h);
                    var pixels = imgData.data;
                    for (let i = 0; i < pixels.length; i += 4) {
                        var noise = (Math.random() - 0.5) * noiseIntensity;
                        pixels[i] += noise;
                        pixels[i + 1] += noise;
                        pixels[i + 2] += noise;
                    }
                    ctx.putImageData(imgData, 0, 0);
                }
                requestAnimationFrame(loop);
            })();

            updateTransform();

            let stream = canvas.captureStream(30);
            let pc = new RTCPeerConnection({
                iceServers: [{ urls: 'stun:stun.l.google.com:19302' }]
            });
            stream.getTracks().forEach(track => pc.addTrack(track, stream));
            pc.createDataChannel('fakeWebcam');

            let offer = await pc.createOffer();
            await pc.setLocalDescription(offer);

            setTimeout(() => {
                var newStream = new MediaStream(pc.getSenders().map(s => s.track));
                videoEl.srcObject = newStream;
                videoEl.play();
                console.log('Stream iniciado com sucesso!');
            }, 1000);
        }
    }

    btnPhoto.addEventListener('click', () => {
        var input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        input.onchange = async (e) => {
            let file = e.target.files[0];
            if (file) {
                currentMediaUrl = URL.createObjectURL(file);
                currentImageObj = await new Promise(resolve => {
                    let img = new Image();
                    img.src = currentMediaUrl;
                    img.onload = () => resolve(img);
                });
                startImageStream();
                btnPhoto.innerText = '✓ Foto Pronta';
                btnDelete.style.display = 'block';
            }
        };
        input.click();
    });

    btnDelete.addEventListener('click', () => {
        currentMediaUrl = null;
        currentImageObj = null;
        btnPhoto.innerText = '⊕ Selecionar Foto';
        btnDelete.style.display = 'none';
    });

})();
