const fs = require("fs");
const locales = ["vi", "ja", "en"];
const keys = locales.map((l) => {
  const src = fs.readFileSync(`src/lib/i18n/${l}.ts`, "utf8");
  return [...src.matchAll(/^  "([a-zA-Z0-9._]+)":/gm)].map((m) => m[1]);
});
const base = new Set(keys[0]);
let fail = 0;
for (let i = 1; i < locales.length; i++) {
  const s = new Set(keys[i]);
  const miss = [...base].filter((k) => !s.has(k));
  const ext = [...s].filter((k) => !base.has(k));
  if (miss.length || ext.length) {
    fail++;
    console.log(locales[i], "missing:", miss, "extra:", ext);
  }
}
console.log(`vi keys: ${base.size} | ja: ${keys[1].length} | en: ${keys[2].length}`);
console.log(fail === 0 ? "PARITY: OK" : "PARITY: FAIL");
