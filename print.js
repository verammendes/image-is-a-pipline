/* Print sheet: a copy of the composition on screen, scaled to fit the page,
   plus print-only texts. Load after labels.js.
   Needs window.gSnapshot, which labels.js saves on every drawLabels(). */

// CHANGE THE PRINTED PAGE HERE (millimetres)
var PRINT = {
	pageW: 297, pageH: 210,   // A4 landscape
	margin: 8,                // white border around the composition

	title: "The image is a pipeline",
	subtitle: "Remixed text on the intersection\nbetween image and truth.",
	titleSize: 3.4,           // title size
	smallSize: 2.5,           // subtitle and date size
	edge: 6,                  // distance of the extra texts from the page edges
	subtitleTop: 5           // distance of the subtitle from the top edge
};

var MM = 96 / 25.4; // pixels per millimetre

function pad(n) { return (n < 10 ? "0" : "") + n; }

function dateStamp() {
	var d = new Date();
	return pad(d.getDate()) + "/" + pad(d.getMonth() + 1) + "/" + d.getFullYear() +
		" " + pad(d.getHours()) + ":" + pad(d.getMinutes());
}

function buildPrintSheet() {
	try { makePrintSheet(); } catch (e) { console.error("print.js:", e); }
}

function makePrintSheet() {
	var snap = window.gSnapshot;
	if (!snap || !snap.items.length || snap.items[0].width < 50) return; // nothing valid to copy

	var old = document.getElementById("printSheet");
	if (old) old.remove();

	var p = PRINT;
	var textSize = snap.textSize;
	var items = [];

	snap.items.forEach(function (s) {
		items.push({ kind: "text", r: s, html: s.html });
	});
	snap.labels.forEach(function (s) {
		items.push({ kind: "label", r: s, text: s.text, size: s.size, left: s.isLeft });
	});

	// Bounding box of everything, so the composition can be centred on the page.
	var b = { l: Infinity, t: Infinity, r: -Infinity, b: -Infinity };
	items.forEach(function (it) {
		b.l = Math.min(b.l, it.r.left);
		b.t = Math.min(b.t, it.r.top);
		b.r = Math.max(b.r, it.r.left + it.r.width);
		b.b = Math.max(b.b, it.r.top + it.r.height);
	});
	var bw = b.r - b.l, bh = b.b - b.t;

	var pageWpx = p.pageW * MM, pageHpx = (p.pageH - 1) * MM;
	var k = Math.min((pageWpx - 2 * p.margin * MM) / bw, (pageHpx - 2 * p.margin * MM) / bh);
	var tx = (pageWpx - bw * k) / 2 - b.l * k;
	var ty = (pageHpx - bh * k) / 2 - b.t * k;

	var style = document.getElementById("printStyle") || document.createElement("style");
	style.id = "printStyle";
	style.textContent = [
		'#printSheet { display: none; }',
		'@media print {',
		'  @page { size: ' + p.pageW + 'mm ' + p.pageH + 'mm; margin: 0; }',
		'  html body > *:not(#printSheet) { display: none !important; }',
		'  html body #container, html body #labels, html body #maintext { display: none !important; }',
		'  html body #printSheet { display: block !important; position: relative; width: ' + p.pageW + 'mm;',
		'    height: ' + (p.pageH - 1) + 'mm; overflow: hidden; background: #fff; }',
		'  .pscale { position: absolute; left: 0; top: 0; transform-origin: 0 0; }',
		'  .ptext { position: absolute; margin: 0; padding: 0; color: #000;',
		'    font-family: "athelas", Georgia, serif; line-height: 1.3;',
		'    text-align: justify; hyphens: auto; -webkit-hyphens: auto; }',
		'  .plabel { position: absolute; white-space: pre; line-height: 1.2; color: #000;',
		'    font-family: "shapiro welter", Helvetica, Arial, sans-serif; }',
		'  .pextra { position: absolute; margin: 0; color: #000; white-space: pre; line-height: 1.2; }',
		'  .ptitle { font-family: "athelas", Georgia, serif; font-size: ' + p.titleSize + 'mm;',
		'    text-transform: uppercase; }',
		'  .psub, .pdate { font-family: "shapiro welter", Helvetica, Arial, sans-serif;',
		'    font-size: ' + p.smallSize + 'mm; }',
		'}'
	].join("\n");
	document.head.appendChild(style); // last in line, so it wins

	var sheet = document.createElement("div");
	sheet.id = "printSheet";
	var scale = document.createElement("div");
	scale.className = "pscale";
	scale.style.transform = "translate(" + tx + "px, " + ty + "px) scale(" + k + ")";

	items.forEach(function (it) {
		var el = document.createElement("div");
		el.style.left = it.r.left + "px";
		el.style.top = it.r.top + "px";
		el.style.width = it.r.width + "px";
		if (it.kind === "text") {
			el.className = "ptext";
			el.style.fontSize = textSize;
			el.innerHTML = it.html;
		} else {
			el.className = "plabel";
			el.style.fontSize = it.size;
			el.style.textAlign = it.left ? "right" : "left";
			el.textContent = it.text;
		}
		scale.appendChild(el);
	});
	sheet.appendChild(scale);

	// Print-only texts, fixed on the page (not scaled).
	function extra(text, className, css) {
		var el = document.createElement("div");
		el.className = "pextra " + className;
		el.textContent = text;
		for (var key in css) el.style[key] = css[key];
		sheet.appendChild(el);
	}
	extra(p.title, "ptitle", { left: p.edge + "mm", top: (p.edge - 1) + "mm" });
	extra(p.subtitle, "psub", { right: p.edge + "mm", top: p.subtitleTop + "mm" });
	extra(dateStamp(), "pdate", { right: p.edge + "mm", bottom: (p.edge - 1) + "mm" });

	document.body.appendChild(sheet);
}

// Rebuild right before printing, from the snapshot saved by labels.js.
window.addEventListener("beforeprint", buildPrintSheet);
if (window.matchMedia) {
	var gPrintQuery = window.matchMedia("print");
	var gOnPrint = function (e) { if (e.matches) buildPrintSheet(); };
	if (gPrintQuery.addEventListener) gPrintQuery.addEventListener("change", gOnPrint);
	else if (gPrintQuery.addListener) gPrintQuery.addListener(gOnPrint);
}