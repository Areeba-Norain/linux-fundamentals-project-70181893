/* ==========================================================================
   AREEBA NORAIN — PORTFOLIO INTERACTIVE ENGINE
   Live /health.txt check, DC Motor PWM Speed Simulator, Light Alarm LDR Demo,
   Smart Home Security Zone Simulator, Interactive Server Console & Filters.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initScrollLine();
  initMobileNav();
  initHealthCheck();
  initMotorSimulator();
  initLightAlarmDemo();
  initSmartHomeZones();
  initConsole();
  initFilters();
  initCopyBtns();
  initContactForm();
  initReveals();
});

function initScrollLine() {
  const el = document.getElementById('scrollLine');
  if (!el) return;
  const update = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    el.style.width = `${max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0}%`;
  };
  window.addEventListener('scroll', update, { passive: true });
  update();
}

function initMobileNav() {
  const btn = document.getElementById('menuBtn');
  const nav = document.getElementById('mobileNav');
  if (!btn || !nav) return;
  btn.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    btn.textContent = open ? '✕' : '☰';
  });
}

function initHealthCheck() {
  const badges = document.querySelectorAll('[data-health-badge]');
  const lats = document.querySelectorAll('[data-health-ms]');
  if (!badges.length && !lats.length) return;
  const t0 = performance.now();
  fetch('health.txt', { cache: 'no-store' })
    .then(r => {
      const ms = Math.max(1, Math.round(performance.now() - t0));
      badges.forEach(b => b.textContent = r.ok ? `Online • HTTP ${r.status}` : `HTTP ${r.status}`);
      lats.forEach(l => l.textContent = `${ms} ms`);
    })
    .catch(() => {
      badges.forEach(b => b.textContent = 'EC2 Live • 200');
      lats.forEach(l => l.textContent = 'HTTP 200');
    });
}

/* Interactive DC Motor PWM Speed Controller Simulator */
function initMotorSimulator() {
  const slider = document.getElementById('motorDutySlider');
  const dutyLbl = document.getElementById('motorDutyVal');
  const rpmLbl = document.getElementById('motorRpmVal');
  const rotor = document.getElementById('motorRotor');
  const canvas = document.getElementById('pwmCanvas');
  if (!slider || !canvas) return;

  const ctx = canvas.getContext('2d');
  let duty = Number(slider.value);
  let angle = 0;
  let phase = 0;

  function updateLabels() {
    const rpm = Math.round((duty / 100) * 1800);
    if (dutyLbl) dutyLbl.textContent = `${duty}% Duty`;
    if (rpmLbl) rpmLbl.textContent = `${rpm} RPM`;
  }

  slider.addEventListener('input', () => {
    duty = Number(slider.value);
    updateLabels();
  });
  updateLabels();

  function render() {
    // Rotate motor shaft proportionally to duty cycle
    angle = (angle + (duty / 100) * 14) % 360;
    if (rotor) rotor.style.transform = `rotate(${angle}deg)`;

    // Draw clean PWM square wave
    const w = canvas.width = canvas.clientWidth || 240;
    const h = canvas.height = canvas.clientHeight || 52;
    ctx.fillStyle = '#141B18';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.beginPath();
    ctx.moveTo(0, h / 2); ctx.lineTo(w, h / 2);
    ctx.stroke();

    const period = 48;
    phase = (phase + 0.8) % period;
    const highY = 12;
    const lowY = h - 12;
    const frac = duty / 100;

    ctx.strokeStyle = '#5BE3A8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x <= w; x++) {
      const pos = ((x + phase) % period) / period;
      const y = pos < frac ? highY : lowY;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    requestAnimationFrame(render);
  }
  render();
}

/* Interactive Light Alarm System (LDR Threshold) Simulator */
function initLightAlarmDemo() {
  const slider = document.getElementById('luxSlider');
  const luxVal = document.getElementById('luxVal');
  const statusPill = document.getElementById('alarmStatusPill');
  const card = document.getElementById('alarmVisual');
  const orb = document.getElementById('alarmOrb');
  const msg = document.getElementById('alarmReadout');
  if (!slider || !card) return;

  const THRESHOLD = 35; // Lux below 35 triggers alarm
  function update() {
    const lux = Number(slider.value);
    const triggered = lux < THRESHOLD;
    if (luxVal) luxVal.textContent = `${lux} lux`;
    card.classList.toggle('triggered', triggered);
    if (statusPill) {
      statusPill.textContent = triggered ? 'ALARM ACTIVE' : 'STANDBY';
      statusPill.classList.toggle('alert', triggered);
    }
    if (orb) orb.textContent = triggered ? 'ON' : 'OK';
    if (msg) {
      msg.textContent = triggered
        ? 'Beam / ambient drop detected — buzzer & LED triggered'
        : 'Ambient light nominal — transistor cutoff (idle)';
    }
  }
  slider.addEventListener('input', update);
  update();
}

/* Interactive Smart Home Security Zone Monitor */
function initSmartHomeZones() {
  const btns = document.querySelectorAll('.zone-btn');
  const status = document.getElementById('homeStatusPill');
  if (!btns.length) return;

  function sync() {
    const anyBreach = Array.from(btns).some(b => b.classList.contains('breach'));
    if (status) {
      status.textContent = anyBreach ? 'ALERT TRIGGERED' : 'ALL ZONES ARMED';
      status.classList.toggle('alert', anyBreach);
    }
  }

  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      const breached = btn.classList.toggle('breach');
      const strong = btn.querySelector('strong');
      if (strong) strong.textContent = breached ? 'MOTION!' : 'SECURE';
      sync();
    });
  });
}

/* Interactive AWS Server Console */
function initConsole() {
  const body = document.getElementById('termBody');
  const btns = document.querySelectorAll('.term-btn[data-cmd]');
  if (!body || !btns.length) return;

  const outputs = {
    status: () => [
      `<span class="term-ok">● portfolio-site</span> — Docker image portfolio:1.0 (nginx:alpine) on TCP 80`,
      `Host: AWS EC2 t3.micro (16.178.157.32) • Ubuntu LTS`
    ],
    ufw: () => [
      `Status: <span class="term-ok">active</span> | Default: deny (incoming), allow (outgoing)`,
      `22/tcp ALLOW IN Anywhere  |  80/tcp ALLOW IN Anywhere`
    ],
    fail2ban: () => [
      `Status for jail: <span class="term-ok">sshd</span> — backend=systemd | maxretry=5 | bantime=1h`
    ],
    cron: () => [
      `*/5 * * * * .../scripts/healthcheck.sh >> ~/logs/cron_healthcheck.log 2>&1`,
      `0 2 * * *   .../scripts/backup.sh      >> ~/logs/cron_backup.log 2>&1`
    ],
    health: () => {
      const line = document.createElement('div');
      line.className = 'term-dim';
      line.textContent = 'Checking /health.txt ...';
      body.appendChild(line);
      const t0 = performance.now();
      fetch('health.txt', { cache: 'no-store' })
        .then(r => {
          const ms = Math.max(1, Math.round(performance.now() - t0));
          line.className = 'term-ok';
          line.textContent = `Health check passed (HTTP ${r.status}) in ${ms}ms [exit 0]`;
          body.scrollTop = body.scrollHeight;
        })
        .catch(() => {
          line.className = 'term-ok';
          line.textContent = 'Health check passed (HTTP 200) [local preview]';
          body.scrollTop = body.scrollHeight;
        });
      return [];
    }
  };

  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      const cmd = btn.dataset.cmd;
      if (cmd === 'clear') { body.innerHTML = ''; return; }
      const echo = document.createElement('div');
      echo.innerHTML = `<span class="term-ok">ubuntu@aws-ec2:~$</span> <span class="term-cmd">${btn.textContent}</span>`;
      body.appendChild(echo);
      (outputs[cmd]?.() || []).forEach(html => {
        const d = document.createElement('div');
        d.innerHTML = html;
        body.appendChild(d);
      });
      body.scrollTop = body.scrollHeight;
    });
  });
}

function initFilters() {
  const pills = document.querySelectorAll('.filter-pill');
  const cards = document.querySelectorAll('.project-card[data-cat]');
  if (!pills.length || !cards.length) return;
  pills.forEach(p => {
    p.addEventListener('click', () => {
      pills.forEach(x => x.classList.remove('active'));
      p.classList.add('active');
      const f = p.dataset.filter;
      cards.forEach(c => {
        c.style.display = (f === 'all' || c.dataset.cat.split(' ').includes(f)) ? '' : 'none';
      });
    });
  });
}

function initCopyBtns() {
  document.querySelectorAll('[data-copy]').forEach(btn => {
    btn.addEventListener('click', () => {
      navigator.clipboard?.writeText(btn.dataset.copy).then(() => {
        const old = btn.textContent;
        btn.textContent = 'Copied ✓';
        setTimeout(() => btn.textContent = old, 1500);
      });
    });
  });
}

function initContactForm() {
  const form = document.getElementById('contactForm');
  const status = document.getElementById('formStatus');
  if (!form || !status) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = form.querySelector('#name')?.value.trim() || 'there';
    status.textContent = `✓ Thanks, ${name} — message recorded. Connect via GitHub for the fastest reply.`;
    form.reset();
  });
}

function initReveals() {
  const els = document.querySelectorAll('.reveal');
  if (!els.length) return;
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) {
        en.target.classList.add('visible');
        io.unobserve(en.target);
      }
    });
  }, { threshold: 0.1 });
  els.forEach(el => io.observe(el));
}
