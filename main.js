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
}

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

function drawExplorer() {
	const [width, height] = resize(eCanvas);
	ectx.fillStyle = "#222";
	ectx.fillRect(0, 0, width, height);
	ectx.fillStyle = "#444";
	ectx.fillRect(width - 2, 0, 2, height);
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

function draw() {
	applyLayout();
	drawViewport();
	drawKeyframes();
	drawExplorer();
	requestAnimationFrame(draw);
}

draw();
