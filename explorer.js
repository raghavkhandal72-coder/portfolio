(() => {
  const root = document.getElementById('explorer');
  if (!root) return;
  const get = id => root.querySelector('#' + id);
  const demo = get('tool-demo');
  const menu = root.querySelector('.explorer-menu');
  const cache = new Map();
  let selected;
  let speaking = false;

  const projects = [
    {
      repo: 'mcp-keepalive', label: 'MCP Keepalive', stack: 'Rust · JSON-RPC · MCP',
      title: 'When the reply goes missing',
      text: 'A server can crash after a tool has already changed data. The proxy restores the session and lets operators choose which tools can safely run again.',
      mount() {
        demo.innerHTML = '<small>Recovery simulation</small><p>A tool received a request. The connection dropped before its reply arrived.</p>' +
          '<label>Tool <select><option>create_order</option><option>lookup</option></select></label>' +
          '<label><input type="checkbox"> Allow retries for lookup</label><output></output>';
        demo.onchange = () => {
          const replay = demo.querySelector('select').value === 'lookup' && demo.querySelector('input').checked;
          demo.querySelector('output').textContent = replay
            ? 'Session restored → lookup replayed. The server may receive it twice.'
            : 'Session restored → retry stopped. Error -32004 · Check whether the request completed.';
        };
        demo.onchange();
      }
    },
    {
      repo: 'mangi-shanti', label: 'Mangi Shanti', stack: 'Rust · VS Code · SARIF',
      title: 'A contract the compiler can check',
      text: 'The VS Code extension turns proof failures into editor diagnostics. Switch the contract to compare two recorded compiler results for the same function.',
      mount() {
        demo.innerHTML = '<small>Recorded proof · ms-cli</small><pre></pre>' +
          '<label>Contract <select><option>result &gt; n</option><option>result == n</option></select></label><output></output>';
        demo.onchange = () => {
          const contract = demo.querySelector('select');
          demo.querySelector('pre').textContent = 'pub fn identity(n: u64) -> u64\nensures { ' + contract.value + ' }\n{ n }';
          demo.querySelector('output').textContent = contract.selectedIndex
            ? 'Verified · The function returns its input.'
            : 'MS-CWE-703 · Line 2, column 11 · Failed to prove postcondition #0.';
        };
        demo.onchange();
      }
    },
    {
      repo: 'agent-security-suite', label: 'Agent Security Suite', stack: 'Rust · CLI · Offline reports',
      title: 'What changed in the latest scan?',
      text: 'The dashboard compares local reports to highlight new failures and blocked packages. Try the scoring formula here with all other warnings set to zero.',
      mount() {
        demo.innerHTML = '<small>Posture calculator</small>' +
          '<label>Failed checks <input type="range" min="0" max="5" value="1"><b></b></label>' +
          '<label>Blocked packages <input type="range" min="0" max="8" value="2"><b></b></label>' +
          '<output></output><p>Each failure costs 20 points. Package penalties stop at 40 points.</p>';
        demo.oninput = () => {
          const [fails, blocked] = [...demo.querySelectorAll('input')].map(input => {
            input.nextElementSibling.textContent = input.value;
            return Number(input.value);
          });
          demo.querySelector('output').textContent = Math.max(0, 100 - 20*fails - Math.min(40, 10*blocked)) + ' / 100 · Example score';
        };
        demo.oninput();
      }
    },
    {
      repo: 'muse-agent', label: 'Muse Agent', stack: 'Python · Ollama · Web Speech',
      title: 'A voice interface for local models',
      text: 'Muse lets you review dictation before sending it to a local model. Try speech playback with a sample reply using an installed voice on this device.',
      mount() {
        demo.innerHTML = '<small>Local speech sample</small><p></p><label>Language <select><option value="en">English</option><option value="hi">हिन्दी</option></select></label>' +
          '<button>Play sample</button><button>Stop</button><output></output>';
        const language = demo.querySelector('select');
        const [play, stop] = demo.querySelectorAll('button');
        const result = demo.querySelector('output');
        const speech = window.speechSynthesis;
        stop.onclick = () => {
          if (speaking) speech.cancel();
          speaking = false;
          result.textContent = 'Audio stopped.';
        };
        demo.onchange = () => {
          stop.onclick();
          demo.querySelector('p').textContent = language.value === 'hi'
            ? 'नमस्ते, मैं म्यूज़ हूँ। आपका संदेश तैयार है।' : 'Hello, this is Muse. Your message is ready for review.';
          result.textContent = 'Audio only · No microphone or AI connection required.';
        };
        play.onclick = () => {
          stop.onclick();
          const voice = speech?.getVoices().find(v => v.localService && v.lang.toLowerCase().startsWith(language.value));
          if (!voice) {
            result.textContent = 'No local voice available for this language. Try another language or install a voice.';
            return;
          }
          const sample = new SpeechSynthesisUtterance(demo.querySelector('p').textContent);
          sample.voice = voice;
          sample.lang = voice.lang;
          sample.onend = () => { speaking = false; result.textContent = 'Playback complete.'; };
          sample.onerror = () => { speaking = false; result.textContent = 'Playback stopped.'; };
          result.textContent = 'Playing · ' + voice.name;
          speaking = true;
          speech.speak(sample);
        };
        demo.onchange();
      }
    }
  ];

  function show(project) {
    if (speaking) window.speechSynthesis.cancel();
    speaking = false;
    selected = project;
    [...menu.children].forEach((item, i) => item.setAttribute('aria-pressed', String(projects[i] === project)));
    get('tool-title').textContent = project.title;
    get('tool-description').textContent = project.text;
    get('tool-stack').textContent = project.stack;
    get('tool-source').href = 'https://github.com/raghavkhandal72-coder/' + project.repo;
    get('tool-stats').textContent = cache.get(project.repo) || '';
    demo.onchange = demo.oninput = null;
    project.mount();
  }

  get('tool-refresh').onclick = async () => {
    const repo = selected.repo;
    get('tool-stats').textContent = 'Checking GitHub…';
    try {
      const response = await fetch('https://api.github.com/repos/raghavkhandal72-coder/' + repo, {signal: AbortSignal.timeout(6000)});
      if (!response.ok) throw new Error();
      const data = await response.json();
      cache.set(repo, data.stargazers_count + ' stars · ' + data.forks_count + ' forks · Pushed ' + new Date(data.pushed_at).toLocaleDateString());
    } catch {
      cache.set(repo, 'Stats unavailable. Visit the repository for details.');
    }
    if (selected.repo === repo) get('tool-stats').textContent = cache.get(repo);
  };
  projects.forEach(project => {
    const button = document.createElement('button');
    button.textContent = project.label;
    button.onclick = () => show(project);
    menu.append(button);
  });
  show(projects[0]);
  root.hidden = false;
})();
