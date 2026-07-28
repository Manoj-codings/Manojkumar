const fs = require("fs");
const s = fs.readFileSync("/sessions/loving-happy-keller/mnt/outputs/index.html", "utf8");
const code = s.match(/<script type="text\/babel"[^>]*>([\s\S]*?)<\/script>/)[1];

/* A '<' begins a real JSX tag only if the character right after the tag
   name is one of: space, tab, newline, '>', or '/'. That rules out
   comparisons like `d<bd)` and `i<items.length` without falsely
   rejecting legitimate inline tags such as `AR<span className=...>`. */
const tags = {};
const STACK = [];
let i = 0, line = 1, orphans = [];

while (i < code.length) {
  if (code[i] === "\n") { line++; i++; continue; }
  if (code[i] !== "<") { i++; continue; }
  const m = /^<(\/?)([a-zA-Z][\w.]*)/.exec(code.slice(i, i + 40));
  if (!m) { i++; continue; }

  const after = code[i + m[0].length];
  if (!(after === " " || after === "\t" || after === "\n" || after === ">" || after === "/")) { i++; continue; }

  let j = i + m[0].length, d = 0, q = null, self = false, ok = true;
  const startLine = line;
  while (j < code.length) {
    const c = code[j];
    if (q) { if (c === q) q = null; else if (c === "\\") j++; }
    else if (c === '"' || c === "'" || c === "`") q = c;
    else if (c === "{") d++;
    else if (c === "}") d--;
    else if (d === 0 && c === ">") { self = code[j - 1] === "/"; break; }
    if (c === "\n") line++;
    j++;
  }
  if (j >= code.length) { ok = false; }

  if (ok) {
    const t = m[2];
    tags[t] = tags[t] || { o: 0, c: 0, s: 0 };
    if (m[1]) {
      tags[t].c++;
      const top = STACK.pop();
      if (!top || top.t !== t) {
        orphans.push(`L${startLine}: </${t}> but stack top was ${top ? top.t + "@L" + top.line : "EMPTY"}`);
        if (top) STACK.push(top);
      }
    } else if (self) tags[t].s++;
    else { tags[t].o++; STACK.push({ t, line: startLine }); }
    i = j + 1;
  } else { i++; line = startLine; }
}

console.log(orphans.length ? "NESTING ERRORS:\n" + orphans.slice(0, 10).join("\n") : "OK JSX nesting is well-formed");
console.log("Unclosed at EOF: " + (STACK.map(x => x.t + "@L" + x.line).join(", ") || "(none)"));
const bad = Object.entries(tags).filter(([k, v]) => v.o !== v.c).map(([k, v]) => `${k} open=${v.o} close=${v.c} self=${v.s}`);
console.log(bad.length ? "TAG COUNT MISMATCH:\n" + bad.join("\n") : "OK all " + Object.keys(tags).length + " tag types balanced");

/* brackets */
let st = [], errs = [], prev = "";
const op = { "(": ")", "[": "]", "{": "}" };
i = 0; line = 1;
while (i < code.length) {
  const c = code[i], n = code[i + 1];
  if (c === "\n") { line++; i++; continue; }
  if (/\s/.test(c)) { i++; continue; }
  if (c === "/" && n === "/") { while (i < code.length && code[i] !== "\n") i++; continue; }
  if (c === "/" && n === "*") { i += 2; while (i < code.length && !(code[i] === "*" && code[i + 1] === "/")) { if (code[i] === "\n") line++; i++; } i += 2; continue; }
  if (c === "'" && /[A-Za-z0-9]/.test(prev)) { i++; continue; }
  if (c === "'" || c === '"' || c === "`") { const q = c; i++; while (i < code.length && code[i] !== q) { if (code[i] === "\\") i++; if (code[i] === "\n") line++; i++; } i++; prev = q; continue; }
  if (op[c]) { st.push({ c, line }); i++; prev = c; continue; }
  if (c === ")" || c === "]" || c === "}") { const t = st.pop(); if (!t || op[t.c] !== c) errs.push(`line ${line}: stray ${c}`); i++; prev = c; continue; }
  prev = c; i++;
}
if (st.length) errs.push("UNCLOSED: " + st.map((x) => x.c + "@" + x.line).join(", "));
console.log(errs.length ? "BRACKET ERRORS:\n" + errs.join("\n") : "OK brackets balanced (" + line + " lines)");

const defs = [...code.matchAll(/(?:function|const)\s+([A-Z]\w*)\s*[=(]/g)].map((m) => m[1]);
const used = [...new Set([...code.matchAll(/<([A-Z]\w*)[\s/>]/g)].map((m) => m[1]))];
const miss = used.filter((u) => !defs.includes(u));
console.log(miss.length ? "UNDEFINED: " + miss.join(",") : "OK all " + used.length + " components defined");

/* app-specific integrity */
const views = [...code.matchAll(/view==="(\w+)"&&<(\w+)/g)].map((m) => m[1]);
const navKeys = [...new Set([...code.matchAll(/\{k:"(\w+)",e:/g)].map((m) => m[1]))];
const titles = [...code.matchAll(/(\w+):\["[^"]+","[^"]+"\]/g)].map((m) => m[1]);
console.log(navKeys.every((k) => views.includes(k)) ? "OK every nav item renders a view (" + views.length + " views)" : "MISSING VIEW: " + navKeys.filter((k) => !views.includes(k)));
console.log(views.every((v) => titles.includes(v)) ? "OK every view has a title" : "MISSING TITLE: " + views.filter((v) => !titles.includes(v)));

const settingKeys = [...code.matchAll(/\{k:"(\w+)",l:"/g)].map((m) => m[1]);
const dupes = settingKeys.filter((k, idx) => settingKeys.indexOf(k) !== idx);
console.log(dupes.length ? "DUPLICATE SETTING KEYS: " + dupes.join(",") : "OK " + settingKeys.length + " admin fields, all keys unique");
