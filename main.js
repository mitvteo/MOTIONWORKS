'use strict';

const elements = new Map();

const $ = id => {
	if (elements.has(id)) return elements.get(id);
	const el = document.getElementById(id);
	if (el) {
		elements.set(id, el);
		return el;
	}
}

const lerp = (a, b, t) => a * (1 - t) + b * t;

/** @type {HTMLCanvasElement} */
const main = $('main');
const ctx = main.getContext('2d');
/** @type {HTMLCanvasElement} */
const kCanvas = $('keyframes');
const kctx = kCanvas.getContext('2d');
/** @type {HTMLCanvasElement} */
const eCanvas = $('explorer');
const ectx = eCanvas.getContext('2d');

let bg = "#0f0";

let keyframes = [];
let currentObject = null;

const layout = {
	keyframes: 30,
	explorer: 20
};

const icons = {};
[
	"camera",
	"element",
	"shape",
	"text",
	"frame"
].forEach(v => {
	for (let i = 0; i < 4; i++) {
		const img = new Image(128, 128);
		const name = v + String(i + 1);
		img.src = "assets/icons/" + name + ".png";
		icons[name] = img;
	}
});

// enums cause they lowkey cool
const KeyframeType = Object.freeze({
	PositionX: 0,
	PositionY: 1,
	Rotation: 2,
	ColorR: 3,
	ColorG: 4,
	ColorB: 5,
	Alpha: 6,
	AnchorX: 7,
	AnchorY: 8,
	Width: 9,
	Height: 10,

	// object specific
	
	// circle
	ArcStart: 11,
	ArcEnd: 12,
});

const BlendMode = Object.freeze({
	None: 0,
	Multiply: 1,
	Screen: 2,
	Darken: 3,
	Lighten: 4,
	Overlay: 5,
	Difference: 6,
});

const Objects = Object.freeze({
	Root: 0
});

class Keyframe {
	constructor(time, type, value, easing) {
		this.time = time;
		this.type = type;
		this.value = value;
		this.easing = easing;
	}
}

class Element {
	constructor(img, parent) {
		this.img = img;
		this.parent = parent ?? Objects.Root;
	}
}

function applyLayout() {
	const a = Math.round(layout.keyframes);
	$('top').style.width = "100%";
	$('top').style.height = `${100 - a}%`;
	kCanvas.style.width = "100%";
	kCanvas.style.height = `${a}%`;
	const b = Math.round(layout.explorer);
	eCanvas.style.width = `${b}%`;
	eCanvas.style.height = "100%";
	main.style.width = `${100 - b}%`;
	main.style.height = "100%";
}

function resize(canvas) {
	const [width, height] = [canvas.width, canvas.height] = [canvas.clientWidth, canvas.clientHeight];
	return [width, height];
}

class ExplorerLabel {
	constructor(label, level, icon) {
		this.icon = icon;
		this.label = label;
		this.level = level;
	}
}

const explorerAmt = [];
const explorer = [];
let explorerSelected = 3;
let explorerScroll = 0;
let explorerTargetScroll = 0;
function parseExplorer() {
	explorer.length = 0;
	for (let i = 0; i < 1000; i++) {
		explorer[i] = new ExplorerLabel(Math.random().toString(36).slice(2, 10), Math.floor(Math.random() * 5), ["camera", "element", "shape", "text", "frame"][Math.floor(Math.random() * 5)]);
	}
}

let emx = 0;
let emy = 0;
let em = false;
let ec = false;

eCanvas.addEventListener('mouseenter', e => {
	em = true;
})
eCanvas.addEventListener('mouseleave', e => {
	em = false;
})
eCanvas.addEventListener('mousemove', e => {
	const rect = eCanvas.getBoundingClientRect();

	emx = e.clientX - rect.left;
	emy = e.clientY - rect.top;
});
eCanvas.addEventListener('mousedown', e => {
	ec = true;
})

eCanvas.addEventListener('wheel', e => {
	explorerTargetScroll += e.deltaY * 0.03;
});

parseExplorer();

const explorerRandom = [];
function drawExplorer(delta) {
	const t = 1 - (0.775 ** (delta / 1000 * 60));

	explorerScroll = lerp(explorerScroll, explorerTargetScroll, t);
	if (explorerTargetScroll < 0) {
		explorerTargetScroll = lerp(explorerTargetScroll, 0, t);
	} else if (explorerTargetScroll > Math.max((explorer.length - 4), 0)) {
		explorerTargetScroll = lerp(explorerTargetScroll, Math.max((explorer.length - 4), 0), t);
	}

	const [width, height] = resize(eCanvas);
	const now = performance.now();
	ectx.fillStyle = "#222";
	ectx.fillRect(0, 0, width, height);
	ectx.font = '16px "DM Sans"';
	ectx.textBaseline = "middle";
	ectx.textAlign = "left";
	const start = Math.floor(explorerScroll);
	const yoffset = (explorerScroll - Math.floor(explorerScroll)) * -24;
	for (let s = start; s < Math.ceil(start + (height / 24)); s++) {
		const current = explorer[s];
		if (current) {
			const offset = current.level;
			let y = (s - start) * 24 + yoffset;
			if (explorerRandom[s] === undefined) explorerRandom[s] = Math.floor(Math.random() * 3);
			if (explorerAmt[s] === undefined) explorerAmt[s] = 0;
			if (explorerSelected === s) {
				explorerAmt[s] = lerp(explorerAmt[s], 2, t);
			} else {
				if (em && (emy > y && emy < y + 24)) {
					explorerAmt[s] = lerp(explorerAmt[s], 1, t);
					if (ec) {
						ec = false;
						explorerSelected = s;
					}
				} else {
					explorerAmt[s] = lerp(explorerAmt[s], 0, t);
				}
			}
			const w1 = Math.min(explorerAmt[s], 1);
			const w2 = Math.max(Math.min(explorerAmt[s] - 1, 1), 0);
			ectx.fillStyle = "#fff1";
			ectx.fillRect(w2 * width, y, (w1 - w2) * width, 24);
			ectx.fillStyle = "#09f4";
			ectx.fillRect(0, y, w2 * width, 24);
			ectx.fillStyle = "#fff";
			ectx.drawImage(icons[current.icon + String((explorerRandom[s] + Math.floor(now / 500)) % 3 + 1)], 6 + offset * 24, y, 24, 24);
			ectx.fillText(current.label, 6 + offset * 24 + 28, y + 12);
		}
	}
	ectx.fillStyle = "#444";
	ectx.fillRect(width - 2, 0, 2, height);
	ec = false;
}

function drawKeyframes() {
	const [width, height] = resize(kCanvas);
	kctx.fillStyle = "#222";
	kctx.fillRect(0, 0, width, height);
	kctx.fillStyle = "#444";
	kctx.fillRect(0, 0, width, 2);
}

function drawViewport() {
	const [width, height] = resize(main);
	ctx.fillStyle = "#111";
	ctx.fillRect(0, 0, width, height);
}

let lastFrame = performance.now();
function draw() {
	const now = performance.now();
	const delta = now - lastFrame;
	lastFrame = now;
	applyLayout();
	drawViewport();
	drawKeyframes();
	drawExplorer(delta);
	requestAnimationFrame(draw);
}

draw();
