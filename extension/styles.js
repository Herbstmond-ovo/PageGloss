// Adopted into a shadow root on the page, and the toolbar popup's document.
function installGlossStyles(root) {
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(`
    :host, :root {
      --fg:#1b302e; --body:#273734; --muted:#677b75; --quiet:#758882;
      --paper:#fff; --soft:#f4f8f6; --line:#e2eae5; --accent:#106c59;
      --tint:#e7f4ed; --font:"Segoe UI","Microsoft YaHei",system-ui,sans-serif;
      --serif:Georgia,"Times New Roman",serif;
    }
    @media (prefers-color-scheme:dark) {
      :host,:root {
        --fg:#f0f7f3; --body:#e3ebe6; --muted:#abbeb7; --quiet:#9caea8;
        --paper:#1d2928; --soft:#253433; --line:#354845; --accent:#82d7b6;
        --tint:#24483f;
      }
    }
    *,*::before,*::after { box-sizing:border-box }
    button,input,select,textarea { font:inherit; color:inherit; letter-spacing:normal; margin:0 }
    button,select { cursor:pointer; background:transparent; border:0; padding:0 }
    button { display:inline-flex; align-items:center; justify-content:center; gap:5px; transition:background .15s,color .15s }
    button:disabled { cursor:default; opacity:.5 }
    :focus-visible { outline:2px solid var(--accent); outline-offset:1px }
    svg { flex:none; display:block }
    [hidden] { display:none !important }
    .surface { color:var(--fg); font:14px/1.55 var(--font); letter-spacing:normal; text-align:left; direction:ltr; color-scheme:light dark; user-select:text }
    .card { width:min(348px, calc(100vw - 24px)); border-radius:17px; background:var(--paper);
      border:1px solid var(--line); box-shadow:0 12px 36px #0b2d2821,0 3px 9px #0b2d2812;
      display:flex; flex-direction:column; max-height:min(490px, calc(100vh - 24px)); overflow:auto;
      overscroll-behavior:contain; animation:appear .14s ease-out }
    .topline,.actions,.original,.origin,.loading,.language,.failure { display:flex; align-items:center }
    .topline { padding:10px 11px 0 17px; gap:5px; user-select:none; font-size:13px;
      font-weight:500; color:var(--muted); min-height:40px }
    .topline>svg:first-child { color:var(--accent); margin-right:2px }
    .topline>.tool { margin-left:auto }
    .language { position:relative; color:var(--accent); font-weight:600; border-radius:7px }
    .language:hover { background:var(--tint) }
    .language select { appearance:none; height:28px; padding:2px 18px 2px 3px; border-radius:6px; field-sizing:content }
    .language select option { background:var(--paper); color:var(--fg) }
    .language svg { position:absolute; right:2px; pointer-events:none }
    .result { display:flex; flex-direction:column; min-height:0 }
    .content { display:flex; flex-direction:column; min-height:0 }
    .meaning { padding:10px 19px 17px; overflow:auto; overscroll-behavior:contain; overflow-wrap:anywhere; scrollbar-width:thin }
    .original { gap:9px; font:600 25px/1.24 var(--serif); color:var(--fg); margin:1px 0 3px }
    .sentence { font:14px/1.47 var(--font); color:var(--muted) }
    .sentence .term { display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden }
    .phonetic { color:var(--muted); font:14px/1.5 var(--font); white-space:pre-wrap }
    .translation { color:var(--body); font:15px/1.75 var(--font) }
    .original ~ .translation { margin-top:10px }
    .translation p { display:flex; margin:0; gap:8px; min-height:.6em; white-space:pre-wrap }
    .translation p+p { margin-top:4px }
    .pos { flex:none; margin-top:4px; font-size:12px; line-height:19px; padding:0 6px 1px; min-width:25px;
      text-align:center; height:max-content; background:var(--tint); color:var(--accent); border-radius:5px; font-weight:600 }
    .tool { font-size:13px; line-height:1; white-space:nowrap; border-radius:7px; min-width:29px; height:29px;
      color:var(--muted); padding:0 7px; user-select:none }
    .tool:hover,.tool.playing,.tool[aria-pressed=true] { background:var(--tint); color:var(--accent) }
    .tool[aria-pressed=true] svg { fill:currentColor }
    .tool.audio { color:var(--accent); border-radius:50%; background:var(--soft); padding:0 }
    .tool.audio:hover { background:var(--tint) }
    .actions { border-top:1px solid var(--line); padding:8px 11px 8px 18px; gap:4px; flex-wrap:wrap; user-select:none }
    .origin { gap:5px; font-size:12px; color:var(--quiet); margin-right:auto }
    .copy-field { position:fixed; top:0; left:0; width:1px; height:1px; opacity:0 }
    .loading,.failure { padding:20px 19px 24px; font-size:14px; color:var(--muted) }
    .failure { gap:6px; align-items:flex-start; justify-content:space-between }
    .failure .tool { color:var(--accent); flex:none }
    .loading i { border-radius:50%; width:5px; height:5px; margin-left:5px; background:var(--accent);
      animation:pulse 1.25s infinite alternate }
    .loading i:first-child { margin-left:10px }
    .loading i:nth-child(2){ animation-delay:.2s }
    .loading i:last-child { animation-delay:.4s }
    .bubble { padding:9px 13px; font-weight:600; gap:6px; color:white; background:#106c59;
      box-shadow:0 3px 16px #0b2d2829; border-radius:10px; animation:appear .12s ease-out }
    .bubble:hover { background:#095348 }
    @keyframes pulse { 0%,30%{ opacity:.2 } 75%,100%{opacity:1} }
    @keyframes appear { from { opacity:0; transform:translateY(3px) } }
    @media (prefers-reduced-motion:reduce) { * { animation:none !important; transition:none !important } }
  `);
  root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
}
