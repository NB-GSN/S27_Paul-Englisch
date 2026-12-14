// Baut index.html aus src/ (eine einzige Datei, Bilder eingebettet).
// Aufruf:  node src/build.js
const fs = require("fs"), path = require("path");
const SRC = __dirname, ROOT = path.join(__dirname, "..");
const FILES = ["core.js", "lang.js", "game.js", "data.js", "art.js", "tasks.js", "ch1.js", "ch2.js", "ch3.js", "ch4.js", "ch5.js", "screens.js"];
const imgDir = path.join(ROOT, "img");
const imgs = {};
if(fs.existsSync(imgDir)) fs.readdirSync(imgDir).filter(f => f.endsWith(".webp")).sort().forEach(f => { imgs[f.replace(/\.webp$/, "")] = fs.readFileSync(path.join(imgDir, f)).toString("base64"); });
let js = "const IMG_B64 = " + JSON.stringify(imgs) + ";\n";
js += FILES.map(f => `/* ===== ${f} ===== */\n` + fs.readFileSync(path.join(SRC, f), "utf8")).join("\n");
const css = fs.readFileSync(path.join(SRC, "style.css"), "utf8");
let html = fs.readFileSync(path.join(SRC, "head.html"), "utf8");
html = html.replace("/*CSS*/", () => css).replace("/*JS*/", () => js.replace(/<\/script/gi, "<\\/script"));
fs.writeFileSync(path.join(ROOT, "index.html"), html);
console.log("index.html geschrieben:", Math.round(html.length / 1024), "KB,", Object.keys(imgs).length, "Bilder");
