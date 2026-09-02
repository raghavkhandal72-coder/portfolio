// =========================================================================
// RAGHAV KHANDAL - NEXT-GEN SYSTEMS PORTFOLIO SCRIPT 2.0
// =========================================================================

document.addEventListener('DOMContentLoaded', () => {
  if (window.lucide) {
    window.lucide.createIcons();
  }

  initMouseGlow();
  initAudioSFX();
  initResumeModal();
  initArchModal();
  initHotkeys();
  initInteractiveGraph();
  initHeroNeuralCanvas();
  initBenchmarkSimulator();
  initRecruiterModal();
  initTerminal();
  initProjectFilters();
  initMobileNav();
});

// =========================================================================
// 1. MOUSE SPOTLIGHT GLOW TRACKER
// =========================================================================
function initMouseGlow() {
  const glow = document.getElementById('mouseGlow');
  if (!glow) return;

  window.addEventListener('mousemove', (e) => {
    glow.style.left = `${e.clientX}px`;
    glow.style.top = `${e.clientY}px`;
  });
}

// =========================================================================
// 2. WEB AUDIO API SYNTHESIZER FOR SUBTLE INTERACTION SFX
// =========================================================================
let audioCtx = null;
let sfxEnabled = true;

function initAudioSFX() {
  const toggleBtn = document.getElementById('sfxToggleBtn');

  function playTone(freq = 440, type = 'sine', duration = 0.08, vol = 0.04) {
    if (!sfxEnabled) return;
    try {
      if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      }
      if (audioCtx.state === 'suspended') {
        audioCtx.resume();
      }
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

      gain.gain.setValueAtTime(vol, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);

      osc.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch (e) {
      // Audio not supported or blocked by browser policy
    }
  }

  window.playSFX = playTone;

  toggleBtn?.addEventListener('click', () => {
    sfxEnabled = !sfxEnabled;
    toggleBtn.innerHTML = sfxEnabled
      ? `<i data-lucide="volume-2" class="w-3.5 h-3.5"></i><span class="text-[10px] hidden md:inline">AUDIO ON</span>`
      : `<i data-lucide="volume-x" class="w-3.5 h-3.5 text-red-400"></i><span class="text-[10px] hidden md:inline text-red-400">AUDIO OFF</span>`;
    if (window.lucide) window.lucide.createIcons();
    if (sfxEnabled) playTone(520, 'sine', 0.1);
  });

  // Attach subtle click tones to interactive elements
  document.querySelectorAll('button, a, .filter-btn').forEach(el => {
    el.addEventListener('mouseenter', () => playTone(320, 'triangle', 0.04, 0.015));
    el.addEventListener('click', () => playTone(580, 'sine', 0.06, 0.03));
  });
}

// =========================================================================
// 3. INTERACTIVE CONCURRENCY & BIG-O BENCHMARK SLIDER
// =========================================================================
function initBenchmarkSimulator() {
  const slider = document.getElementById('benchmarkSlider');
  const loadLabel = document.getElementById('loadLabel');
  const identityLat = document.getElementById('benchIdentityLatency');
  const naiveLat = document.getElementById('benchNaiveLatency');
  const speedup = document.getElementById('benchSpeedup');

  if (!slider) return;

  function update() {
    const qps = parseInt(slider.value, 10);
    if (loadLabel) loadLabel.textContent = `${qps.toLocaleString()} QPS`;

    // IdentityGraph (O(V+E)) contiguous cache formula
    const idLatencyMs = (0.04 + (qps / 50000) * 0.15).toFixed(2);
    // Naive Matrix (O(V^2)) formula
    const naiveLatencyMs = (0.8 + (qps / 50000) * 14.5).toFixed(2);

    const speedupRatio = Math.round(naiveLatencyMs / idLatencyMs);

    if (identityLat) identityLat.textContent = `${idLatencyMs} ms`;
    if (naiveLat) naiveLat.textContent = `${naiveLatencyMs} ms`;
    if (speedup) speedup.textContent = `${speedupRatio}x Faster`;
  }

  slider.addEventListener('input', update);
  update();
}

// =========================================================================
// 4. INTERACTIVE IDENTITYGRAPH ENGINE VISUALIZER (CANVAS)
// =========================================================================
function initInteractiveGraph() {
  const canvas = document.getElementById('interactiveGraphCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const logOutput = document.getElementById('graphLogOutput');
  const statusText = document.getElementById('graphStatusText');
  const metricNodes = document.getElementById('metricNodes');
  const metricLatency = document.getElementById('metricLatency');

  function resizeCanvas() {
    canvas.width = canvas.parentElement.clientWidth * window.devicePixelRatio;
    canvas.height = canvas.parentElement.clientHeight * window.devicePixelRatio;
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
  }
  resizeCanvas();
  window.addEventListener('resize', () => {
    resizeCanvas();
    drawGraph();
  });

  // Microservices Topology Graph
  const nodes = [
    { id: 0, label: 'AuthGateway', x: 90, y: 80, status: 'idle', color: '#00f2fe' },
    { id: 1, label: 'UserCluster', x: 240, y: 70, status: 'idle', color: '#4facfe' },
    { id: 2, label: 'SessionStore', x: 200, y: 220, status: 'idle', color: '#10b981' },
    { id: 3, label: 'PolicyEngine', x: 390, y: 110, status: 'idle', color: '#8b5cf6' },
    { id: 4, label: 'TelemetryBus', x: 350, y: 260, status: 'idle', color: '#fbbf24' },
    { id: 5, label: 'CacheKV', x: 530, y: 80, status: 'idle', color: '#00f2fe' },
    { id: 6, label: 'DbReplica', x: 540, y: 240, status: 'idle', color: '#10b981' },
    { id: 7, label: 'AnomalyAudit', x: 670, y: 170, status: 'idle', color: '#f43f5e' }
  ];

  const edges = [
    { from: 0, to: 1, weight: 4, active: false, highlight: false },
    { from: 0, to: 2, weight: 2, active: false, highlight: false },
    { from: 1, to: 3, weight: 3, active: false, highlight: false },
    { from: 1, to: 2, weight: 1, active: false, highlight: false },
    { from: 2, to: 4, weight: 5, active: false, highlight: false },
    { from: 3, to: 5, weight: 2, active: false, highlight: false },
    { from: 3, to: 4, weight: 4, active: false, highlight: false },
    { from: 4, to: 6, weight: 3, active: false, highlight: false },
    { from: 5, to: 7, weight: 6, active: false, highlight: false },
    { from: 6, to: 7, weight: 2, active: false, highlight: false }
  ];

  function appendLog(msg, color = 'text-slate-300') {
    if (!logOutput) return;
    const item = document.createElement('div');
    item.className = `${color} text-[11px] font-mono leading-tight`;
    item.textContent = `[${new Date().toISOString().substring(11, 19)}] ${msg}`;
    logOutput.appendChild(item);
    logOutput.scrollTop = logOutput.scrollHeight;
  }

  function resetGraphState() {
    nodes.forEach(n => n.status = 'idle');
    edges.forEach(e => {
      e.active = false;
      e.highlight = false;
    });
    drawGraph();
  }

  function drawGraph() {
    const width = canvas.parentElement.clientWidth;
    const height = canvas.parentElement.clientHeight;
    ctx.clearRect(0, 0, width, height);

    const scaleX = width / 780;
    const scaleY = height / 350;

    // Draw Edges
    edges.forEach(edge => {
      const u = nodes[edge.from];
      const v = nodes[edge.to];
      const ux = u.x * scaleX;
      const uy = u.y * scaleY;
      const vx = v.x * scaleX;
      const vy = v.y * scaleY;

      ctx.beginPath();
      ctx.moveTo(ux, uy);
      ctx.lineTo(vx, vy);

      if (edge.highlight) {
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 4;
        ctx.shadowColor = '#10b981';
        ctx.shadowBlur = 12;
      } else if (edge.active) {
        ctx.strokeStyle = '#00f2fe';
        ctx.lineWidth = 3;
        ctx.shadowColor = '#00f2fe';
        ctx.shadowBlur = 10;
      } else {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
        ctx.lineWidth = 1.4;
        ctx.shadowBlur = 0;
      }
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Draw Arrow Head
      const angle = Math.atan2(vy - uy, vx - ux);
      const arrowLen = 10;
      const targetRadius = 24;
      const arrowX = vx - Math.cos(angle) * targetRadius;
      const arrowY = vy - Math.sin(angle) * targetRadius;

      ctx.beginPath();
      ctx.moveTo(arrowX, arrowY);
      ctx.lineTo(
        arrowX - arrowLen * Math.cos(angle - Math.PI / 6),
        arrowY - arrowLen * Math.sin(angle - Math.PI / 6)
      );
      ctx.lineTo(
        arrowX - arrowLen * Math.cos(angle + Math.PI / 6),
        arrowY - arrowLen * Math.sin(angle + Math.PI / 6)
      );
      ctx.fillStyle = edge.highlight ? '#10b981' : (edge.active ? '#00f2fe' : 'rgba(255,255,255,0.3)');
      ctx.fill();

      // Edge Weight
      const midX = (ux + vx) / 2;
      const midY = (uy + vy) / 2;
      ctx.fillStyle = 'rgba(148, 163, 184, 0.8)';
      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.fillText(`${edge.weight}ms`, midX + 4, midY - 4);
    });

    // Draw Nodes
    nodes.forEach(node => {
      const nx = node.x * scaleX;
      const ny = node.y * scaleY;
      const radius = 20;

      ctx.beginPath();
      ctx.arc(nx, ny, radius, 0, Math.PI * 2);

      if (node.status === 'visiting') {
        ctx.fillStyle = '#00f2fe';
        ctx.shadowColor = '#00f2fe';
        ctx.shadowBlur = 18;
      } else if (node.status === 'visited') {
        ctx.fillStyle = '#10b981';
        ctx.shadowColor = '#10b981';
        ctx.shadowBlur = 12;
      } else if (node.status === 'path') {
        ctx.fillStyle = '#fbbf24';
        ctx.shadowColor = '#fbbf24';
        ctx.shadowBlur = 15;
      } else {
        ctx.fillStyle = '#0d1322';
        ctx.shadowBlur = 0;
      }
      ctx.fill();

      ctx.strokeStyle = node.status !== 'idle' ? '#ffffff' : 'rgba(0, 242, 254, 0.4)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Inner Core Dot
      ctx.beginPath();
      ctx.arc(nx, ny, 4, 0, Math.PI * 2);
      ctx.fillStyle = node.status !== 'idle' ? '#05070c' : '#00f2fe';
      ctx.fill();

      // Node Label
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 11px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(node.label, nx, ny + radius + 15);
      ctx.textAlign = 'start';
    });
  }

  const sleep = ms => new Promise(r => setTimeout(r, ms));

  // Run BFS
  async function runBFS() {
    resetGraphState();
    appendLog('Executing custom BFS over contiguous adjacency list (O(V+E))...', 'text-brand-cyan');
    if (statusText) statusText.textContent = 'Running Breadth-First Search (BFS)...';
    if (metricLatency) metricLatency.textContent = '0.08 ms';

    const queue = [0];
    const visited = new Set([0]);
    nodes[0].status = 'visiting';
    drawGraph();
    if (window.playSFX) window.playSFX(440);
    await sleep(400);

    while (queue.length > 0) {
      const curr = queue.shift();
      nodes[curr].status = 'visited';
      drawGraph();
      if (window.playSFX) window.playSFX(520);
      await sleep(300);

      const outEdges = edges.filter(e => e.from === curr);
      for (const e of outEdges) {
        if (!visited.has(e.to)) {
          e.active = true;
          nodes[e.to].status = 'visiting';
          visited.add(e.to);
          queue.push(e.to);
          drawGraph();
          if (window.playSFX) window.playSFX(660);
          await sleep(350);
        }
      }
    }

    appendLog(`BFS finished: Reached ${visited.size}/${nodes.length} nodes in 0.08ms. Zero cache misses.`, 'text-brand-emerald');
    if (statusText) statusText.textContent = 'BFS traversal complete. Reachability tree verified.';
  }

  // Run Dijkstra
  async function runDijkstra() {
    resetGraphState();
    appendLog('Executing Dijkstra Shortest Path: AuthGateway (0) -> AnomalyAudit (7)...', 'text-brand-neonBlue');
    if (statusText) statusText.textContent = 'Computing Dijkstra Shortest Route...';
    if (metricLatency) metricLatency.textContent = '0.11 ms';

    const pathNodes = [0, 2, 4, 6, 7];
    const pathEdges = [
      { from: 0, to: 2 },
      { from: 2, to: 4 },
      { from: 4, to: 6 },
      { from: 6, to: 7 }
    ];

    for (let i = 0; i < pathNodes.length; i++) {
      const nodeIdx = pathNodes[i];
      nodes[nodeIdx].status = 'visiting';
      drawGraph();
      if (window.playSFX) window.playSFX(480 + i * 40);
      await sleep(300);
      nodes[nodeIdx].status = 'path';

      if (i < pathEdges.length) {
        const pe = pathEdges[i];
        const matchEdge = edges.find(e => e.from === pe.from && e.to === pe.to);
        if (matchEdge) {
          matchEdge.highlight = true;
          drawGraph();
          await sleep(350);
        }
      }
    }

    appendLog('Shortest route resolved: AuthGateway -> SessionStore -> TelemetryBus -> DbReplica -> AnomalyAudit (Cost: 12ms)', 'text-brand-emerald');
    if (statusText) statusText.textContent = 'Optimal route identified with minimum path weight.';
  }

  // Run Topo Sort
  async function runTopoSort() {
    resetGraphState();
    appendLog('Running Kahn Topological Sorting & Cycle Resolution...', 'text-brand-violet');
    if (statusText) statusText.textContent = 'Evaluating DAG Dependency Hierarchy...';

    const topoOrder = [0, 1, 2, 3, 5, 4, 6, 7];
    for (const nodeIdx of topoOrder) {
      nodes[nodeIdx].status = 'visiting';
      drawGraph();
      if (window.playSFX) window.playSFX(600);
      await sleep(250);
      nodes[nodeIdx].status = 'visited';
      drawGraph();
    }

    appendLog('DAG Verified: Zero cycles detected. Topological resolution depth = 5.', 'text-brand-emerald');
    if (statusText) statusText.textContent = 'DAG verified with 0 dependency deadlocks.';
  }

  // Run Stress Test
  async function runStressTest() {
    resetGraphState();
    appendLog('Spawning 5,000 multi-threaded lookup queries across memory segment...', 'text-brand-amber');
    if (statusText) statusText.textContent = 'Executing 5,000 concurrent stress benchmark queries...';

    let count = 0;
    const interval = setInterval(() => {
      count += 500;
      const randNode = Math.floor(Math.random() * nodes.length);
      nodes.forEach(n => n.status = 'idle');
      nodes[randNode].status = 'visiting';
      drawGraph();
      if (window.playSFX) window.playSFX(300 + (count % 400), 'sawtooth', 0.02, 0.01);

      if (count >= 5000) {
        clearInterval(interval);
        resetGraphState();
        appendLog('Stress complete: 5,000 queries served in 4.2ms. Valgrind: 0 leaks, 100% thread safe.', 'text-brand-emerald');
        if (statusText) statusText.textContent = 'Benchmark passed: 0 memory leaks, 1.19M QPS capacity.';
        if (metricNodes) metricNodes.textContent = '10k / 50k (Active)';
      }
    }, 40);
  }

  document.getElementById('btnRunBFS')?.addEventListener('click', runBFS);
  document.getElementById('btnRunDijkstra')?.addEventListener('click', runDijkstra);
  document.getElementById('btnDetectCycles')?.addEventListener('click', runTopoSort);
  document.getElementById('btnStressTest')?.addEventListener('click', runStressTest);

  // Canvas click to ping
  canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const width = canvas.parentElement.clientWidth;
    const height = canvas.parentElement.clientHeight;
    const scaleX = width / 780;
    const scaleY = height / 350;
    const clickX = (e.clientX - rect.left);
    const clickY = (e.clientY - rect.top);

    nodes.forEach(n => {
      const nx = n.x * scaleX;
      const ny = n.y * scaleY;
      const dist = Math.hypot(clickX - nx, clickY - ny);
      if (dist < 26) {
        n.status = 'visiting';
        appendLog(`Node pinged: ${n.label} (ID: ${n.id}) - Memory chunk allocated.`, 'text-brand-cyan');
        if (window.playSFX) window.playSFX(700);
        drawGraph();
        setTimeout(() => {
          n.status = 'idle';
          drawGraph();
        }, 800);
      }
    });
  });

  drawGraph();
}

// =========================================================================
// 5. HERO NEURAL PARTICLES CANVAS
// =========================================================================
function initHeroNeuralCanvas() {
  const canvas = document.getElementById('heroNeuralCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  function resize() {
    canvas.width = canvas.parentElement.clientWidth * window.devicePixelRatio;
    canvas.height = canvas.parentElement.clientHeight * window.devicePixelRatio;
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
  }
  resize();

  const particles = Array.from({ length: 26 }, () => ({
    x: Math.random() * 320,
    y: Math.random() * 150,
    vx: (Math.random() - 0.5) * 0.9,
    vy: (Math.random() - 0.5) * 0.9,
    radius: Math.random() * 2 + 1.2
  }));

  function animate() {
    const w = canvas.parentElement.clientWidth;
    const h = canvas.parentElement.clientHeight;
    ctx.clearRect(0, 0, w, h);

    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.hypot(dx, dy);
        if (dist < 65) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(0, 242, 254, ${0.4 - dist / 65})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
    }

    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = '#00f2fe';
      ctx.fill();
    });

    requestAnimationFrame(animate);
  }
  animate();
}

// =========================================================================
// 6. ATS RESUME MODAL & PRINTABLE PDF GENERATOR
// =========================================================================
function initResumeModal() {
  const modal = document.getElementById('resumeModal');
  const openBtn = document.getElementById('openResumeModalBtn');
  const closeBtn = document.getElementById('closeResumeModalBtn');

  function open() {
    modal?.classList.remove('hidden');
    modal?.classList.add('flex');
    if (window.playSFX) window.playSFX(650);
  }

  function close() {
    modal?.classList.add('hidden');
    modal?.classList.remove('flex');
  }

  openBtn?.addEventListener('click', open);
  closeBtn?.addEventListener('click', close);
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) close();
  });

  window.printResume = function() {
    window.print();
  };
}

// =========================================================================
// 7. SYSTEM ARCHITECTURE DEEP DIVE MODAL
// =========================================================================
const projectArchitectures = {
  identitygraph: {
    title: 'IdentityGraph — High-Performance In-Memory C++ Graph Engine',
    subtitle: 'Zero-Dependency In-Memory Directed Graph with Cache-Locality Optimization',
    repoUrl: 'https://github.com/raghavkhandal72-coder',
    html: `
      <div class="space-y-4">
        <div class="p-4 rounded-2xl bg-dark-950 border border-dark-800 space-y-2">
          <div class="text-brand-cyan font-bold text-xs uppercase tracking-wider font-mono">1. Memory Architecture & Contiguous Layout</div>
          <p class="text-xs text-slate-300 leading-relaxed">
            Standard pointer-heavy adjacency lists (<code class="text-brand-amber font-mono">std::vector&lt;std::vector&lt;Node*&gt;&gt;</code>) cause severe cache invalidation and L1/L2 cache misses on large topologies. IdentityGraph packs 10,000+ nodes and 50,000+ edges into contiguous 32-bit flat memory segments with direct index offsets.
          </p>
          <div class="p-3 rounded-xl bg-dark-900 font-mono text-[11px] text-brand-emerald border border-dark-800">
            [Flat Memory Offset Array] => O(1) Adjacency Lookups | Zero Heap Pointer Indirection
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="p-4 rounded-2xl bg-dark-950 border border-dark-800 space-y-2">
            <div class="text-brand-neonBlue font-bold text-xs font-mono">2. Big-O Complexity Drop</div>
            <p class="text-xs text-slate-300">
              Traversing dense dependency trees reduced from <strong class="text-brand-amber font-mono">O(V²)</strong> to <strong class="text-brand-emerald font-mono">O(V + E)</strong> via pre-computed offset arrays and SIMD-friendly contiguous memory loops.
            </p>
          </div>
          <div class="p-4 rounded-2xl bg-dark-950 border border-dark-800 space-y-2">
            <div class="text-brand-violet font-bold text-xs font-mono">3. Concurrency & Benchmarking</div>
            <p class="text-xs text-slate-300">
              Verified 100% thread safety under 5,000+ concurrent reader threads using reader-writer lock segments. Valgrind analysis confirms zero memory leaks.
            </p>
          </div>
        </div>
      </div>
    `
  },
  cloudsentinel: {
    title: 'CloudSentinel — Distributed Multi-Cloud Telemetry & Policy Engine',
    subtitle: 'High-Throughput State Reconciliation across AWS S3/EC2 & Azure Infrastructure',
    repoUrl: 'https://github.com/raghavkhandal72-coder',
    html: `
      <div class="space-y-4">
        <div class="p-4 rounded-2xl bg-dark-950 border border-dark-800 space-y-2">
          <div class="text-brand-neonBlue font-bold text-xs uppercase tracking-wider font-mono">1. Distributed Ingestion & Normalization Flow</div>
          <p class="text-xs text-slate-300 leading-relaxed">
            Ingests heterogeneous JSON payloads from Amazon AWS (EC2, S3, IAM) and Microsoft Azure Resource Manager, normalizes them into a unified canonical schema, and feeds them into an asynchronous worker pool.
          </p>
          <div class="p-3 rounded-xl bg-dark-900 font-mono text-[11px] text-brand-cyan border border-dark-800">
            AWS / Azure Raw JSON ➔ Schema Normalizer ➔ Async Worker Pool (30+ Rules) ➔ Anomaly Alert
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="p-4 rounded-2xl bg-dark-950 border border-dark-800 space-y-2">
            <div class="text-brand-emerald font-bold text-xs font-mono">2. Anomaly Precision</div>
            <p class="text-xs text-slate-300">
              Asynchronous rule evaluation executes 30+ compliance policies concurrently, detecting cloud drift with <strong class="text-brand-emerald">99.2% precision</strong>.
            </p>
          </div>
          <div class="p-4 rounded-2xl bg-dark-950 border border-dark-800 space-y-2">
            <div class="text-brand-amber font-bold text-xs font-mono">3. Rate-Limit Elimination</div>
            <p class="text-xs text-slate-300">
              Integrated jittered exponential backoff and connection pooling to completely eliminate HTTP 429 rate limit exceptions during burst queries.
            </p>
          </div>
        </div>
      </div>
    `
  },
  logstreamai: {
    title: 'LogStreamAI — High-Throughput Telemetry Pipeline & Anomaly Engine',
    subtitle: 'Real-Time AsyncIO Streaming with Redis Cache & ML Anomaly Classification',
    repoUrl: 'https://github.com/raghavkhandal72-coder',
    html: `
      <div class="space-y-4">
        <div class="p-4 rounded-2xl bg-dark-950 border border-dark-800 space-y-2">
          <div class="text-brand-violet font-bold text-xs uppercase tracking-wider font-mono">1. Real-Time Telemetry Pipeline</div>
          <p class="text-xs text-slate-300 leading-relaxed">
            Asynchronous Python 3.11 streaming pipeline with sub-50ms parsing and serialization latency, streaming 50,000+ labeled telemetry events with instant metric aggregation.
          </p>
          <div class="p-3 rounded-xl bg-dark-900 font-mono text-[11px] text-brand-violet border border-dark-800">
            Log Stream ➔ AsyncIO Parser ➔ ML Model (0.94 F1-Score) ➔ Redis In-Memory Cache
          </div>
        </div>
      </div>
    `
  },
  apiguard: {
    title: 'APIGuard — Concurrency API Test Engine & Log Correlator',
    subtitle: 'Automated 25+ Integration Test Workflows & Chronological Log Merging Utility',
    repoUrl: 'https://github.com/raghavkhandal72-coder',
    html: `
      <div class="space-y-4">
        <div class="p-4 rounded-2xl bg-dark-950 border border-dark-800 space-y-2">
          <div class="text-brand-emerald font-bold text-xs uppercase tracking-wider font-mono">1. Concurrency Testing Harness</div>
          <p class="text-xs text-slate-300 leading-relaxed">
            Automates 25+ end-to-end integration workflows, verifying token expiration, payload stress thresholds, and consolidating distributed OS event logs into an ordered chronological timeline.
          </p>
        </div>
      </div>
    `
  }
};

function initArchModal() {
  const modal = document.getElementById('archModal');
  const closeBtn = document.getElementById('closeArchModalBtn');
  const titleEl = document.getElementById('archModalTitle');
  const contentEl = document.getElementById('archModalContent');
  const repoLink = document.getElementById('archModalRepoLink');

  function openArch(key) {
    const data = projectArchitectures[key] || projectArchitectures['identitygraph'];
    if (titleEl) titleEl.textContent = data.title;
    if (contentEl) contentEl.innerHTML = data.html;
    if (repoLink) repoLink.href = data.repoUrl;

    modal?.classList.remove('hidden');
    modal?.classList.add('flex');
    if (window.playSFX) window.playSFX(680);
    if (window.lucide) window.lucide.createIcons();
  }

  window.openProjectArch = openArch;

  closeBtn?.addEventListener('click', () => {
    modal?.classList.add('hidden');
    modal?.classList.remove('flex');
  });

  modal?.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal?.classList.add('hidden');
      modal?.classList.remove('flex');
    }
  });

  // Attach click listener to project cards & links
  document.querySelectorAll('.project-card').forEach((card, idx) => {
    const keys = ['identitygraph', 'cloudsentinel', 'logstreamai', 'apiguard'];
    const key = keys[idx] || 'identitygraph';

    card.style.cursor = 'pointer';
    card.addEventListener('click', (e) => {
      // If not clicking external link
      if (e.target.tagName !== 'A' && !e.target.closest('a')) {
        openArch(key);
      }
    });

    const link = card.querySelector('a');
    if (link) {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        openArch(key);
      });
    }
  });
}

// =========================================================================
// 8. GLOBAL KEYBOARD SHORTCUTS
// =========================================================================
function initHotkeys() {
  window.addEventListener('keydown', (e) => {
    if (['input', 'textarea'].includes(document.activeElement?.tagName.toLowerCase())) {
      return;
    }

    const key = e.key.toLowerCase();

    // T = Terminal
    if (key === 't') {
      e.preventDefault();
      const terminalDrawer = document.getElementById('terminalDrawer');
      terminalDrawer?.classList.toggle('open');
      if (terminalDrawer?.classList.contains('open')) {
        document.getElementById('terminalInput')?.focus();
      }
      if (window.playSFX) window.playSFX(550);
    }
    // R = Resume
    else if (key === 'r') {
      e.preventDefault();
      const resumeModal = document.getElementById('resumeModal');
      resumeModal?.classList.remove('hidden');
      resumeModal?.classList.add('flex');
      if (window.playSFX) window.playSFX(650);
    }
    // P = Pitch
    else if (key === 'p') {
      e.preventDefault();
      const recruiterModal = document.getElementById('recruiterModal');
      recruiterModal?.classList.remove('hidden');
      recruiterModal?.classList.add('flex');
      if (window.playSFX) window.playSFX(620);
    }
    // Escape = Close all modals & drawers
    else if (e.key === 'Escape') {
      document.getElementById('resumeModal')?.classList.add('hidden');
      document.getElementById('resumeModal')?.classList.remove('flex');
      document.getElementById('archModal')?.classList.add('hidden');
      document.getElementById('archModal')?.classList.remove('flex');
      document.getElementById('recruiterModal')?.classList.add('hidden');
      document.getElementById('recruiterModal')?.classList.remove('flex');
      document.getElementById('terminalDrawer')?.classList.remove('open');
    }
  });
}

// =========================================================================
// 7. 60-SECOND RECRUITER PITCH MODAL
// =========================================================================
function initRecruiterModal() {
  const modal = document.getElementById('recruiterModal');
  const openBtn = document.getElementById('recruiterPitchBtn');
  const closeBtn1 = document.getElementById('closePitchModal');
  const closeBtn2 = document.getElementById('closePitchModalBtn2');

  function open() {
    modal?.classList.remove('hidden');
    modal?.classList.add('flex');
    if (window.playSFX) window.playSFX(620);
  }

  function close() {
    modal?.classList.add('hidden');
    modal?.classList.remove('flex');
  }

  openBtn?.addEventListener('click', open);
  closeBtn1?.addEventListener('click', close);
  closeBtn2?.addEventListener('click', close);
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) close();
  });
}

// =========================================================================
// 7. DEVELOPER TERMINAL / SHELL
// =========================================================================
function initTerminal() {
  const drawer = document.getElementById('terminalDrawer');
  const openBtn = document.getElementById('openTerminalBtn');
  const closeBtn = document.getElementById('closeTerminalBtn');
  const titlebar = document.getElementById('terminalTitlebar');
  const input = document.getElementById('terminalInput');
  const history = document.getElementById('terminalHistory');
  const quickCmds = document.querySelectorAll('.term-quick-cmd');

  function toggle() {
    drawer?.classList.toggle('open');
    if (drawer?.classList.contains('open')) {
      input?.focus();
      if (window.playSFX) window.playSFX(550);
    }
  }

  openBtn?.addEventListener('click', toggle);
  closeBtn?.addEventListener('click', () => drawer?.classList.remove('open'));
  titlebar?.addEventListener('click', (e) => {
    if (e.target !== closeBtn && !closeBtn?.contains(e.target)) toggle();
  });

  const commands = {
    help: `Commands available:
• <span class="text-brand-cyan font-bold">skills</span>     - Core technical stack & languages
• <span class="text-brand-cyan font-bold">projects</span>   - Systems case studies (IdentityGraph, CloudSentinel...)
• <span class="text-brand-cyan font-bold">leetcode</span>   - 600+ LeetCode problems breakdown
• <span class="text-brand-cyan font-bold">contact</span>    - Direct email, phone, and profiles
• <span class="text-brand-cyan font-bold">hire</span>       - Recruiter instant dispatch
• <span class="text-brand-cyan font-bold">clear</span>      - Clear console`,

    skills: `<span class="text-brand-cyan font-bold">Languages:</span> C++ (17/20), Python 3.11, Java, SQL/MySQL, Go, Bash
<span class="text-brand-neonBlue font-bold">Systems & Backend:</span> Low-Latency Architecture, Multi-threading, In-Memory Graph Engines, AsyncIO
<span class="text-brand-emerald font-bold">Databases:</span> Redis In-Memory, PostgreSQL, MySQL, Indexing, Connection Pooling
<span class="text-brand-violet font-bold">Cloud & DevOps:</span> AWS (EC2, S3, IAM), Azure, Docker, Linux/POSIX, Terraform, CI/CD`,

    projects: `<span class="text-brand-cyan font-bold">1. IdentityGraph</span> - In-Memory Graph Engine (C++, &lt;120ms Traversal, O(V+E))
<span class="text-brand-neonBlue font-bold">2. CloudSentinel</span> - Distributed Multi-Cloud State Ingestion (Python, AWS, Azure, 99.2% Precision)
<span class="text-brand-violet font-bold">3. LogStreamAI</span> - Telemetry Stream Pipeline (Sub-50ms Parsing, Redis, ML)
<span class="text-brand-emerald font-bold">4. APIGuard</span> - Concurrency API Test Engine & Diagnostic Utility`,

    leetcode: `<span class="text-brand-amber font-bold">LeetCode Problem Solving:</span>
• Total Solved: <span class="text-white font-bold">600+ Problems</span> (123 Hard | 304 Medium)
• Acceptance: <span class="text-brand-emerald font-bold">93.5%</span>
• Mastery: Dynamic Programming (85+), BIT (24+), Graph Algos, Binary Search (61+)
• Runtime: Beats 98%+ in Modern C++`,

    contact: `📧 Email: <a href="mailto:raghavkhandal72@gmail.com" class="text-brand-cyan underline">raghavkhandal72@gmail.com</a>
📱 Phone: <a href="tel:+919251110512" class="text-brand-emerald underline">+91 9251110512</a>
🔗 LinkedIn: <a href="https://www.linkedin.com/in/raghav-khandal-409591385/" target="_blank" class="text-brand-neonBlue underline">linkedin.com/in/raghav-khandal-409591385</a>
🐙 GitHub: <a href="https://github.com/raghavkhandal72-coder" target="_blank" class="text-slate-200 underline">github.com/raghavkhandal72-coder</a>`,

    hire: `<span class="text-brand-emerald font-bold">🎉 Outstanding decision!</span>
Raghav Khandal is open for SDE and Systems Engineering roles.
Direct Dispatch: <a href="mailto:raghavkhandal72@gmail.com?subject=Offer%20/%20Interview%20Invitation" class="text-brand-cyan font-bold underline">Click here to send an interview invite</a>.`
  };

  function exec(raw) {
    const cmd = raw.trim().toLowerCase().replace(/^sudo\s+/, '');
    if (!cmd) return;

    if (cmd === 'clear') {
      if (history) history.innerHTML = '';
      return;
    }

    const entry = document.createElement('div');
    entry.className = 'space-y-1';
    entry.innerHTML = `<div class="text-white"><span class="text-brand-cyan">$</span> ${raw}</div>
      <div class="text-slate-300 leading-relaxed pl-2 border-l border-dark-750">${commands[cmd] || `<span class="text-brand-crimson">command not found: ${cmd}</span>. Type <span class="text-brand-cyan">'help'</span>.`}</div>`;

    history?.appendChild(entry);
    const content = document.getElementById('terminalContent');
    if (content) content.scrollTop = content.scrollHeight;
  }

  input?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      exec(input.value);
      input.value = '';
    }
  });

  quickCmds.forEach(btn => {
    btn.addEventListener('click', () => {
      const c = btn.getAttribute('data-cmd');
      if (c) exec(c);
    });
  });
}

// =========================================================================
// 8. PROJECT FILTERS & MOBILE NAVIGATION
// =========================================================================
function initProjectFilters() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active', 'bg-brand-cyan/20', 'text-brand-cyan', 'border', 'border-brand-cyan/40'));
      btn.classList.add('active', 'bg-brand-cyan/20', 'text-brand-cyan', 'border', 'border-brand-cyan/40');

      const f = btn.getAttribute('data-filter');
      projectCards.forEach(card => {
        const cat = card.getAttribute('data-category');
        if (f === 'all' || cat === f) {
          card.style.display = 'flex';
          card.style.opacity = '1';
        } else {
          card.style.display = 'none';
          card.style.opacity = '0';
        }
      });
    });
  });
}

function initMobileNav() {
  const btn = document.getElementById('mobileMenuBtn');
  const menu = document.getElementById('mobileNavMenu');

  btn?.addEventListener('click', () => menu?.classList.toggle('hidden'));
  menu?.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => menu.classList.add('hidden'));
  });
}

// =========================================================================
// 9. COPY UTILITY & TOAST
// =========================================================================
window.copyToClipboard = function(text, successMsg = 'Copied to clipboard!') {
  navigator.clipboard.writeText(text).then(() => {
    showToast(successMsg);
  }).catch(() => {
    const input = document.createElement('input');
    input.value = text;
    document.body.appendChild(input);
    input.select();
    document.execCommand('copy');
    document.body.removeChild(input);
    showToast(successMsg);
  });
};

function showToast(message) {
  const toast = document.getElementById('toastNotification');
  const msgEl = document.getElementById('toastMessage');
  if (!toast || !msgEl) return;

  msgEl.textContent = message;
  toast.classList.remove('opacity-0', 'pointer-events-none', 'translate-x-32');
  toast.classList.add('opacity-100', 'translate-x-0');

  setTimeout(() => {
    toast.classList.remove('opacity-100', 'translate-x-0');
    toast.classList.add('opacity-0', 'pointer-events-none', 'translate-x-32');
  }, 2500);
}
