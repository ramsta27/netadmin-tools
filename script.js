document.addEventListener('DOMContentLoaded', () => {
    lucide.createIcons();
    initTheme();
    fetchPublicIP();
    renderNepaliCalendar();
});

function switchPage(pageId) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    
    const target = document.getElementById(`page-${pageId}`);
    if (target) target.classList.add('active');

    const activeNav = Array.from(document.querySelectorAll('.nav-item')).find(n => n.getAttribute('onclick')?.includes(pageId));
    if (activeNav) activeNav.classList.add('active');
}

function initTheme() {
    const saved = localStorage.getItem('theme') || 'dark';
    document.documentElement.setAttribute('data-theme', saved);
}

function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme');
    const target = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', target);
    localStorage.setItem('theme', target);
}

async function fetchPublicIP() {
    try {
        const res = await fetch('https://ipapi.co/json/');
        const data = await res.json();
        
        document.getElementById('stat-ip').innerText = data.ip || 'Unavailable';
        document.getElementById('ip-v4').innerText = data.ip || '--';
        document.getElementById('ip-isp').innerText = data.org || '--';
        document.getElementById('ip-country').innerText = `${data.country_name || ''} (${data.country_code || '--'})`;
        document.getElementById('ip-city').innerText = `${data.city || ''}, ${data.region || ''}`;
        document.getElementById('ip-timezone').innerText = data.timezone || '--';
        document.getElementById('ip-ua').innerText = navigator.userAgent;
    } catch (err) {
        document.getElementById('stat-ip').innerText = 'API Blocked';
    }
}

function calculateSubnet() {
    const cidr = document.getElementById('subnet-cidr').value;
    const [ip, maskBitsStr] = cidr.split('/');
    const maskBits = parseInt(maskBitsStr) || 24;

    const ipArr = ip.split('.').map(Number);
    const ipNum = (ipArr[0] << 24) | (ipArr[1] << 16) | (ipArr[2] << 8) | ipArr[3];
    const maskNum = (0xFFFFFFFF << (32 - maskBits)) >>> 0;
    const netNum = (ipNum & maskNum) >>> 0;
    const bcastNum = (netNum | (~maskNum >>> 0)) >>> 0;

    const numToIp = n => [(n>>>24)&255, (n>>>16)&255, (n>>>8)&255, n&255].join('.');

    document.getElementById('sub-net').innerText = numToIp(netNum);
    document.getElementById('sub-bcast').innerText = numToIp(bcastNum);
    document.getElementById('sub-mask').innerText = numToIp(maskNum);
    document.getElementById('sub-wildcard').innerText = numToIp((~maskNum >>> 0));
    document.getElementById('sub-first').innerText = numToIp(netNum + 1);
    document.getElementById('sub-last').innerText = numToIp(bcastNum - 1);
    document.getElementById('sub-usable').innerText = (Math.max(0, bcastNum - netNum - 1)).toLocaleString();
    document.getElementById('sub-total').innerText = Math.pow(2, 32 - maskBits).toLocaleString();
}

async function lookupDNS() {
    const domain = document.getElementById('dns-domain').value;
    const type = document.getElementById('dns-type').value;
    const tbody = document.getElementById('dns-results');
    tbody.innerHTML = `<tr><td colspan="4" style="text-align:center;">Querying DNS...</td></tr>`;

    try {
        const res = await fetch(`https://cloudflare-dns.com/dns-query?name=${domain}&type=${type}`, {
            headers: { 'Accept': 'application/dns-json' }
        });
        const data = await res.json();
        
        if (!data.Answer) {
            tbody.innerHTML = `<tr><td colspan="4" style="text-align:center;">No records found.</td></tr>`;
            return;
        }

        tbody.innerHTML = data.Answer.map(ans => `
            <tr>
                <td><strong>${type}</strong></td>
                <td>${ans.name}</td>
                <td>${ans.TTL}s</td>
                <td><code>${ans.data}</code></td>
            </tr>
        `).join('');
    } catch (e) {
        tbody.innerHTML = `<tr><td colspan="4" style="color:var(--danger); text-align:center;">DNS Lookup failed.</td></tr>`;
    }
}

function renderNepaliCalendar() {
    const grid = document.getElementById('np-cal-days');
    grid.innerHTML = '';
    for (let i = 1; i <= 30; i++) {
        const dayEl = document.createElement('div');
        dayEl.className = 'cal-day';
        dayEl.innerHTML = `<span>${i}</span><span style="font-size:0.7rem; color:var(--text-secondary);">Aug ${i + 15}</span>`;
        grid.appendChild(dayEl);
    }
}

function simulateSSH() {
    const term = document.getElementById('remote-terminal');
    term.innerText = `Connecting...\n[Error]: WebSocket Proxy unreachable. Pure client-side browser execution is disabled for safety.`;
}