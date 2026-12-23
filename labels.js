/* Margin labels.
   Left: section name, rotated, level with the top of its paragraph.
   Right: source, level with the bottom of its paragraph.
   Load after stirfry.js. */

var gSectionNames = { A: "Epistemology", B: "Circulation", C: "Politics" };

var NIETZSCHE = "On Truth and Lie in an\nExtra-Moral Sense,\nFriedrich Nietzsche, 1873.";
var BAUDRILLARD = "Simulacra and Simulations,\nJean Baudrillard, 1988.";
var STEYERL = "In Defense of the\nPoor Image,\nHito Steyerl, 2009.";
var LORUSSO = "Sketchy Realism,\nSilvio Lorusso, 2025.";
var CRAWFORD = "Eating the Future: The\nMetabolic Logic of AI Slop,\nKate Crawford, 2025.";
var BACKROOM = "The Backroom of Im/possible\nImages, Rosa Menkman, Me\nAndOther Me, 2025.";
var MANIFESTO = "School of the Image\nManifesto, Donatella\nDella Ratta, Noura\nTafeche, 2025.";
var WARK = "Ficting and Facting,\nMcKenzie Wark,2020.";
var CHATEAU = "On Purposefully Poor\nImages, Lucie Chateau, 2022.";
var NONSTATIC = "The Digital Image is\nNon-Static, Rosa Menkman, 2025.";

// Same order as gPool in stirfry.js.
var gSources = {
	A: [NIETZSCHE, WARK, WARK, BAUDRILLARD, CRAWFORD,
	    LORUSSO, LORUSSO, BACKROOM, MANIFESTO],
	B: [CRAWFORD, STEYERL, STEYERL, STEYERL, STEYERL,
	    LORUSSO, BACKROOM, BACKROOM, NONSTATIC],
	C: [CRAWFORD, CRAWFORD, CHATEAU, CHATEAU, BACKROOM, MANIFESTO]
};

var gSources = {
	A: [NIETZSCHE, WARK, WARK, BAUDRILLARD, CRAWFORD,
	    LORUSSO, LORUSSO, BACKROOM, MANIFESTO],
	B: [CRAWFORD, STEYERL, STEYERL, STEYERL, STEYERL,
	    LORUSSO, BACKROOM, BACKROOM, NONSTATIC],
	C: [CRAWFORD, CRAWFORD, CHATEAU, CHATEAU, BACKROOM, MANIFESTO]
};

var gLabelCSS = [
	'.mlabel { position: absolute; white-space: pre; line-height: 1.2; font-size: 13px;',
	'  font-family: "shapiro welter", Helvetica, Arial, sans-serif; }',
	'.mlabel-left { text-align: right; }',
	'@media (min-width: 901px) {',
'  #container { justify-content: flex-start; padding: clamp(24px, calc(100vh - 560px), 25vh) 0 80px 0;',
'    --ms: clamp(.7rem, 1.8vw, 1.3rem);',      // MAIN TEXT SIZE
'    --ls: calc(var(--ms) * .625);',           // labels = 13px when main text is at its 1.3rem max
'    --gap: 40px; --edge: 40px;',
'    --src: calc(var(--ls) * 13);',            // was 170px at 13px
'    --lab: calc(var(--ls) * 8);',             // was 100px at 13px
'    --left: max(11vw, calc(var(--edge) + var(--lab) + var(--gap)));',
'    --w: min(72vw, 100vw - var(--left) - 2 * var(--gap) - var(--src)); }',
'  #maintext { align-self: flex-start; margin: 0 0 0 var(--left);',
'    width: var(--w);',
'    font-size: var(--ms); }',
'  .mlabel { font-size: var(--ls); }',
'  .mlabel-left { right: calc(100% - var(--left) + var(--gap)); }',
'  .mlabel-right { left: calc(var(--left) + var(--w) + var(--gap)); }',
'}',
	'@media (max-width: 900px) { #labels { display: none; } }'
].join("\n");

function drawLabels() {
	var container = document.getElementById("container");
	var layer = document.getElementById("labels");
	if (!layer) {
		var style = document.createElement("style");
		style.textContent = gLabelCSS;
		document.head.appendChild(style);
		layer = document.createElement("div");
		layer.id = "labels";
		container.appendChild(layer);
	}
	layer.innerHTML = "";
	var box = container.getBoundingClientRect();
	var size = parseFloat(getComputedStyle(document.getElementById("maintext")).fontSize);

	function make(className, text) {
		var el = document.createElement("div");
		el.className = "mlabel " + className;
		el.textContent = text;
		layer.appendChild(el);
		return el;
	}

	for (var i = 0; i < gLength; i++) {
		var r = document.getElementById("j" + i).getBoundingClientRect();
		var section = gSlotSection[i];

		// Section name only once for neighbouring paragraphs of a section.
		if (i === 0 || gSlotSection[i - 1] !== section) {
			var name = make("mlabel-left", gSectionNames[section]);
			name.style.top = (r.top - box.top + 0.25 * size) + "px";
		}

		var source = make("mlabel-right", gSources[section][gPieceOfArt[i]].replace(/\.$/, ""));
		source.style.top = (r.top - box.top + 0.25 * size) + "px";
	}
		// Snapshot for print.js: positions measured while the screen layout is live.
	window.gSnapshot = { items: [], labels: [] };
	for (var s = 0; s < gLength; s++) {
		var sr = document.getElementById("j" + s).getBoundingClientRect();
		window.gSnapshot.items.push({
			left: sr.left - box.left, top: sr.top - box.top,
			width: sr.width, height: sr.height,
			html: document.getElementById("j" + s).innerHTML
		});
	}
	var ml = layer.querySelectorAll(".mlabel");
	for (var m = 0; m < ml.length; m++) {
		var mr = ml[m].getBoundingClientRect();
		window.gSnapshot.labels.push({
			left: mr.left - box.left, top: mr.top - box.top,
			width: mr.width, height: mr.height,
			text: ml[m].textContent,
			size: getComputedStyle(ml[m]).fontSize,
			isLeft: ml[m].classList.contains("mlabel-left")
		});
	}
	window.gSnapshot.textSize = size + "px";
}


window.addEventListener("load", function () {
	drawLabels();
	// Redraw whenever a paragraph is stirred.
	new MutationObserver(drawLabels).observe(document.getElementById("maintext"),
		{ subtree: true, childList: true, attributes: true });
	window.addEventListener("resize", drawLabels);
	if (document.fonts) {
		document.fonts.ready.then(drawLabels);
		document.fonts.addEventListener("loadingdone", drawLabels);
	}
});

