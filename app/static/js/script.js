/*
 * PALETICA NEST - CORE LOGIC V3 (FINAL)
 * Fitur: AI Generator, Design Copilot (Vision), Locking, Export, & Tools.
 */

// --- GLOBAL VARIABLES ---
const colorThief = new ColorThief(); // Fallback library (opsional)
let currentPalette = [];
// Array untuk menyimpan status lock (5 slot, null jika tidak dilock)
let lockedColors = [null, null, null, null, null]; 
let currentExportFormat = 'css';

// --- INITIALIZATION ---
document.addEventListener('DOMContentLoaded', () => {
    initTheme();          // 1. Dark/Light Mode
    initTypewriter();     // 2. Animasi Teks Hero
    initNavbarScroll();   // 3. Efek Scroll Navbar
    initMobileMenu();     // 4. Burger Menu HP
    initVisionSimulator();// 5. Filter Buta Warna
    
    // Tools Init
    initContrastChecker();
    initDesignCopilot();  // 6. Design Copilot (Upload Gambar)
    loadHistory();
    injectSVGFilters();   // 7. Inject Filter Matrix ke Body
    
    // Default Mockup Colors (Agar tidak kosong saat dibuka)
    updateMockupColors(['#0f172a', '#6366f1', '#f1f5f9', '#ffffff', '#e2e8f0']);
});

/* =========================================
   1. UI INTERACTION (NAVBAR & THEME)
   ========================================= */
function initMobileMenu() {
    const btn = document.getElementById('hamburgerBtn');
    const menu = document.getElementById('navMenu');
    
    btn.addEventListener('click', () => {
        menu.classList.toggle('active');
        // Ganti icon burger ke silang
        const icon = btn.querySelector('i');
        if (menu.classList.contains('active')) {
            icon.classList.replace('fa-bars', 'fa-xmark');
        } else {
            icon.classList.replace('fa-xmark', 'fa-bars');
        }
    });

    // Tutup menu saat link diklik (UX)
    menu.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            menu.classList.remove('active');
            btn.querySelector('i').classList.replace('fa-xmark', 'fa-bars');
        });
    });
}

function initTheme() {
    const toggleBtn = document.getElementById('themeToggle');
    const body = document.body;
    const icon = toggleBtn.querySelector('i');
    const savedTheme = localStorage.getItem('theme');
    
    if (savedTheme === 'dark') {
        body.setAttribute('data-theme', 'dark');
        icon.classList.replace('fa-moon', 'fa-sun');
    }

    toggleBtn.addEventListener('click', () => {
        const isDark = body.getAttribute('data-theme') === 'dark';
        if (isDark) {
            body.setAttribute('data-theme', 'light');
            icon.classList.replace('fa-sun', 'fa-moon');
            localStorage.setItem('theme', 'light');
        } else {
            body.setAttribute('data-theme', 'dark');
            icon.classList.replace('fa-moon', 'fa-sun');
            localStorage.setItem('theme', 'dark');
        }
    });
}

function initNavbarScroll() {
    const nav = document.querySelector('.navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            nav.style.boxShadow = "var(--shadow-sm)";
            nav.style.padding = "10px 0";
        } else {
            nav.style.boxShadow = "none";
            nav.style.padding = "16px 0";
        }
    });
}

function initTypewriter() {
    const textElement = document.getElementById('typingText');
    const words = ["Bercerita", "Memikat", "Bernyawa", "Elegan", "Harmonis"];
    let wordIndex = 0, charIndex = 0, isDeleting = false;

    function type() {
        const currentWord = words[wordIndex];
        if (isDeleting) {
            textElement.textContent = currentWord.substring(0, charIndex - 1);
            charIndex--;
        } else {
            textElement.textContent = currentWord.substring(0, charIndex + 1);
            charIndex++;
        }

        let typeSpeed = isDeleting ? 50 : 100;
        if (!isDeleting && charIndex === currentWord.length) {
            typeSpeed = 2000; isDeleting = true;
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false; wordIndex = (wordIndex + 1) % words.length; typeSpeed = 500;
        }
        setTimeout(type, typeSpeed);
    }
    type();
}

/* =========================================
   2. AI PALETTE GENERATOR & LOCK SYSTEM
   ========================================= */
async function generatePalette() {
    const input = document.getElementById('themeInput');
    const mode = document.getElementById('modeInput').value;
    const query = input.value.trim();

    if (!query) {
        showToast('Mohon ceritakan tema desain Anda!', 'error');
        input.focus();
        return;
    }

    setLoading(true);

    try {
        const response = await fetch('/generate_palette', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ query: query, mode: mode })
        });

        const data = await response.json();
        if (data.error) throw new Error(data.error);

        // LOGIKA LOCKING: 
        // Gabungkan warna baru dari AI dengan warna yang dikunci user
        let finalColors = data.palette.colors.map((color, index) => {
            // Jika slot lockedColors tidak null, gunakan warna lama (locked)
            // Jika null, gunakan warna baru dari AI
            return lockedColors[index] !== null ? lockedColors[index] : color;
        });

        // Update data palette agar konsisten
        data.palette.colors = finalColors;

        renderPalette(data);
        saveToHistory(query, finalColors);
        showToast('Palet berhasil diracik! ✨', 'success');
        document.getElementById('resultArea').scrollIntoView({ behavior: 'smooth', block: 'center' });

    } catch (err) {
        console.error(err);
        showToast('Gagal terhubung ke AI. Coba lagi.', 'error');
    } finally {
        setLoading(false);
    }
}

function renderPalette(data) {
    const resultArea = document.getElementById('resultArea');
    const container = document.getElementById('colorContainer');
    
    resultArea.classList.remove('hidden');
    document.getElementById('paletteTitle').textContent = data.info.title || "Palet Kustom";
    document.getElementById('paletteMeta').textContent = `Mode: ${data.meta.mode} • Tema: ${data.meta.theme}`;
    document.getElementById('philosophyText').textContent = data.info.philosophy;

    container.innerHTML = '';
    currentPalette = data.palette.colors;

    // Render Warna
    currentPalette.forEach((color, index) => {
        const box = document.createElement('div');
        box.className = 'color-box';
        box.style.backgroundColor = color;
        
        // Cek status lock
        const isLocked = lockedColors[index] !== null;
        const lockIconClass = isLocked ? 'fa-lock' : 'fa-lock-open';
        const lockBtnClass = isLocked ? 'lock-btn locked' : 'lock-btn';

        box.innerHTML = `
            <button class="${lockBtnClass}" onclick="toggleLock(event, ${index}, '${color}')" title="${isLocked ? 'Unlock' : 'Lock Color'}">
                <i class="fa-solid ${lockIconClass}"></i>
            </button>
            <span class="hex-code">${color}</span>
        `;
        
        // Klik box untuk copy (kecuali jika klik tombol gembok)
        box.onclick = (e) => {
            if (!e.target.closest('.lock-btn')) copyToClipboard(color);
        };
        
        container.appendChild(box);
    });

    updateMockupColors(currentPalette);
}

function toggleLock(event, index, color) {
    event.stopPropagation(); // Mencegah copy warna saat klik gembok
    
    const btn = event.currentTarget;
    const icon = btn.querySelector('i');

    if (lockedColors[index]) {
        // Unlock: Kosongkan slot array
        lockedColors[index] = null;
        btn.classList.remove('locked');
        icon.classList.replace('fa-lock', 'fa-lock-open');
    } else {
        // Lock: Simpan warna ke slot array
        lockedColors[index] = color;
        btn.classList.add('locked');
        icon.classList.replace('fa-lock-open', 'fa-lock');
    }
}

/* =========================================
   3. DESIGN COPILOT (IMAGE ANALYSIS)
   ========================================= */
function initDesignCopilot() {
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('imageInput');
    const imgPreview = document.getElementById('imagePreview');
    const loading = document.getElementById('imageLoading');
    const resultPanel = document.getElementById('extractedResultPanel');

    // Trigger input file saat klik area
    dropZone.onclick = () => fileInput.click();
    fileInput.onchange = (e) => processImage(e.target.files[0]);

    // Drag & Drop Handling
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, (e) => { e.preventDefault(); e.stopPropagation(); }, false);
    });

    dropZone.addEventListener('dragover', () => dropZone.style.borderColor = 'var(--primary)');
    dropZone.addEventListener('dragleave', () => dropZone.style.borderColor = 'var(--border-color)');
    dropZone.addEventListener('drop', (e) => {
        dropZone.style.borderColor = 'var(--border-color)';
        if (e.dataTransfer.files.length) processImage(e.dataTransfer.files[0]);
    });

    function processImage(file) {
        if (!file || !file.type.startsWith('image/')) {
            showToast("Mohon upload file gambar.", "error");
            return;
        }

        // UI Reset
        resultPanel.classList.add('hidden');
        loading.classList.remove('hidden');
        dropZone.querySelector('.upload-content').classList.add('hidden');

        const reader = new FileReader();
        reader.onload = async (event) => {
            const base64String = event.target.result;
            imgPreview.src = base64String;
            imgPreview.classList.remove('hidden');
            
            // KIRIM KE BACKEND (/analyze_image)
            try {
                const response = await fetch('/analyze_image', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ image: base64String })
                });

                const data = await response.json();
                if (data.error) throw new Error(data.error);

                renderAnalysisResult(data);
                showToast("Analisis desain selesai! 🎨", "success");

            } catch (err) {
                console.error(err);
                showToast("Gagal menganalisis desain. Coba gambar lain.", "error");
            } finally {
                loading.classList.add('hidden');
            }
        };
        reader.readAsDataURL(file);
    }

    function renderAnalysisResult(data) {
        resultPanel.classList.remove('hidden');

        // 1. Render Skor (Animasi angka)
        animateValue("designScore", 0, data.score, 1500);
        document.getElementById('designCritique').textContent = data.critique;

        // 2. Render Saran
        const suggestionsList = document.getElementById('designSuggestions');
        suggestionsList.innerHTML = '';
        data.suggestions.forEach(s => {
            const li = document.createElement('li');
            li.textContent = s;
            suggestionsList.appendChild(li);
        });

        // 3. Render Warna & Filosofi
        const colorList = document.getElementById('extractedColors');
        colorList.innerHTML = '';
        
        data.colors.forEach(c => {
            const row = document.createElement('div');
            row.className = 'color-row';
            row.innerHTML = `
                <div class="color-dot" style="background:${c.hex}" onclick="copyToClipboard('${c.hex}')" title="Salin ${c.hex}"></div>
                <div class="color-info">
                    <h6>${c.hex}</h6>
                    <p>${c.meaning}</p>
                </div>
            `;
            colorList.appendChild(row);
        });
    }

    // Helper: Animasi Angka Skor
    function animateValue(id, start, end, duration) {
        const obj = document.getElementById(id);
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            obj.innerHTML = Math.floor(progress * (end - start) + start);
            if (progress < 1) window.requestAnimationFrame(step);
        };
        window.requestAnimationFrame(step);
    }
}

/* =========================================
   4. EXPORT CODE MODAL
   ========================================= */
function openExportModal() {
    const modal = document.getElementById('exportModal');
    modal.classList.remove('hidden');
    generateExportCode('css'); // Default tab
}

function closeExportModal() {
    document.getElementById('exportModal').classList.add('hidden');
}

function switchTab(format) {
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    generateExportCode(format);
}

function generateExportCode(format) {
    currentExportFormat = format;
    const display = document.getElementById('codeDisplay');
    // Jika belum ada palet, gunakan default
    const p = currentPalette.length > 0 ? currentPalette : ['#6366f1', '#ec4899', '#a855f7', '#f8fafc', '#0f172a'];
    
    let code = '';
    
    if (format === 'css') {
        code = `:root {\n  --primary: ${p[0]};\n  --secondary: ${p[1]};\n  --accent: ${p[2]};\n  --surface: ${p[3]};\n  --background: ${p[4]};\n}`;
    } else if (format === 'tailwind') {
        code = `// tailwind.config.js\nmodule.exports = {\n  theme: {\n    extend: {\n      colors: {\n        primary: '${p[0]}',\n        secondary: '${p[1]}',\n        accent: '${p[2]}',\n        surface: '${p[3]}',\n        background: '${p[4]}',\n      }\n    }\n  }\n}`;
    } else if (format === 'json') {
        code = JSON.stringify({ palette: p, meta: { generator: "Paletica Nest AI" } }, null, 2);
    }
    
    display.textContent = code;
}

function copyCode() {
    const code = document.getElementById('codeDisplay').textContent;
    navigator.clipboard.writeText(code).then(() => {
        showToast('Kode berhasil disalin! 📋');
    });
}

/* =========================================
   5. VISION SIMULATOR (COLOR BLINDNESS)
   ========================================= */
function initVisionSimulator() {
    const select = document.getElementById('visionSelect');
    const mockup = document.getElementById('uiMockup');

    select.addEventListener('change', (e) => {
        const vision = e.target.value;
        mockup.style.filter = 'none';
        
        if (vision === 'normal') return;
        
        // Apply filter via ID SVG yang di-inject
        mockup.style.filter = `url(#${vision})`;
    });
}

function injectSVGFilters() {
    // Matriks warna medis untuk simulasi buta warna
    const svgContent = `
    <svg style="display: none">
      <defs>
        <filter id="protanopia"><feColorMatrix type="matrix" values="0.567, 0.433, 0, 0, 0 0.558, 0.442, 0, 0, 0 0, 0.242, 0.758, 0, 0 0, 0, 0, 1, 0"/></filter>
        <filter id="deuteranopia"><feColorMatrix type="matrix" values="0.625, 0.375, 0, 0, 0 0.7, 0.3, 0, 0, 0 0, 0.3, 0.7, 0, 0 0, 0, 0, 1, 0"/></filter>
        <filter id="tritanopia"><feColorMatrix type="matrix" values="0.95, 0.05, 0, 0, 0 0, 0.433, 0.567, 0, 0 0, 0.475, 0.525, 0, 0 0, 0, 0, 1, 0"/></filter>
        <filter id="achromatopsia"><feColorMatrix type="matrix" values="0.299, 0.587, 0.114, 0, 0 0.299, 0.587, 0.114, 0, 0 0.299, 0.587, 0.114, 0, 0 0, 0, 0, 1, 0"/></filter>
      </defs>
    </svg>`;
    document.body.insertAdjacentHTML('beforeend', svgContent);
}

/* =========================================
   UTILITIES & TOOLS
   ========================================= */
function updateMockupColors(colors) {
    const mockup = document.getElementById('uiMockup');
    let p = Array.isArray(colors) ? colors : (colors.colors || []);
    
    // Fallback
    if (p.length < 5) p = ['#6366f1', '#ec4899', '#a855f7', '#f8fafc', '#0f172a'];

    const mBody = mockup.querySelector('.mockup-content');
    const mSidebar = mockup.querySelector('.mockup-sidebar');
    const mH1 = mockup.querySelector('.mockup-h1');
    const mBtnPrimary = mockup.querySelector('.mockup-btn.primary');
    const cards = mockup.querySelectorAll('.m-card');

    mBody.style.backgroundColor = p[4];
    mSidebar.style.backgroundColor = p[3];
    mH1.style.color = p[0];
    mBtnPrimary.style.backgroundColor = p[0];
    mBtnPrimary.style.color = getContrastColor(p[0]);

    cards.forEach(card => {
        if (card.classList.contains('highlight')) {
            card.style.backgroundColor = p[1] || p[0];
        } else {
            card.style.backgroundColor = p[3];
        }
    });
}

function initContrastChecker() {
    const inputs = ['fgColor', 'bgColor', 'fgText', 'bgText'];
    inputs.forEach(id => document.getElementById(id).addEventListener('input', updateContrast));

    document.getElementById('swapColors').addEventListener('click', () => {
        const fg = document.getElementById('fgColor').value;
        const bg = document.getElementById('bgColor').value;
        document.getElementById('fgColor').value = bg; document.getElementById('fgText').value = bg;
        document.getElementById('bgColor').value = fg; document.getElementById('bgText').value = fg;
        updateContrast();
    });

    function updateContrast() {
        const fg = document.getElementById('fgColor').value;
        const bg = document.getElementById('bgColor').value;
        document.getElementById('fgText').value = fg;
        document.getElementById('bgText').value = bg;

        const preview = document.getElementById('contrastPreviewBox');
        preview.style.color = fg;
        preview.style.backgroundColor = bg;

        const ratio = calculateRatio(fg, bg);
        document.getElementById('contrastRatio').textContent = ratio + ' : 1';
        updateBadge('wcagAA', ratio >= 4.5);
        updateBadge('wcagAAA', ratio >= 7);
    }
}

// Typography Logic
function updateTypography() {
    document.getElementById('previewHeading').style.fontFamily = document.getElementById('fontHeading').value;
    document.getElementById('previewBody').style.fontFamily = document.getElementById('fontBody').value;
}
document.getElementById('fontHeading').addEventListener('change', updateTypography);
document.getElementById('fontBody').addEventListener('change', updateTypography);

// Helper Functions
function setLoading(isLoading) {
    const btn = document.getElementById('genBtn');
    if (isLoading) {
        btn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Meracik...'; btn.disabled = true;
    } else {
        btn.innerHTML = '<i class="fa-solid fa-wand-magic-sparkles"></i> Generate'; btn.disabled = false;
    }
}

function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => showToast(`Disalin: ${text}`));
}

function showToast(msg, type = 'success') {
    const box = document.getElementById('toastBox');
    const div = document.createElement('div');
    div.className = 'toast';
    const color = type === 'error' ? '#ef4444' : '#22c55e';
    const icon = type === 'error' ? 'triangle-exclamation' : 'check-circle';
    div.innerHTML = `<i class="fa-solid fa-${icon}" style="color:${color}"></i> ${msg}`;
    box.appendChild(div);
    setTimeout(() => div.remove(), 3000);
}

// Download hanya Palette Strip (Revisi User)
function downloadPaletteStrip() {
    const node = document.getElementById('colorContainer');
    if(node.children.length === 0) return showToast("Generate palet dulu!", "error");
    
    html2canvas(node, { scale: 3 }).then(canvas => {
        const link = document.createElement('a');
        link.download = `Paletica-Strip-${Date.now()}.png`;
        link.href = canvas.toDataURL();
        link.click();
    });
}

function setInput(text) { document.getElementById('themeInput').value = text; }

// Math Helpers for Contrast
function calculateRatio(hex1, hex2) {
    const lum1 = luminance(hex1), lum2 = luminance(hex2);
    return ((Math.max(lum1, lum2) + 0.05) / (Math.min(lum1, lum2) + 0.05)).toFixed(2);
}
function luminance(hex) {
    const rgb = hexToRgb(hex);
    const a = [rgb.r, rgb.g, rgb.b].map(v => {
        v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
}
function hexToRgb(hex) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? { r: parseInt(result[1], 16), g: parseInt(result[2], 16), b: parseInt(result[3], 16) } : { r: 0, g: 0, b: 0 };
}
function getContrastColor(hex) {
    const rgb = hexToRgb(hex);
    const yiq = ((rgb.r * 299) + (rgb.g * 587) + (rgb.b * 114)) / 1000;
    return (yiq >= 128) ? '#000000' : '#ffffff';
}
function updateBadge(id, isPass) {
    const el = document.getElementById(id);
    el.textContent = isPass ? "PASS" : "FAIL";
    el.className = isPass ? "pass" : "fail";
    el.style.color = isPass ? "#22c55e" : "#ef4444";
}

// History
function saveToHistory(query, colors) {
    let history = JSON.parse(localStorage.getItem('paletica_history')) || [];
    history.unshift({ query, colors });
    if (history.length > 5) history.pop();
    localStorage.setItem('paletica_history', JSON.stringify(history));
    loadHistory();
}
function loadHistory() {
    const list = document.getElementById('historyListFooter');
    const history = JSON.parse(localStorage.getItem('paletica_history')) || [];
    list.innerHTML = '';
    if (history.length === 0) { list.innerHTML = '<li class="empty">Belum ada riwayat.</li>'; return; }
    history.forEach(item => {
        const li = document.createElement('li');
        const colorDots = item.colors.map(c => `<span style="display:inline-block;width:10px;height:10px;background:${c};border-radius:50%;margin-right:2px;"></span>`).join('');
        li.innerHTML = `<div><strong>${item.query}</strong><br>${colorDots}</div>`;
        li.onclick = () => { document.getElementById('themeInput').value = item.query; generatePalette(); };
        list.appendChild(li);
    });
}
function clearHistory() {
    localStorage.removeItem('paletica_history'); loadHistory(); showToast('Riwayat dihapus.');
}

function togglePassword() {
    const input = document.getElementById("passwordField");
    const icon = document.querySelector(".toggle-password i");

    if (input.type === "password") {
        input.type = "text";
        icon.classList.replace("fa-eye", "fa-eye-slash");
    } else {
        input.type = "password";
        icon.classList.replace("fa-eye-slash", "fa-eye");
    }
}

function toggleRegisterPassword() {
    const input = document.getElementById("registerPassword");
    const icon = input.parentElement.querySelector("i");

    if (input.type === "password") {
        input.type = "text";
        icon.classList.replace("fa-eye", "fa-eye-slash");
    } else {
        input.type = "password";
        icon.classList.replace("fa-eye-slash", "fa-eye");
    }
}

document.addEventListener("DOMContentLoaded", function () {

    // =========================
    // USER DROPDOWN
    // =========================
    const userToggle = document.getElementById("userToggle");
    const userDropdown = document.getElementById("userDropdown");

    if (userToggle && userDropdown) {
        userToggle.addEventListener("click", function (e) {
            e.stopPropagation();
            userDropdown.classList.toggle("show");
        });

        document.addEventListener("click", function () {
            userDropdown.classList.remove("show");
        });
    }

    // =========================
    // THEME TOGGLE
    // =========================
    const themeBtn = document.getElementById("themeToggle");
    const body = document.body;

    if (themeBtn) {
        const icon = themeBtn.querySelector("i");

        // Load saved theme
        const savedTheme = localStorage.getItem("theme") || "dark";
        body.setAttribute("data-theme", savedTheme);

        icon.className =
            savedTheme === "dark"
                ? "fa-solid fa-sun"
                : "fa-solid fa-moon";

        themeBtn.addEventListener("click", function () {
            const currentTheme = body.getAttribute("data-theme");
            const newTheme = currentTheme === "dark" ? "light" : "dark";

            body.setAttribute("data-theme", newTheme);
            localStorage.setItem("theme", newTheme);

            icon.className =
                newTheme === "dark"
                    ? "fa-solid fa-sun"
                    : "fa-solid fa-moon";
        });
    }
});

document.addEventListener("DOMContentLoaded", function () {

    const body = document.body;
    const themeBtn = document.getElementById("themeToggle");

    // =============================
    // LOAD THEME FROM STORAGE
    // =============================
    let savedTheme = localStorage.getItem("theme");

    if (!savedTheme) {
        savedTheme = "dark";
        localStorage.setItem("theme", "dark");
    }

    body.setAttribute("data-theme", savedTheme);

    if (themeBtn) {
        const icon = themeBtn.querySelector("i");

        function updateIcon(theme) {
            if (theme === "dark") {
                icon.className = "fa-solid fa-sun";
            } else {
                icon.className = "fa-solid fa-moon";
            }
        }

        updateIcon(savedTheme);

        themeBtn.addEventListener("click", function () {

            let currentTheme = body.getAttribute("data-theme");
            let newTheme = currentTheme === "dark" ? "light" : "dark";

            body.setAttribute("data-theme", newTheme);
            localStorage.setItem("theme", newTheme);

            updateIcon(newTheme);
        });
    }

});
