// ================================================================
// GILZZ OTP SPAMMER - JavaScript
// ================================================================

const targetInput = document.getElementById('targetInput');
const startBtn = document.getElementById('startBtn');
const stopBtn = document.getElementById('stopBtn');
const apiCount = document.getElementById('apiCount');
const sentCount = document.getElementById('sentCount');
const successCount = document.getElementById('successCount');
const failedCount = document.getElementById('failedCount');
const progressFill = document.getElementById('progressFill');
const progressPercent = document.getElementById('progressPercent');
const statusText = document.getElementById('statusText');
const logBody = document.getElementById('logBody');
const clearLogBtn = document.getElementById('clearLog');

let updateInterval = null;

// ================================================================
// MATRIX BACKGROUND
// ================================================================

const canvas = document.getElementById('matrixCanvas');
const ctx = canvas.getContext('2d');

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

const columns = Math.floor(canvas.width / 16);
const drops = Array(columns).fill(1);

function drawMatrix() {
    ctx.fillStyle = 'rgba(10, 10, 15, 0.05)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#00ff88';
    ctx.font = '14px monospace';

    for (let i = 0; i < drops.length; i++) {
        const char = String.fromCharCode(0x30A0 + Math.random() * 96);
        ctx.fillText(char, i * 16, drops[i] * 16);

        if (drops[i] * 16 > canvas.height && Math.random() > 0.975) {
            drops[i] = 0;
        }
        drops[i]++;
    }
}
setInterval(drawMatrix, 40);

// ================================================================
// ADD LOG
// ================================================================

function addLog(name, status, detail = '') {
    const time = new Date().toLocaleTimeString();
    let className = 'log-info';
    let symbol = 'ℹ️';
    
    if (status === 'SUCCESS') {
        className = 'log-success';
        symbol = '✅';
    } else if (status === 'FAIL' || status === 'ERROR' || status === 'TIMEOUT') {
        className = 'log-fail';
        symbol = '❌';
    } else if (status === 'WAITING' || status === 'ROUND') {
        className = 'log-waiting';
        symbol = '⏳';
    }
    
    const entry = document.createElement('div');
    entry.className = `log-entry ${className}`;
    entry.textContent = `${time} ${symbol} ${name}: ${status} ${detail}`;
    logBody.appendChild(entry);
    logBody.scrollTop = logBody.scrollHeight;
}

// ================================================================
// CLEAR LOG
// ================================================================

clearLogBtn.addEventListener('click', () => {
    logBody.innerHTML = '<div class="log-entry log-info">📋 Log dibersihkan</div>';
});

// ================================================================
// UPDATE UI
// ================================================================

function updateStats() {
    fetch('/api/status')
        .then(res => res.json())
        .then(data => {
            apiCount.textContent = data.total_api || 0;
            sentCount.textContent = data.sent || 0;
            successCount.textContent = data.success || 0;
            failedCount.textContent = data.failed || 0;
            
            const total = data.total_api || 1;
            const progress = Math.min(100, Math.round((data.sent / total) * 100));
            progressFill.style.width = progress + '%';
            progressPercent.textContent = progress + '%';
            
            if (data.running) {
                statusText.textContent = '🚀 Spam sedang berjalan...';
                statusText.style.color = '#00ff88';
                startBtn.disabled = true;
                startBtn.textContent = '⏳ Proses...';
                stopBtn.style.display = 'inline-block';
                if (data.round) {
                    document.querySelector('.progress-status').textContent = `🔄 Round ${data.round} - Loop 15 detik`;
                }
            } else {
                statusText.textContent = '✅ Siap menunggu perintah...';
                statusText.style.color = '#888';
                startBtn.disabled = false;
                startBtn.textContent = '🚀 MULAI SPAM';
                stopBtn.style.display = 'none';
                document.querySelector('.progress-status').textContent = data.sent > 0 ? '✅ Spam selesai!' : '✅ Siap menunggu perintah...';
            }
            
            // Update logs
            if (data.logs && data.logs.length > 0) {
                const lastLogs = data.logs.slice(-10);
                lastLogs.forEach(log => {
                    const exists = Array.from(logBody.children).some(
                        el => el.textContent.includes(log.name) && el.textContent.includes(log.time)
                    );
                    if (!exists) {
                        addLog(log.name, log.status, log.detail || '');
                    }
                });
            }
        })
        .catch(() => {});
}

// ================================================================
// START SPAM
// ================================================================

startBtn.addEventListener('click', function() {
    const target = targetInput.value.trim();
    if (!target) {
        statusText.textContent = '⚠️ Masukkan nomor target terlebih dahulu!';
        statusText.style.color = '#ff4444';
        targetInput.focus();
        return;
    }
    
    // Bersihkan nomor
    const cleanTarget = target.replace(/[^0-9]/g, '');
    if (!cleanTarget) {
        statusText.textContent = '⚠️ Nomor tidak valid!';
        statusText.style.color = '#ff4444';
        return;
    }
    
    logBody.innerHTML = '<div class="log-entry log-info">⏳ Memulai spam...</div>';
    
    fetch('/api/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ target: cleanTarget })
    })
    .then(res => res.json())
    .then(data => {
        if (data.error) {
            statusText.textContent = '❌ ' + data.error;
            statusText.style.color = '#ff4444';
            addLog('SYSTEM', 'ERROR', data.error);
            return;
        }
        statusText.textContent = '🚀 Spam dimulai!';
        statusText.style.color = '#00ff88';
        startBtn.disabled = true;
        startBtn.textContent = '⏳ Proses...';
        stopBtn.style.display = 'inline-block';
        addLog('SYSTEM', 'STARTED', 'Loop 15 detik');
    })
    .catch(err => {
        statusText.textContent = '❌ Error: ' + err.message;
        statusText.style.color = '#ff4444';
    });
});

// ================================================================
// STOP SPAM - 1 KLIK LANGSUNG (BUKAN BERKALI-KALI)
// ================================================================

stopBtn.addEventListener('click', function() {
    // Disable dulu biar ga double click
    stopBtn.disabled = true;
    stopBtn.textContent = '⏳ STOPPING...';
    
    fetch('/api/stop', { method: 'POST' })
        .then(res => res.json())
        .then(data => {
            statusText.textContent = '⏹ Spam dihentikan!';
            statusText.style.color = '#ffaa00';
            startBtn.disabled = false;
            startBtn.textContent = '🚀 MULAI SPAM';
            stopBtn.style.display = 'none';
            stopBtn.disabled = false;
            stopBtn.textContent = '⛔ STOP';
            addLog('SYSTEM', 'STOPPED', 'Dihentikan user (1 klik)');
        })
        .catch(() => {
            // Fallback
            statusText.textContent = '⏹ Spam dihentikan!';
            statusText.style.color = '#ffaa00';
            startBtn.disabled = false;
            startBtn.textContent = '🚀 MULAI SPAM';
            stopBtn.style.display = 'none';
            stopBtn.disabled = false;
            stopBtn.textContent = '⛔ STOP';
        });
});

// ================================================================
// POLLING
// ================================================================

setInterval(updateStats, 1000);
updateStats();

// ================================================================
// KEYBOARD SHORTCUTS
// ================================================================

document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && document.activeElement === targetInput) {
        startBtn.click();
    }
    if (e.key === 'Escape') {
        if (stopBtn.style.display !== 'none') {
            stopBtn.click();
        }
    }
});