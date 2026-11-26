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
let currentRightClickedObject = null;

function invertEnum(a) {
	const t = [];
	for (const [i, v] of Object.entries(a)) {
		t[v] = i;
	}
	return t;
}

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
	for (let i = 0; i < 3; i++) {
		const img = new Image(128, 128);
		const name = v + String(i + 1);
		img.src = "assets/icons/" + name + ".png";
		icons[name] = img;
	}
});

const easing = {};
{
	function merge(x, a, b) {
		return (x < 0.5) ? (a(x * 2) / 2) : (b(x * 2 - 1) / 2 + 0.5);
	}

	// ease linear
	easing[0] = x => x;

	// ease quad
	easing[1] = x => x * x;
	easing[2] = x => 1 - (1 - x) * (1 - x);
	easing[3] = x => merge(x, easing[1], easing[2]);
	easing[4] = x => merge(x, easing[2], easing[1]);

	// ease cubic
	easing[5] = x => x * x * x;
	easing[6] = x => 1 - Math.pow(1 - x, 3);
	easing[7] = x => merge(x, easing[5], easing[6]);
	easing[8] = x => merge(x, easing[6], easing[5]);

	// ease quart
	easing[9] = x => x * x * x * x;
	easing[10] = x => 1 - Math.pow(1 - x, 4);
	easing[11] = x => merge(x, easing[9], easing[10]);
	easing[12] = x => merge(x, easing[10], easing[9]);

	// ease quint
	easing[13] = x => x * x * x * x * x;
	easing[14] = x => 1 - Math.pow(1 - x, 5);
	easing[15] = x => merge(x, easing[13], easing[14]);
	easing[16] = x => merge(x, easing[14], easing[13]);

	// ease sine
	easing[17] = x => 1 - Math.cos((x * Math.acos(-1)) / 2);
	easing[18] = x => Math.sin((x * Math.acos(-1)) / 2);
	easing[19] = x => merge(x, easing[17], easing[18]);
	easing[20] = x => merge(x, easing[18], easing[17]);

	// ease expo
	easing[21] = x => x == 0 ? 0 : Math.pow(2, 10 * x - 10);
	easing[22] = x => 1 - (x == 1 ? 0 : Math.pow(2, 10 * (1 - x) - 10));
	easing[23] = x => merge(x, easing[21], easing[22]);
	easing[24] = x => merge(x, easing[22], easing[21]);

	// ease circ
	easing[25] = x => 1 - Math.sqrt(1 - Math.pow(x, 2));
	easing[26] = x => Math.sqrt(1 - Math.pow(x - 1, 2));
	easing[27] = x => merge(x, easing[25], easing[26]);
	easing[28] = x => merge(x, easing[26], easing[25]);

	// ease elastic
	easing[29] = x => 2.70158 * x * x * x - 1.70158 * x * x;
	easing[30] = x => 1 + 2.70158 * Math.pow(x - 1, 3) + 1.70158 * Math.pow(x - 1, 2);
	easing[31] = x => merge(x, easing[29], easing[30]);
	easing[32] = x => merge(x, easing[30], easing[29]);

	// ease back
	easing[33] = x => x == 0 ? 0 : (x == 1 ? 1 : (-Math.pow(2, 10 * x - 10) * Math.sin((x * 10 - 10.75) * (2 * Math.acos(-1)) / 3)));
	easing[34] = x => x == 0 ? 0 : (x == 1 ? 1 : (Math.pow(2, -10 * x) * Math.sin((x * 10 - 0.75) * (2 * Math.acos(-1)) / 3) + 1));
	easing[35] = x => merge(x, easing[33], easing[34]);
	easing[36] = x => merge(x, easing[34], easing[33]);

	// ease none
	easing[37] = x => x < 0.5 ? 0 : 1
}

function ease(a, n) {
	return easing[a](Math.min(Math.max(n, 0), 1));
}

const EasingType = Object.freeze({
	Linear: 0,
	QuadIn: 1, QuadOut: 2, QuadInOut: 3, QuadOutIn: 4,
	CubicIn: 5, CubicOut: 6, CubicInOut: 7, CubicOutIn: 8,
	QuartIn: 9, QuartOut: 10, QuartInOut: 11, QuartOutIn: 12,
	QuintIn: 13, QuintOut: 14, QuintInOut: 15, QuintOutIn: 16,
	SineIn: 17, SineOut: 18, SineInOut: 19, SineOutIn: 20,
	ExpoIn: 21, ExpoOut: 22, ExpoInOut: 23, ExpoOutIn: 24,
	CircIn: 25, CircOut: 26, CircInOut: 27, CircOutIn: 28,
	ElasticIn: 29, ElasticOut: 30, ElasticInOut: 31, ElasticOutIn: 32,
	BackIn: 33, BackOut: 34, BackInOut: 35, BackOutIn: 36,
	None: 37,
});

const ClassType = Object.freeze({
	Root: 0,
	Shape: 1,
	Text: 2,
	Frame: 3,
});

const MapClassType = invertEnum(ClassType);

const IconMap = Object.freeze({
	0: 'camera',
	1: 'shape',
	2: 'text',
	3: 'frame'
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

class Keyframe {
	constructor(time, type, value, easing) {
		this.time = time;
		this.type = type;
		this.value = value;
		this.easing = easing;
	}
}

const project = {
	instances: [],
	audio: null,
	resolution: { w: 1920, h: 1080 }
}
class Instance {
	/**
	 * @param {Instance} parent - the instance the created instance is parented to
	 */
	constructor(classType, parent) {
		this.classType = classType;
		this.parent = parent ?? (classType === ClassType.Root ? undefined : root);
		this.children = [];
		this.name = Math.random().toString(36).slice(2, 10);
		if (parent) {
			parent.children.push(this);
			if (classType !== ClassType.Root) {
				let n = 0;
				while (true) {
					const name = MapClassType[classType] + String(n);
					let taken = false;
					for (let i = 0; i < parent.children.length; i++) {
						const v = parent.children[i];
						if (v.name === name) {
							taken = true;
							break;
						}
					}
					if (!taken) {
						this.name = name;
						break;
					}
					n++;
				}
			}
		}
		if (classType === ClassType.Root) {
			this.name = "Root";
		}
		project.instances.push(this);
	}

	delete() {
		for (let i = this.children.length - 1; i >= 0; i--) {
			this.children[i].delete();
		}
		[this.parent.children, project.instances].forEach(c => {
			if (c) {
				const ind = c.indexOf(this);
				if (ind >= 0) {
					c.splice(ind, 1);
				}
			}
		});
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
	constructor(label, level, target, icon) {
		this.icon = icon;
		this.label = label;
		this.level = level;
		this.target = target;
	}
}

const explorerAmt = [];
const explorer = [];
let explorerScroll = 0;
let explorerTargetScroll = 0;

let parseExplorerIndex = 0;

/**
 * @param {Instance} inst
 */
function addExplorerLabel(inst, level) {
	explorer[parseExplorerIndex++] = new ExplorerLabel(inst.name, level, inst, IconMap[inst.classType]);
}

/**
 * @param {Instance} inst
 */
function parseExplorerChildren(inst, level) {
	addExplorerLabel(inst, level);
	inst.children.forEach(c => {
		parseExplorerChildren(c, level + 1);
	});
}

function parseExplorer() {
	parseExplorerIndex = 0;
	explorer.length = 0;
	parseExplorerChildren(root, 0);
}

let mx = 0;
let my = 0;

document.addEventListener('mousemove', e => {
	mx = e.clientX;
	my = e.clientY;
});

let emx = 0;
let emy = 0;
let em = false;
let ec = false;
let erc = false;

eCanvas.addEventListener('mouseenter', e => em = true);
eCanvas.addEventListener('mouseleave', e => em = false);
eCanvas.addEventListener('mousemove', e => {
	const rect = eCanvas.getBoundingClientRect();

	emx = e.clientX - rect.left;
	emy = e.clientY - rect.top;
});
eCanvas.addEventListener('mousedown', e => {
	if (e.button === 0) {
		ec = true;
	}
});
eCanvas.addEventListener('contextmenu', e => {
	erc = true;
	e.preventDefault();
});

eCanvas.addEventListener('wheel', e => {
	explorerTargetScroll += e.deltaY * 0.03;
});

const root = new Instance(ClassType.Root);

parseExplorer();

$('sink').addEventListener('mouseup', e => {
	if (e.target === $('sink')) {
		hideContextMenu();
	}
});
$('sink').addEventListener('contextmenu', e => {
	e.preventDefault();
});

let cmoptions = null;
window.cm = function (i) {
	hideContextMenu();
	cmoptions[i].func();
}

const ctxmenu = $('ctxmenu');
const cmpadding = 12;
let lastmx = 0;
let lastmy = 0;
function showContextMenu(opt, n, noMove) {
	cmoptions = opt;
	n = n.toUpperCase() ?? "OPTIONS";

	// i don know how to do this better so im leaving it like this
	let d = `<li class="sub">${n}</li>`;
	opt.forEach((v, i) => {
		if (!v.hidden) { // this simplifies a lot of things despite being unclean
			if (v.title) {
				d += `<li class="sub padded">${v.text.toUpperCase()}</li>`
			} else {
				d += `<li onclick="window.cm(${i})">${v.text}</li>`
			}
		}
	});

	ctxmenu.innerHTML = d;

	$('sink').classList.add('visible');
	ctxmenu.scrollTop = 0;

	const width = ctxmenu.offsetWidth;
	const height = ctxmenu.offsetHeight;
	let x = mx;
	let y = my + 8;
	if (noMove) {
		x = lastmx;
		y = lastmy + 8;
	} else {
		lastmx = mx;
		lastmy = my;
	}
	if (x + width + cmpadding > window.innerWidth) {
		x = window.innerWidth - width - cmpadding;
	}
	if (y + height + cmpadding > window.innerHeight) {
		y = window.innerHeight - height - cmpadding;
	}
	x = Math.max(cmpadding, x);
	y = Math.max(cmpadding, y);

	ctxmenu.style.left = `${Math.floor(x)}px`;
	ctxmenu.style.top = `${Math.floor(y)}px`;
}

function hideContextMenu() {
	$('sink').classList.remove('visible');
	currentRightClickedObject = null;
}

function chooseElement(parent) {
	const opts = [];
	currentRightClickedObject = parent;

	['Shape', 'Text', 'Frame'].forEach(v => {
		opts.push({
			text: `Insert ${v}`,
			func: () => {
				currentObject = new Instance(ClassType[v], parent);
				parseExplorer();
			}
		});
	});
	showContextMenu(opts, `insert element`, true);
}

function scrollToSelected() {
	for (let i = 0; i < explorer.length; i++) {
		console.log(explorer[i].target, currentObject)
		if (explorer[i].target === currentObject) {
			explorerTargetScroll = i - 4;
			break;
		}
	}
}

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
			const y = (s - start) * 24 + yoffset;
			const hover = em && (emy > y && emy < y + 24);

			if (explorerRandom[s] === undefined) explorerRandom[s] = Math.floor(Math.random() * 3);
			if (explorerAmt[s] === undefined) explorerAmt[s] = 0;

			if (hover) {
				if (erc) {
					currentRightClickedObject = current.target;
					showContextMenu([
						{
							text: "Insert element...",
							func: () => {
								chooseElement(current.target);
							}
						},
						{
							text: "Delete element",
							func: () => {
								current.target.delete();
								parseExplorer();
							},
							hidden: current.target.classType === ClassType.Root
						},
						{
							text: "explorer",
							title: true,
						},
						{
							text: "Scroll to selected element",
							func: () => {
								scrollToSelected();
							}
						},
					], `editing ${current.target.name}`);
					erc = false;
				}
			}
			if (currentRightClickedObject === current.target) {
				explorerAmt[s] = lerp(explorerAmt[s], 3, t);
			} else if (currentObject === current.target) {
				explorerAmt[s] = lerp(explorerAmt[s], 2, t);
			} else {
				if (hover) {
					explorerAmt[s] = lerp(explorerAmt[s], 1, t);
					if (ec) {
						currentObject = current.target;
						ec = false;
					}
				} else {
					explorerAmt[s] = lerp(explorerAmt[s], 0, t);
				}
			}
			const w1 = Math.min(explorerAmt[s], 1);
			const w2 = Math.max(Math.min(explorerAmt[s] - 1, 1), 0);
			const w3 = Math.max(Math.min(explorerAmt[s] - 2, 1), 0);
			ectx.fillStyle = "#fff1";
			ectx.fillRect(w2 * width, y, (w1 - w2) * width, 24);
			ectx.fillStyle = "#07f8";
			ectx.fillRect(w2 * width, y, (w3 - w2) * width, 24);
			ectx.fillStyle = "#70f8";
			ectx.fillRect(0, y, w3 * width, 24);
			ectx.fillStyle = "#fff";
			ectx.drawImage(icons[current.icon + String((explorerRandom[s] + Math.floor(now / 500)) % 3 + 1)], 6 + offset * 18, y, 24, 24);
			ectx.fillText(current.label, 6 + offset * 18 + 28, y + 12);
		}
	}
	if (erc) {
		showContextMenu([
			{
				text: "Scroll to selected element",
				func: () => {
					scrollToSelected();
				}
			},
		], "explorer");
		erc = false;
	}
	ectx.fillStyle = "#444";
	ectx.fillRect(width - 2, 0, 2, height);
	erc = false;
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
