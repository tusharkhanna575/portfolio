const $ = (s) => document.querySelector(s);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const el = (tag, props = {}, ...kids) => {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...kids);
  return n;
};

/* ---------- name: letters react to the pointer. Recursive keeps the
   same letter widths across weight, slant and casual, so nothing shifts ---------- */
{
  const h1 = $('#name');
  const words = h1.textContent.split(' ');
  h1.setAttribute('aria-label', h1.textContent);
  h1.textContent = '';
  const letters = [];
  words.forEach((w, i) => {
    if (i) h1.append(' ');
    const word = el('span', { className: 'w' });
    word.setAttribute('aria-hidden', 'true');
    for (const c of w) { const l = el('i', { textContent: c }); letters.push(l); word.append(l); }
    h1.append(word);
  });
  if (!still && matchMedia('(hover: hover)').matches) {
    let queued = false;
    $('.hero').addEventListener('pointermove', (e) => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        const boxes = letters.map((l) => l.getBoundingClientRect());
        letters.forEach((l, i) => {
          const b = boxes[i];
          const near = Math.max(0, 1 - Math.hypot(e.clientX - b.x - b.width / 2, e.clientY - b.y - b.height / 2) / 260);
          l.style.fontVariationSettings = `"CASL" ${near}, "MONO" 0, "wght" ${800 - 450 * near}, "slnt" ${-15 * near}`;
          l.style.color = near > 0.05 ? `color-mix(in oklab, var(--gold) ${near * 100}%, var(--ink))` : '';
        });
      });
    });
    $('.hero').addEventListener('pointerleave', () => letters.forEach((l) => l.removeAttribute('style')));
  }
}

/* ---------- liquid glass: bend what scrolls under the bar's edges.
   Only Chromium can run an SVG filter on a backdrop, others keep the plain blur ---------- */
if (navigator.userAgentData && !matchMedia('(prefers-reduced-transparency: reduce)').matches) {
  const bar = $('.bar');
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('aria-hidden', 'true');
  svg.style.cssText = 'position:absolute;width:0;height:0';
  document.body.append(svg);
  let last = '';
  new ResizeObserver(() => {
    const w = bar.offsetWidth, h = bar.offsetHeight;
    if (`${w}x${h}` === last) return;
    last = `${w}x${h}`;
    // red pushes sideways, blue pushes up and down, the grey middle leaves things alone
    const map = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs><linearGradient id="r"><stop stop-color="#000"/><stop offset="1" stop-color="#f00"/></linearGradient><linearGradient id="b" x2="0" y2="1"><stop stop-color="#000"/><stop offset="1" stop-color="#00f"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#r)"/><rect width="${w}" height="${h}" fill="url(#b)" style="mix-blend-mode:screen"/><rect x="9" y="9" width="${w - 18}" height="${h - 18}" rx="${h / 2 - 9}" fill="#800080" style="filter:blur(6px)"/></svg>`;
    svg.innerHTML = `<filter id="lens" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feImage href="data:image/svg+xml,${encodeURIComponent(map)}" x="0" y="0" width="${w}" height="${h}" result="m"/><feDisplacementMap in="SourceGraphic" in2="m" scale="-70" xChannelSelector="R" yChannelSelector="B"/></filter>`;
    bar.style.backdropFilter = 'blur(5px) url(#lens) blur(3px) saturate(1.7) var(--under)';
  }).observe(bar);
}

/* ---------- fit check ---------- */
// [name, pattern, evidence]
const HAVE = [
  ['Python', /\bpython\b/i, 'Daily language at TCS, and in every project here.'],
  ['SQL', /\bsql\b/i, 'Tuned DuckDB queries at TCS for 75% faster execution.'],
  ['AWS', /\baws\b|amazon web services/i, '3x AWS Certified, including Generative AI Developer, Professional.'],
  ['AWS Lambda and serverless', /\blambda\b|serverless/i, 'Serverless services at TCS. sudohire also runs on Lambda.'],
  ['ECS and containers', /\becs\b|\bfargate\b|containeri[sz]/i, 'The TCS agent runs in Docker on ECS.'],
  ['Docker', /\bdocker\b/i, 'Packages the TCS agent and the sudohire API.'],
  ['S3 and EFS', /\bs3\b|\befs\b/i, 'Automated Boto3 ingestion between them, with 60% lower latency.'],
  ['Infrastructure as code', /cloudformation|infrastructure[ -]as[ -]code|\biac\b|\bsam\b(?= |,|\/)/i, 'CloudFormation at TCS cut environment setup time by 80%.'],
  ['Queues and messaging', /\bsqs\b|\bsns\b|message queue|event[- ]driven/i, 'Async processing and alerts with SQS, SNS and SES at TCS.'],
  ['CI/CD', /\bci\s*\/?\s*cd\b|continuous (integration|delivery|deployment)|github actions|codepipeline|codebuild/i, 'CodeBuild and CodePipeline at TCS, GitHub Actions with OIDC in sudohire.'],
  ['Git', /\bgit\b|\bgithub\b|\bgitlab\b|version control/i, 'All my projects are public on GitHub.'],
  ['Amazon Bedrock', /\bbedrock\b|agentcore/i, 'Current work at TCS, on Bedrock and AgentCore Runtime.'],
  ['Generative AI and LLMs', /\bgen(erative)?[ -]?ai\b|\bllms?\b|large language model/i, 'Agentic assistant at TCS, plus sudohire and the maintenance assistant.'],
  ['AI agents', /\bagentic\b|\bai agents?\b|\bllm agents?\b|multi-agent/i, 'Building an agent that runs multi-step tasks across enterprise apps.'],
  ['Model Context Protocol', /\bmcp\b|model context protocol/i, 'Wrote custom MCP servers that expose internal features as agent tools.'],
  ['LLM evaluation', /llm[ -]as[ -]a[ -]judge|(llm|model|ai|agent) eval|\bevals\b|evaluation (framework|pipeline|workflow)/i, 'Designing an LLM-as-a-Judge workflow at TCS.'],
  ['RAG', /\brag\b|retrieval[- ]augmented|semantic search|hybrid search/i, 'Hybrid BM25 and embedding search in the maintenance assistant.'],
  ['Prompt engineering', /prompt (engineering|design)/i, 'Improved Summatext summary relevance by 15%.'],
  ['OpenAI API', /\bopenai\b/i, 'Used for prompt refinement in Summatext.'],
  ['Vertex AI and Gemini', /vertex ai|\bgemini\b/i, 'The default provider in sudohire.'],
  ['Claude', /\bclaude\b|\banthropic\b/i, 'Claude Certified Architect, Professional, and Developer, Foundations.'],
  ['FastAPI', /\bfastapi\b/i, 'Backend of sudohire and the maintenance assistant.'],
  ['Flask', /\bflask\b/i, 'Serves Summatext.'],
  ['REST APIs', /\brest(ful)?\b(?=[ -]*(api|service|endpoint|web))|\bapis?\b/i, 'FastAPI and Flask services across my projects.'],
  ['Streamlit', /\bstreamlit\b/i, 'Frontend of sudohire and the movie recommender.'],
  ['ETL and data pipelines', /\betl\b|\belt\b|data pipelines?|data engineering/i, 'Built an ETL pipeline that writes 50 MB reports in under 2 minutes.'],
  ['PostgreSQL', /\bpostgres(ql)?\b/i, 'Integrated into the Python backend at TCS.'],
  ['Oracle', /\boracle\b/i, 'Integrated into the Python backend at TCS.'],
  ['MySQL', /\bmysql\b/i, 'Listed in my database skills.'],
  ['DuckDB', /\bduckdb\b/i, 'Tuned queries on large datasets at TCS.'],
  ['Pandas and NumPy', /\bpandas\b|\bnumpy\b/i, 'Data work in my machine learning projects.'],
  ['Machine learning', /machine learning|\bml\b/i, 'B.Tech with an AI/ML specialization, and Amazon ML Summer School 2022.'],
  ['Deep learning', /deep learning|neural network/i, 'Intrusion detection classifier for network traffic.'],
  ['PyTorch', /\bpytorch\b/i, 'Runs the embeddings in the maintenance assistant.'],
  ['NLP and Transformers', /\bnlp\b|natural language processing|\btransformers\b|hugging ?face/i, 'BART-CNN summarization in Summatext.'],
  ['Power BI', /power ?bi\b/i, 'Microsoft certified Power BI Data Analyst Associate.'],
  ['Data structures and algorithms', /data structures|algorithms\b|problem[- ]solving/i, 'LeetCode Knight, top 2% globally, 958 problems solved.'],
  ['System design', /system design|distributed systems|scalable (systems|architecture)/i, 'Listed in my core skills. The sudohire design decisions are written up in its repo.'],
  ['Object-oriented programming', /object[- ]oriented|\boops?\b/i, 'Listed in my core skills.'],
  ['C++', /\bc\+\+/i, 'Used for problem solving.'],
  ['Java', /\bjava\b/i, 'Listed in my languages.'],
  ['Testing', /\bpytest\b|unit test|automated test|\btdd\b/i, 'sudohire has unit, integration and contract tests with a coverage floor.'],
];
const SAMPLE = `Backend Engineer, GenAI Platform

We're looking for an engineer to build LLM-powered services used across the company.

You will:
- Design and run Python services with FastAPI on AWS (Lambda, ECS, S3)
- Build AI agents and connect them to internal tools through MCP
- Own RAG pipelines and LLM evaluation
- Write clean SQL against PostgreSQL and keep ETL jobs healthy
- Ship through CI/CD with Docker

Nice to have: Kubernetes, Terraform, Redis.`;
{
  const out = $('#fit-out'), jd = $('#jd');
  const run = () => {
    const text = jd.value.trim();
    out.replaceChildren();
    if (!text) { out.append(el('p', { className: 'fit-empty', textContent: 'Paste a job description first, or use the sample.' })); jd.focus(); return; }
    const hit = HAVE.filter(([, re]) => re.test(text));
    const learn = el('p', { className: 'fit-learn' }, el('b', { textContent: "Something here I haven't used yet? I can learn it and upskill." }));
    if (!hit.length) { out.append(el('p', { className: 'fit-empty', textContent: "I didn't find a direct skill match in that text. The requirements section usually works best." }), learn); return; }
    out.append(
      el('p', { className: 'fit-sum', textContent: `${hit.length} matching skill${hit.length === 1 ? '' : 's'}` }),
      el('ul', {}, ...hit.map(([name, , why]) => el('li', {}, el('b', { textContent: name }), why))),
      learn,
    );
    out.scrollTop = 0;
    if (innerWidth < 992) out.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
  };
  $('#fit-form').addEventListener('submit', (e) => { e.preventDefault(); run(); });
  $('#sample').addEventListener('click', () => { jd.value = SAMPLE; run(); });
}

/* ---------- sudohire weights ---------- */
{
  const parts = [
    ['Required skills', 35, 'var(--w1)'], ['Experience', 25, 'var(--w2)'], ['Projects', 20, 'var(--w3)'],
    ['Education', 10, 'var(--w4)'], ['Keywords', 10, 'var(--w5)'],
  ].map(([name, w, c]) => ({ name, w, on: true, bar: el('div'), btn: el('button', { type: 'button' }, el('i'), name), c }));
  const draw = () => {
    const sum = parts.reduce((s, p) => s + (p.on ? p.w : 0), 0);
    parts.forEach((p) => {
      const v = p.on ? (p.w / sum) * 100 : 0;
      p.bar.style.setProperty('--w', v);
      p.bar.classList.toggle('off', !p.on);
      p.bar.textContent = p.on ? `${+v.toFixed(1)}%` : '';
      p.btn.setAttribute('aria-pressed', p.on);
    });
  };
  parts.forEach((p) => {
    p.bar.style.setProperty('--c', p.c); p.btn.style.setProperty('--c', p.c);
    p.btn.addEventListener('click', () => {
      if (p.on && parts.filter((q) => q.on).length === 1) return; // something has to be scored
      p.on = !p.on; draw();
    });
    $('#w-bar').append(p.bar); $('#w-btns').append(p.btn);
  });
  draw();
}

/* ---------- LeetCode rating, public contest history as of 26 Dec 2026 ---------- */
{
  const H = [[1752935400,1614],[1752978600,1628],[1754145000,1648],[1755354600,1714],[1757773800,1744],[1757817000,1720],[1758983400,1736],[1760193000,1780],[1760236200,1800],[1761402600,1768],[1762050600,1720],[1762612200,1765],[1762655400,1756],[1763821800,1744],[1763865000,1802],[1764469800,1809],[1765031400,1842],[1765074600,1870],[1765679400,1895],[1766241000,1887],[1766284200,1903],[1768660200,1921],[1768703400,1932],[1771079400,1966],[1771122600,1960],[1773498600,1960],[1773541800,1952],[1774708200,1972],[1775356200,1988],[1775917800,1954],[1775961000,1939],[1776565800,1938],[1777127400,1963],[1777170600,1989],[1777775400,2013],[1778337000,1998],[1778380200,1994],[1780194600,1988],[1780756200,2065],[1780799400,2086],[1782009000,2068],[1783175400,2064],[1783218600,2089],[1783823400,2078],[1784385000,2069],[1784428200,2057],[1785594600,2057],[1785637800,2093],[1786242600,2119],[1786804200,2114],[1786847400,2088],[1788013800,2044],[1789223400,2048],[1789266600,1980],[1789871400,1999],[1790433000,2021],[1790476200,2025],[1791081000,2031],[1791642600,2062],[1791685800,2064],[1792852200,2066],[1793500200,2044],[1794061800,2083],[1797690600,2052],[1797733800,2052]];
  const box = $('#chart'), read = $('#chart-read');
  const draw = () => {
    const W = box.clientWidth, h = Math.max(220, Math.min(360, W * 0.5)), L = 44, B = 28;
    const t0 = H[0][0], t1 = H.at(-1)[0];
    const x = (t) => L + ((t - t0) / (t1 - t0)) * (W - L - 8);
    const y = (r) => 10 + ((2150 - r) / 600) * (h - B - 10);
    const grid = [1600, 1800, 2000].map((r) => `<line x1="${L}" x2="${W}" y1="${y(r)}" y2="${y(r)}" style="stroke:var(--line)"/><text x="0" y="${y(r) + 5}">${r}</text>`).join('');
    const ticks = [['Jan 2026', Date.UTC(2026, 0) / 1e3], ['Jul 2026', Date.UTC(2026, 6) / 1e3]].map(([s, t]) => `<text x="${x(t)}" y="${h - 4}" text-anchor="middle">${s}</text>`).join('');
    const pts = H.map(([t, r]) => `${x(t).toFixed(1)},${y(r).toFixed(1)}`).join(' ');
    box.innerHTML = `<svg viewBox="0 0 ${W} ${h}" aria-hidden="true">${grid}${ticks}<polyline points="${pts}" fill="none" style="stroke:var(--gold)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><circle r="6" style="fill:var(--ink);stroke:var(--bg)" stroke-width="2"/></svg>`;
    const dot = box.querySelector('circle');
    const fmt = new Intl.DateTimeFormat('en', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
    const mark = ([t, r], label) => { dot.setAttribute('cx', x(t)); dot.setAttribute('cy', y(r)); read.textContent = label || `${r} on ${fmt.format(t * 1000)}`; };
    const rest = () => mark(H.reduce((a, b) => (b[1] > a[1] ? b : a)), 'Peak 2119, August 2026');
    rest();
    box.onpointermove = (e) => {
      const px = e.clientX - box.getBoundingClientRect().left;
      mark(H.reduce((a, b) => (Math.abs(x(b[0]) - px) < Math.abs(x(a[0]) - px) ? b : a)));
    };
    box.onpointerleave = rest;
  };
  let w = 0;
  new ResizeObserver(() => { if (box.clientWidth !== w) { w = box.clientWidth; draw(); } }).observe(box);
}

/* ---------- knight's tour ---------- */
{
  const N = 8, J = [[1,2],[2,1],[2,-1],[1,-2],[-1,-2],[-2,-1],[-2,1],[-1,2]];
  const next = Array.from({ length: 64 }, (_, i) => J.map(([a, b]) => [(i >> 3) + a, (i & 7) + b]).filter(([r, c]) => r >= 0 && c >= 0 && r < N && c < N).map(([r, c]) => r * N + c));
  // Warnsdorff's rule: go where the fewest onward moves are. Ties are shuffled, and a dead end restarts.
  const solve = (start) => {
    for (;;) {
      const seen = new Set([start]), path = [start];
      while (path.length < 64) {
        const opts = next[path.at(-1)].filter((s) => !seen.has(s))
          .map((s) => [next[s].filter((q) => !seen.has(q)).length + Math.random() * 0.5, s]).sort((a, b) => a[0] - b[0]);
        if (!opts.length) break;
        seen.add(opts[0][1]); path.push(opts[0][1]);
      }
      if (path.length === 64) return path;
    }
  };
  const board = $('#board'), read = $('#tour-read');
  let timer;
  const cells = Array.from({ length: 64 }, (_, i) => {
    const name = 'abcdefgh'[i & 7] + (8 - (i >> 3));
    const b = el('button', { type: 'button', className: ((i >> 3) + i) % 2 ? 'alt' : '' });
    b.setAttribute('aria-label', `Start from ${name}`);
    b.addEventListener('click', () => { play(i); read.textContent = `Touring from ${name}`; });
    board.append(b);
    return b;
  });
  const play = (start) => {
    clearInterval(timer);
    cells.forEach((c) => { c.classList.remove('seen', 'at', 'late', 'later'); c.textContent = ''; });
    const path = solve(start);
    let k = 0;
    const step = () => {
      if (k) { const p = cells[path[k - 1]]; p.classList.remove('at'); p.textContent = k; }
      const c = cells[path[k]];
      c.style.setProperty('--p', k / 63);
      c.classList.add('seen', 'at'); if (k > 24) c.classList.add('late'); if (k > 48) c.classList.add('later');
      c.textContent = '♞';
      if (++k === 64) { clearInterval(timer); read.textContent = 'All 64 squares, no repeats'; }
    };
    if (still) { while (k < 64) step(); } else { step(); timer = setInterval(step, 90); }
  };
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); play(62); } }, { threshold: 0.6 }).observe(board);
}

/* ---------- copy email, menu ---------- */
$('#copy').addEventListener('click', async (e) => {
  const b = e.currentTarget;
  try { await navigator.clipboard.writeText('tusharkhanna.dev@gmail.com'); b.textContent = 'Copied'; } catch { b.textContent = 'Select it to copy'; }
  setTimeout(() => { b.textContent = 'Copy address'; }, 2000);
});
/* the site has no server, so the form hands a finished email to the visitor's own mail */
$('#mail-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = $('#m-name').value.trim(), role = $('#m-role').value.trim(), text = $('#m-text').value.trim();
  const to = 'tusharkhanna.dev@gmail.com';
  const subject = encodeURIComponent(role ? `${role}, from ${name}` : `Hello from ${name}`);
  const body = encodeURIComponent(`${text}\n\n${name}${role ? `\n${role}` : ''}`.replace(/\r?\n/g, '\r\n'));
  if (e.submitter?.value === 'gmail') {
    open(`https://mail.google.com/mail/?view=cm&fs=1&to=${to}&su=${subject}&body=${body}`, '_blank', 'noopener');
    $('#mail-note').textContent = 'Gmail should be open in a new tab. Press send there.';
  } else {
    location.href = `mailto:${to}?subject=${subject}&body=${body}`;
    $('#mail-note').textContent = 'Your email app should be open. Press send there. If nothing opened, use Gmail instead.';
  }
});
const nav = $('#nav');
nav.addEventListener('click', (e) => { if (e.target.closest('a, button') && nav.matches(':popover-open')) nav.hidePopover(); });

/* ---------- light and dark: dark unless the visitor picked light before ---------- */
{
  const root = document.documentElement, btn = $('#theme');
  const sync = () => {
    const light = root.dataset.theme === 'light';
    btn.setAttribute('aria-pressed', light);
    $('meta[name=theme-color]').content = light ? '#f3f4f7' : '#000000';
  };
  btn.addEventListener('click', () => {
    if (root.dataset.theme === 'light') delete root.dataset.theme; else root.dataset.theme = 'light';
    try { localStorage.theme = root.dataset.theme || 'dark'; } catch { /* storage blocked: lasts for this visit */ }
    sync();
  });
  sync();
}

/* ---------- cursor: a soft light follows it and the word under it is marked ---------- */
if (matchMedia('(hover: hover)').matches) {
  const root = document.documentElement;
  const mark = window.Highlight && CSS.highlights ? new Highlight() : null;
  if (mark) CSS.highlights.set('cursor', mark);
  const wordAt = (x, y) => {
    let node, at;
    if (document.caretPositionFromPoint) { const p = document.caretPositionFromPoint(x, y); node = p?.offsetNode; at = p?.offset; }
    else if (document.caretRangeFromPoint) { const p = document.caretRangeFromPoint(x, y); node = p?.startContainer; at = p?.startOffset; }
    if (node?.nodeType !== 3 || node.parentElement.closest('button, .btn, .bar, h1, svg, textarea, input, .w-bar')) return null;
    const t = node.data;
    let a = at, b = at;
    while (a > 0 && /\S/.test(t[a - 1])) a--;
    while (b < t.length && /\S/.test(t[b])) b++;
    if (a === b) return null;
    const r = document.createRange();
    r.setStart(node, a); r.setEnd(node, b);
    // the browser returns the nearest text, so check the cursor is really on it
    return [...r.getClientRects()].some((c) => x >= c.left - 2 && x <= c.right + 2 && y >= c.top && y <= c.bottom) ? r : null;
  };
  let x = 0, y = 0, queued = false;
  const paint = () => {
    queued = false;
    document.body.style.setProperty('--mx', `${x}px`); document.body.style.setProperty('--my', `${y}px`);
    root.classList.add('lit');
    if (mark) { mark.clear(); const r = wordAt(x, y); if (r) mark.add(r); }
  };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(paint); } };
  addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; x = e.clientX; y = e.clientY; ask(); });
  addEventListener('scroll', () => { if (root.classList.contains('lit')) ask(); }, { passive: true });
  root.addEventListener('pointerleave', () => { root.classList.remove('lit'); mark?.clear(); });
}

/* ---------- report a bug or request a feature: a prefilled GitHub issue or email ---------- */
{
  const dlg = $('#report'), form = $('#report-form'), note = $('#report-note');
  $('#report-open').addEventListener('click', () => dlg.showModal());
  $('#report-close').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  form.addEventListener('change', () => { $('#r-text-label').textContent = form.kind.value === 'Bug' ? 'What went wrong?' : 'What would you like to see?'; });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const kind = form.kind.value, title = `${kind}: ${$('#r-title').value.trim()}`;
    const text = `${$('#r-text').value.trim()}\n\nWindow: ${innerWidth} x ${innerHeight}, ${document.documentElement.dataset.theme || 'dark'} mode`;
    if (e.submitter?.value === 'mail') {
      location.href = `mailto:tusharkhanna.dev@gmail.com?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(text.replace(/\r?\n/g, '\r\n'))}`;
      note.textContent = 'Your email app should be open. Press send there.';
    } else {
      open(`https://github.com/tusharkhanna575/portfolio/issues/new?${new URLSearchParams({ title, body: text, labels: kind === 'Bug' ? 'bug' : 'enhancement' })}`, '_blank', 'noopener');
      note.textContent = 'GitHub should be open in a new tab. Submit the issue there.';
    }
  });
}

/* ---------- command menu: Ctrl K, Cmd K or / ---------- */
{
  const dlg = $('#cmd'), input = $('#cmd-in'), list = $('#cmd-list'), opener = $('#cmd-open');
  if (/Mac|iPhone|iPad/.test(navigator.platform)) opener.textContent = '⌘ K';
  const go = (sel) => () => $(sel).scrollIntoView({ behavior: still ? 'auto' : 'smooth' });
  const press = (sel) => () => $(sel).click();
  const cmds = [
    ['cd ~/timeline', go('#timeline')], ['cd ~/experience', go('#experience')], ['cd ~/projects', go('#projects')], ['cd ~/problem-solving', go('#problems')],
    ['cd ~/credentials', go('#credentials')], ['cd ~/skills', go('#skills')], ['cd ~/education', go('#education')],
    ['run fit-check --sample', () => { $('#sample').click(); go('#fit')(); }],
    ['open resume.pdf', press('.bar .btn')], ['open github', press('#contact a[href*="github.com"]')], ['open linkedin', press('#contact a[href*="linkedin.com"]')],
    ['toggle theme', press('#theme')], ['report a bug or feature', press('#report-open')],
    ['mail tushar', () => { go('#contact')(); $('#m-name').focus({ preventScroll: true }); }],
    ['sudo hire tushar', () => { $('#m-text').value = "Permission granted. Let's talk."; go('#contact')(); $('#m-name').focus({ preventScroll: true }); }],
  ];
  let shown = [], at = 0;
  const draw = () => {
    const q = input.value.toLowerCase().trim();
    shown = cmds.filter(([n]) => q.split(/\s+/).every((w) => n.includes(w)));
    at = Math.max(0, Math.min(at, shown.length - 1));
    list.replaceChildren(...shown.map(([n], i) => {
      const li = el('li', { textContent: n, id: `cmd-${i}`, onclick: () => run(i), onpointermove: () => { if (at !== i) { at = i; mark(); } } });
      li.setAttribute('role', 'option');
      return li;
    }));
    if (!shown.length) list.append(el('li', { textContent: `command not found: ${q}` }));
    mark();
  };
  const mark = () => {
    if (!shown.length) { input.removeAttribute('aria-activedescendant'); return; }
    [...list.children].forEach((li, i) => li.setAttribute('aria-selected', i === at));
    input.setAttribute('aria-activedescendant', `cmd-${at}`);
    list.children[at].scrollIntoView({ block: 'nearest' });
  };
  const run = (i) => { if (!shown[i]) return; const f = shown[i][1]; dlg.close(); f(); };
  const show = () => { if (dlg.open) return; input.value = ''; at = 0; dlg.showModal(); draw(); input.focus(); };
  opener.addEventListener('click', show);
  input.addEventListener('input', () => { at = 0; draw(); });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (shown.length) { at = (at + (e.key === 'ArrowDown' ? 1 : -1) + shown.length) % shown.length; mark(); } }
    if (e.key === 'Enter') { e.preventDefault(); run(at); }
  });
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  addEventListener('keydown', (e) => {
    const typing = e.target.closest?.('input, textarea');
    if ((e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) { e.preventDefault(); show(); }
  });
}

/* ---------- the visitor's own timeline, kept in memory only ---------- */
{
  const secs = [...document.querySelectorAll('[data-span]')];
  const t0 = performance.now(), log = [];
  const rows = $('#visit-rows');
  const clock = (ms) => { const s = Math.round(ms / 1000); return s < 60 ? `${s} seconds` : `${Math.floor(s / 60)} min ${s % 60} s`; };
  let cur;
  const enter = (s) => {
    const t = cur ? performance.now() - t0 : 0;
    if (cur) cur.end = t;
    cur = { name: s.dataset.span, start: t };
    log.push(cur);
    nav.querySelectorAll('a').forEach((a) => (a.hash === `#${s.id}` ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
  };
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting && cur?.name !== e.target.dataset.span) enter(e.target); }), { rootMargin: '-50% 0px -50% 0px' });
  secs.forEach((s) => io.observe(s));
  const draw = () => {
    const t = performance.now() - t0;
    $('#visit-total').textContent = clock(t);
    const names = [...new Set(log.map((l) => l.name))];
    rows.replaceChildren(...names.map((n) => {
      const lane = el('span', {}, ...log.filter((l) => l.name === n).map((l) => {
        const i = el('i');
        i.style.left = `${(l.start / t) * 100}%`;
        i.style.width = `${(((l.end ?? t) - l.start) / t) * 100}%`;
        return i;
      }));
      return el('li', {}, el('div', { className: 'vrow' }, el('b', { textContent: n }), lane));
    }));
  };
  const visit = $('#visit');
  visit.hidden = false;
  let tick;
  new IntersectionObserver((es) => { clearInterval(tick); if (es[0].isIntersecting) { draw(); tick = setInterval(draw, 1000); } }).observe(visit);
}
