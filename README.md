# Raghav Khandal — Developer Portfolio

A ultra-clean, high-performance developer portfolio built specifically for **Raghav Khandal** (Google & Tier-1 Tech SWE Focus).

## 🚀 Highlights & Features
- **Dark / Light Theme Toggle** with persistent state in `localStorage`.
- **Live System Telemetry Dashboard** in Hero Section (Latency monitors, Graph benchmarks, terminal logs).
- **Interactive LeetCode Showcase** highlighting 600+ solved problems, 123 Hards, 93.5% acceptance rate, and Big-O runtime metrics.
- **Deep-Dive Expandable Case Studies** for all 4 flagship systems projects:
  1. `IdentityGraph` — High-Performance In-Memory Graph Engine (C++17/20)
  2. `CloudSentinel` — Distributed Cloud State Ingestion Engine (Python 3.11, AWS/Azure, Docker, CI/CD)
  3. `LogStreamAI` — High-Throughput Telemetry Pipeline (AsyncIO, Redis, Scikit-Learn)
  4. `APIGuard` — Automated API Test Engine & Diagnostic Utility
- **Interactive Skills Grid** with hover tooltips showing exact project implementations for every skill.
- **Ultra-fast zero-dependency architecture** (Pure HTML5, Modern CSS variables & animations, Vanilla JavaScript).

---

## 🌐 How to Deploy to GitHub Pages (Live in 2 minutes)

1. Create a repository on GitHub named `portfolio` or `raghavkhandal72-coder.github.io`.
2. Push the files in this directory:
   ```bash
   git init
   git add .
   git commit -m "Initial commit of high-performance portfolio"
   git branch -M main
   git remote add origin https://github.com/raghavkhandal72-coder/portfolio.git
   git push -u origin main
   ```
3. Go to **Settings > Pages** in your GitHub repo and choose **main branch / root**.
4. Your website will be live at `https://raghavkhandal72-coder.github.io/portfolio/`!

## Project explorer

The Projects section includes a recovery simulation, recorded results from
two real ms-cli proof runs, the suite scoring calculator and local speech
playback. Public GitHub stats load on demand. Demos work without GitHub.
Keep explorer.js and explorer.css beside index.html when deploying.

The optional browser checks use Python Playwright. Run
\`python tests/explorer.py\` with Playwright Chromium installed, or set
\`CHROMIUM_PATH\` to your local Chromium executable. GitHub responses are
stubbed for repeatable desktop and mobile checks.
