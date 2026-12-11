'use strict'; // hi zamu

// honestly most of the math logic i make and then i cant remember the reasoning behind
// why they are structured
// im sorry to anyone reading my math ;-;
// same for code im sorry for the spaghetti code

// dear reviewers, can yall find a way to market my app maybe idk
// just asking i spent so long on this pleaseeeeeeeeeeeeeeeee
// i mean it would lowkey be a waste if i kept this too myself......
// its ok if not just like im asking kindly

// all comments were wrote during coder's block if thats even a thing (i got adhd soryyyy)
// except for the type annotations obviously they are so my little vscode can autocomplete easier

const {
	AudioBufferSource,
	BufferTarget,
	CanvasSource,
	getFirstEncodableAudioCodec,
	getFirstEncodableVideoCodec,
	Mp4OutputFormat,
	Output,
	OutputFormat,
	Quality,
} = Mediabunny; // thank you mediabunny! 

const elements = new Map();

// MAYBE this is more efficient idk i wrote this near the start and now im using it
const $ = id => {
	if (elements.has(id)) return elements.get(id);
	const el = document.getElementById(id);
	if (el) {
		elements.set(id, el);
		return el;
	}
}

// day 583 of asking javascript to add Math.lerp (why doesnt it exist)
const lerp = (a, b, t) => a * (1 - t) + b * t;

// i lvoe messy naming schemes!!
/** @type {HTMLCanvasElement} */
const main = $('main');
/** @type {CanvasRenderingContext2D} */
const ctx = main.getContext('2d');
/** @type {HTMLCanvasElement} */
const kCanvas = $('keyframes');
const kctx = kCanvas.getContext('2d');
/** @type {HTMLCanvasElement} */
const eCanvas = $('explorer');
const ectx = eCanvas.getContext('2d');
/** @type {HTMLCanvasElement} */
const iCanvas = $('easing');
const ictx = iCanvas.getContext('2d');

const audio = new AudioContext();

let bg = "#fff";

let keyframes = [];
let currentObject = null;
let currentKeyframe = null;
let currentRightClickedObject = null;

// haha enums youll find these later
function invertEnum(a) {
	const t = [];
	for (const [i, v] of Object.entries(a)) {
		t[v] = i;
	}
	return t;
}

const layout = {
	keyframes: 30,
	explorer: 20,
	inspector: 15,
};

const icons = {};
// im too lazy to write all this code out so i will use a foreach loop
[
	"camera",
	"element",
	"shape",
	"text",
	"frame",
	"anchor"
].forEach(v => {
	for (let i = 0; i < 3; i++) {
		const img = new Image(128, 128);
		const name = v + String(i + 1);
		img.src = "assets/icons/" + name + ".png";
		icons[name] = img;
	}
});

// a REALLY GOOD easing library i just copy and paste between projects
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

	// ease random!
	const r = [];
	for (let i = 0; i < 5000; i++) {
		r.push(Math.random());
	}

	easing[38] = x => r[Math.floor(x * 5000)];
}

function ease(a, n) {
	if (n >= 1) return 1;
	if (n <= 0) return 0;
	return easing[a](n);
}

// enums cause they lowkey cool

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
	None: 37, Random: 38
});
const MapEasingType = invertEnum(EasingType);

const ClassType = Object.freeze({
	Root: 0,
	Shape: 1,
	Text: 2,
	Frame: 3,
	Anchor: 4,
});
const MapClassType = invertEnum(ClassType);

const NodeType = Object.freeze({
	Repeat: 0,
});

const MapNodeType = invertEnum(NodeType);

const IconMap = Object.freeze({
	0: 'camera',
	1: 'shape',
	2: 'text',
	3: 'frame',
	4: 'anchor',
});

const NodeIconMap = Object.freeze({
});

const ShapeType = Object.freeze({
	Rectangle: 0,
	Circle: 1,
	Triangle: 2,
	RightTriangle: 3,
});

const MapShapeType = invertEnum(ShapeType);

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

	// text
	TypeOut: 13,
	LetterSpacing: 14,

	// anchor
	Scale: 15,

	// any shape
	OutlineR: 16,
	OutlineG: 17,
	OutlineB: 18,
	OutlineAlpha: 19,
	OutlineThickness: 20,

	// repeat node
	OffsetX: 21,
	OffsetY: 22,
	OffsetRotation: 23,
	OffsetTime: 24,
	RepeatAmount: 25,
});

const keyframeDefaults = {
	[KeyframeType.Alpha]: 1,
	[KeyframeType.Width]: 100,
	[KeyframeType.Height]: 100,
	[KeyframeType.ArcStart]: 0,
	[KeyframeType.ArcEnd]: 360,
	[KeyframeType.Scale]: 1,
	[KeyframeType.AnchorX]: 0.5,
	[KeyframeType.AnchorY]: 0.5,
	[KeyframeType.TypeOut]: 1,
	[KeyframeType.RepeatAmount]: 1,
}

const MapKeyframeType = invertEnum(KeyframeType);

// is this how i should be doing stuff like this where its generated (im too lazy to 
// write all the stuff out as predetermined)
const PropertyTypes = (() => {
	const PropertyTypesBases = {
		object: [0, 1, 2],
		ui: [3, 4, 5, 6, 7, 8, 9, 10],
		uiObject: [16, 17, 18, 19, 20]
	}

	const ClassTypeBases = {
		0: ['object', 15],
		1: ['object', 'ui', 'uiObject'],
		2: ['object', 'ui', 13, 14, 'uiObject'],
		3: ['object', 'ui'],
		4: ['object', 15]
	}

	const r = {};

	for (const [i, v] of Object.entries(ClassTypeBases)) {
		r[i] = [];
		v.forEach(n => {
			if (PropertyTypesBases[n]) {
				PropertyTypesBases[n].forEach(p => {
					r[i].push(p);
				});
			} else {
				r[i].push(n);
			}
		});
	}

	return r;
})();

const NodePropertyTypes = {
	[NodeType.Repeat]: [21, 22, 23, 24, 25]
}

const BlendMode = Object.freeze({
	None: 0,
	Multiply: 1,
	Screen: 2,
	Darken: 3,
	Lighten: 4,
	Overlay: 5,
	Difference: 6,
});

// never done this before it my first time making clipboard handler!!
async function copy(text, type) {
	if (type) {
		await navigator.clipboard.writeText(`[mitvteo-motionworks : ${type}]\n` + text);
	} else {
		await navigator.clipboard.writeText(text);
	}
}

document.addEventListener('paste', e => {
	if (e.target.tagName === 'INPUT' ||
		e.target.tagName === 'TEXTAREA' ||
		e.target.tagName === 'SELECT' ||
		e.target.isContentEditable) return;
	// also replace \r\n with just \n JUST IN CASE cause idk how the clipboard really works
	const raw = (e.clipboardData).getData('text').replace(/\r\n|\r/g, '\n');
	const element = '[mitvteo-motionworks : element]\n';
	const node = '[mitvteo-motionworks : node]\n';

	if (raw.startsWith(element)) {
		const content = raw.slice(element.length);

		const i = jsonToInstance(JSON.parse(content), currentObject ? ((keysDown.has('ShiftLeft') || keysDown.has('ShiftRight') || currentObject.classType === ClassType.Root) ? currentObject : currentObject.parent) : root);
		currentObject = i;
		parseExplorer();
	}

	if (currentObject && raw.startsWith(node)) {
		const content = raw.slice(node.length);

		const i = jsonToNode(JSON.parse(content), currentObject);
		currentObject = i;
		parseExplorer();
	}
});

class ElementKeyframe {
	constructor(time, length, start, end, easing, element, track, useStart) {
		this.time = time;
		this.length = length;
		this.start = start ?? 0;
		this.end = end;
		this.easing = easing;
		this.useStart = useStart ?? false;
		this.element = element;
		this.track = track;
		element.keyframes[track].push(this);
	}

	delete() {
		const i = this.element.keyframes[this.track].indexOf(this);
		if (i !== -1) {
			this.element.keyframes[this.track].splice(i, 1);
			if (currentKeyframe === this) currentKeyframe = null;
		}
	}

	json() {
		const a = {};
		a.t = this.time;
		a.len = this.length;
		a.end = this.end;
		a.ease = this.easing;
		a.track = this.track;
		if (this.useStart) {
			a.start = this.start;
		}
		return a;
	}
}

function jsonToKeyframe(obj, element) {
	return new ElementKeyframe(obj.t, obj.len, obj.start, obj.end, obj.ease, element, obj.track, obj.start !== undefined);
}

function getValue(track, time, fallback) {
	if (track.length <= 0) return fallback;
	let last = fallback;
	let lastTime = Infinity;
	let current = null;
	let currentT = null;
	for (let i = 0; i < track.length; i++) {
		/** @type {ElementKeyframe} */
		const kf = track[i];

		if (time >= kf.time && time < kf.time + kf.length && !current) {
			const t = (time - kf.time) / kf.length;
			if (kf.useStart) return lerp(kf.start, kf.end, ease(kf.easing, t));
			else {
				current = kf;
				currentT = t;
				break;
			}
		} else {
			const passed = time - (kf.time + kf.length);
			if (passed >= 0 && passed <= lastTime) {
				last = kf.end;
				lastTime = passed;
			}
		}
	}
	if (current) {
		return lerp(last, current.end, ease(current.easing, currentT));
	}
	return last;
}

const presetNames = [
	'my new animation', 'really good animation', 'cool animation', 'amazing 2d animation', 'motion graphics is my passion',
	'name', 'naming stuff is hard okay', 'insert name here', 'hii', 'animation', 'i love animating'
];

// ignore how is messy and im not bothered to organize it
// theres better stuff to do like actually working on features
// and writing comments
const project = {
	instances: [],
	audio: null,
	audioRaw: null,
	resolution: { w: 1920, h: 1080 },
	bpm: 60,
	bpmOffset: 0,
	fps: 60,
	name: Math.random() > 0.95 ? presetNames[Math.floor(Math.random() * presetNames.length)] : 'new project',
	time: 0,
};

$('name').value = project.name;
document.title = `${project.name} - MOTIONWORKS`;

$('name').addEventListener('input', e => {
	$('name').value = $('name').value.replace(/[<>:"/\\|?*\x00-\x1F]/g, "").slice(0, 100);
	project.name = $('name').value.length === 0 ? 'new project' : $('name').value.trim();
	document.title = `${project.name} - MOTIONWORKS`;
});

function projectToJSON() {
	const a = {
		resolution: project.resolution,
		bpm: project.bpm,
		bpmOffset: project.bpmOffset,
		audio: new Uint8Array(project.audioRaw).toBase64(),
		root: root.json(),
		name: project.name,
		time: project.time,
	}
	return JSON.stringify(a);
}

async function importJSONProject(json) {
	const data = JSON.parse(json);

	project.name = data.name ?? "new project";
	$('name').value = project.name;
	document.title = `${project.name} - MOTIONWORKS`;

	project.resolution.w = data.resolution.w;
	project.resolution.h = data.resolution.h;

	project.bpm = data.bpm;
	project.bpmOffset = data.bpmOffset;
	project.time = data.time;

	if (data.audio) {
		project.audioRaw = Uint8Array.fromBase64(data.audio).buffer;
		const audioBuffer = await audio.decodeAudioData(project.audioRaw.slice());
		project.audio = audioBuffer;
	}

	for (let i = project.instances.length - 1; i >= 0; i--) {
		if (project.instances[i] !== root) {
			project.instances[i].delete();
		}
	}

	root.name = data.root.name;
	for (const [i, v] of Object.entries(data.root.keyframes)) {
		root.keyframes[i].length = 0;
		v.forEach(k => {
			k.track = i;
			jsonToKeyframe(k, root);
		});
	}
	data.root.children.forEach(v => {
		jsonToInstance(v, root);
	});
	parseExplorer();
}

let highlightedPosition = null;
class Instance {
	/**
	 * @param {Instance} parent - the instance the created instance is parented to
	 */
	constructor(classType, parent) {
		this.classType = classType;
		this.parent = parent ?? (classType === ClassType.Root ? undefined : root);
		this.children = [];
		this.nodes = {};
		this.keyframes = {};
		PropertyTypes[classType].forEach(p => {
			this.keyframes[p] = [];
		});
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
		if (classType === ClassType.Shape) {
			this.shape = ShapeType.Rectangle;
		}
		if (classType === ClassType.Text) {
			this.text = 'Text';
			this.font = 'DM Sans';
			this.bold = false;
		}
		project.instances.push(this);
	}

	json() {
		const a = {};
		a.classType = this.classType;
		a.children = [];
		this.children.forEach((v, i) => {
			a.children[i] = v.json();
		});
		a.name = this.name;
		a.extra = {
			shape: this.shape,
			text: this.text,
			font: this.font,
			bold: this.bold
		};
		a.keyframes = {};
		for (const [i, v] of Object.entries(this.keyframes)) {
			if (v.length > 0) {
				a.keyframes[i] = [];
				v.forEach(k => {
					a.keyframes[i].push(k.json());
				});
			}
		}
		a.nodes = {};
		for (const [i, v] of Object.entries(this.nodes)) {
			a.nodes[i] = v.json();
		}
		return a;
	}

	value(n, t) {
		return getValue(this.keyframes[n], timePosition - (t ?? 0), keyframeDefaults[n] ?? 0);
	}

	draw(target, to) {
		/** @type {CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D} */
		const context = target ?? ctx;
		const timeOffset = to ?? 0;
		// TODO after making keyframes detect if current time is in range
		// if not dont render

		// i think ctx.save() SUCKS!!!! because it saves everything
		// and thats not good memory wise.... and this is all i need
		const oldTransform = context.getTransform();

		for (let i = 0; i < ((this.nodes[NodeType.Repeat]) ? this.nodes[NodeType.Repeat].value(KeyframeType.RepeatAmount, timeOffset) : 1); i++) {
			let t = timeOffset;
			if (this.nodes[NodeType.Repeat]) t += this.nodes[NodeType.Repeat].value(KeyframeType.OffsetTime, timeOffset) * i * (60 / project.bpm);

			let r2 = 0;
			const [x, y, r] = (() => {
				const a = [
					this.value(KeyframeType.PositionX, t),
					this.value(KeyframeType.PositionY, t),
					this.value(KeyframeType.Rotation, t)
				];
				if (this.nodes[0]) {
					a[0] += this.nodes[NodeType.Repeat].value(KeyframeType.OffsetX, timeOffset) * i;
					a[1] += this.nodes[NodeType.Repeat].value(KeyframeType.OffsetY, timeOffset) * i;
					r2 = this.nodes[NodeType.Repeat].value(KeyframeType.OffsetRotation, timeOffset) * i;
				}
				return a;
			})();

			// root should act like a camera instead of an object
			// i mean it does has a camera icon
			if (this.classType === ClassType.Root) {
				context.rotate((r + r2) * (Math.PI / 180));
				context.translate(-x, y);
			} else {
				if (r2) context.rotate(r2 * (Math.PI / 180));
				context.translate(x, -y);
				context.rotate(r * (Math.PI / 180));
			}

			switch (this.classType) { // i still gotta draw myself
				case ClassType.Shape:
					{
						const [w, h, r, g, b, a, ax, ay, or, og, ob, oa, ot] = (() => {
							return [
								this.value(KeyframeType.Width, t),
								this.value(KeyframeType.Height, t),
								this.value(KeyframeType.ColorR, t),
								this.value(KeyframeType.ColorG, t),
								this.value(KeyframeType.ColorB, t),
								this.value(KeyframeType.Alpha, t),
								this.value(KeyframeType.AnchorX, t),
								this.value(KeyframeType.AnchorY, t),
								this.value(KeyframeType.OutlineR, t),
								this.value(KeyframeType.OutlineG, t),
								this.value(KeyframeType.OutlineB, t),
								this.value(KeyframeType.OutlineAlpha, t),
								this.value(KeyframeType.OutlineThickness, t)
							];
						})();
						switch (this.shape) {
							case ShapeType.Rectangle:
								context.beginPath();
								context.rect(w * -(ax), h * -(1 - ay), w, h);
								context.globalAlpha = a;
								context.fillStyle = `rgb(${r}, ${g}, ${b})`;
								context.fill();
								if (oa > 0 && ot > 0) {
									context.lineWidth = ot;
									context.globalAlpha = oa;
									context.strokeStyle = `rgb(${or}, ${og}, ${ob})`;
									context.stroke();
									context.globalAlpha = 1;
								}
								break;
						}
					}
					break;
				case ClassType.Text:
					{
						const [w, h, r, g, b, a, ax, ay, or, og, ob, oa, ot] = (() => {
							return [
								this.value(KeyframeType.Width, t),
								this.value(KeyframeType.Height, t),
								this.value(KeyframeType.ColorR, t),
								this.value(KeyframeType.ColorG, t),
								this.value(KeyframeType.ColorB, t),
								this.value(KeyframeType.Alpha, t),
								this.value(KeyframeType.AnchorX, t),
								this.value(KeyframeType.AnchorY, t),
								this.value(KeyframeType.OutlineR, t),
								this.value(KeyframeType.OutlineG, t),
								this.value(KeyframeType.OutlineB, t),
								this.value(KeyframeType.OutlineAlpha, t),
								this.value(KeyframeType.OutlineThickness, t)
							];
						})();
						const spacing = this.value(KeyframeType.LetterSpacing, t);
						context.letterSpacing = `${spacing}px`;
						context.font = `${this.bold ? 'bold ' : ''} 50px "${this.font}"`;
						const size = context.measureText(this.text);
						const tr = context.getTransform();
						context.globalAlpha = a;
						context.fillStyle = `rgb(${r}, ${g}, ${b})`;
						// context.fillText(this.text, w * -(ax), h * -(1 - ay));
						context.scale(w / 100, h / 100);
						const shortened = this.text.slice(0, this.value(KeyframeType.TypeOut, t) * (this.text.length + 1));
						context.fillText(shortened, size.width * -(ax) + spacing / 2, (-25) * -(1 - ay));
						if (oa > 0 && ot > 0) {
							context.lineWidth = ot;
							context.globalAlpha = oa;
							context.strokeStyle = `rgb(${or}, ${og}, ${ob})`;
							context.strokeText(shortened, size.width * -(ax) + spacing / 2, (-25) * -(1 - ay));
							context.globalAlpha = 1;
						}
						context.setTransform(tr);
					}
					break;
				case ClassType.Root:
				case ClassType.Anchor:
					const [s] = (() => {
						return [getValue(this.keyframes[KeyframeType.Scale], timePosition, 1)];
					})();
					context.scale(s, s);

					if (currentObject === this) {
						highlightedPosition = context.getTransform();
					}

					break;
			}

			// while we are in this transform lets just draw every child so it 
			// lags less and they should inherit parent position anyway
			// hope nothing bad and unexpected results from this (foreshadowing?)
			this.children.forEach(c => {
				c.draw(target, t);
			});
			context.setTransform(oldTransform);
		}
	}

	delete() {
		if (currentObject == this) currentObject = null;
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

class ElementNode {
	/**
	 * @param {Instance} parent - the instance the created instance is parented to
	 */
	constructor(type, parent) {
		this.nodeType = type;
		this.parent = parent;
		this.keyframes = {};
		NodePropertyTypes[type].forEach(p => {
			this.keyframes[p] = [];
		});
		this.name = MapNodeType[type];
		parent.nodes[type] = this;
	}

	json() {
		const a = {};
		a.nodeType = this.nodeType;
		a.name = this.name;
		a.keyframes = {};
		for (const [i, v] of Object.entries(this.keyframes)) {
			if (v.length > 0) {
				a.keyframes[i] = [];
				v.forEach(k => {
					a.keyframes[i].push(k.json());
				});
			}
		}
		return a;
	}

	value(n, t) {
		return getValue(this.keyframes[n], timePosition - (t ?? 0), keyframeDefaults[n] ?? 0);
	}

	delete() {
		if (currentObject == this) currentObject = null;
		delete this.parent.nodes[NodeType.Repeat];
	}
}
function jsonToNode(obj, parent) {
	const a = new ElementNode(obj.nodeType, parent);
	a.name = obj.name;
	for (const [i, v] of Object.entries(obj.keyframes)) {
		v.forEach(k => {
			k.track = i;
			jsonToKeyframe(k, a);
		});
	}
	return a;
}

function jsonToInstance(obj, parent) {
	if (obj.classType === ClassType.Root) {
		showNotice("looks like you copied the root object.<br>we currently don't support importing yet... check back later.");
		return;
	}

	const a = new Instance(obj.classType, parent);
	a.name = obj.name;
	if (obj.extra) {
		for (const [i, v] of Object.entries(obj.extra)) {
			a[i] = v;
		}
	}
	for (const [i, v] of Object.entries(obj.keyframes)) {
		v.forEach(k => {
			k.track = i;
			jsonToKeyframe(k, a);
		});
	}
	if (obj.nodes) {
		for (const [i, v] of Object.entries(obj.nodes)) {
			a.nodes[i] = jsonToNode(v, a);
		}
	}
	obj.children.forEach(v => {
		jsonToInstance(v, a);
	});
	return a;
}

function applyLayout() {
	const a = Math.round(layout.keyframes);
	$('top').style.width = "100%";
	kCanvas.style.width = "100%";
	kCanvas.style.height = `${a}%`;
	const b = Math.round(layout.explorer);
	const c = Math.round(layout.inspector);
	eCanvas.style.width = `${b}%`;
	eCanvas.style.height = "100%";
	main.style.width = `${100 - b - c}%`;
	main.style.height = "100%";
	$('inspector').style.height = "100%";
	$('inspector').style.width = `${c}%`;
}

function resize(canvas, mult) {
	const [width, height] = [canvas.width, canvas.height] = [canvas.clientWidth * (mult ?? 1), canvas.clientHeight * (mult ?? 1)];
	return [width, height];
}

class ExplorerLabel {
	constructor(level, target, icon) {
		this.icon = icon;
		this.level = level;
		this.target = target;
	}
}

const config = {
	showTimelineBeats: true,
	timelineSnapping: 4,
	waveformFidelity: 100,
	useRMS: false,
	waveformResolution: 1,
};

const explorerAmt = [];
const explorer = [];
let explorerScroll = 0;
let explorerTargetScroll = 0;

let parseExplorerIndex = 0;

/**
 * @param {Instance} inst
 */
function addExplorerLabel(inst, level, special) {
	explorer[parseExplorerIndex++] = new ExplorerLabel(level, inst, ((inst instanceof ElementNode) ? NodeIconMap[inst.nodeType] : IconMap[inst.classType]) ?? 'element', special);
}

/**
 * @param {Instance} inst
 */
function parseExplorerChildren(inst, level) {
	addExplorerLabel(inst, level);
	for (const [i, c] of Object.entries(inst.nodes)) {
		addExplorerLabel(c, level + 1, true);
	}
	inst.children.forEach(c => {
		parseExplorerChildren(c, level + 1);
	});
}

// woah nested stuff it works REALLY WELL
function parseExplorer() {
	parseExplorerIndex = 0;
	explorer.length = 0;
	parseExplorerChildren(root, 0);
}

let mx = 0;
let my = 0;
let md = false;

document.addEventListener('mousemove', e => {
	mx = e.clientX;
	my = e.clientY;
});
document.addEventListener('mousedown', e => md = true);
document.addEventListener('mouseup', e => md = false);

const help = [
	'keep in mind some functions are hidden behind context menus! try right clicking stuff!',
	'and check out the readme <a href="https://github.com/mitvteo/MOTIONWORKS/blob/main/README.md">HERE</a> for more help!',
	'',
	'to load audio or load a previously saved project, find your file explorer and drop the file into the window.', // TODO
	'[Ctrl] + [S] : saves the project and downloads it',
	'[Space] or [K] : toggle playback',
	'[Delete] or [Backspace] : deletes the current element or keyframe (whatever you interacted with last)',
	'[Ctrl] + [C] : copy the current element or keyframe',
	'[Ctrl] + [V] : paste the object stored to clipboard',
	'(you can paste these into text editors or send them to a friend!)',
	'[Left] or [Right] : move the playhead forward or backward in time',
	'[Ctrl] + [H] : open this help menu!',
	'[Ctrl] + [I] : insert element into currently selected element (or the root object)',
];

const keysDown = new Set();

document.addEventListener('keydown', e => {
	// raghhhhh why does space change the checkbox
	// so space does a lot more than changing checkboxes
	if ((e.target.matches('input[type="checkbox"]') || e.target.tagName === 'BUTTON') && e.code === 'Space') {
		e.preventDefault();
		e.target.blur();
	} else {
		// had to look this up
		// why is nothing intuitive and autocompleted here

		if (e.target.tagName === 'INPUT' ||
			e.target.tagName === 'TEXTAREA' ||
			e.target.tagName === 'SELECT' ||
			e.target.isContentEditable) return;
	}

	if (keysDown.has(e.code)) return;
	keysDown.add(e.code);

	if (e.code === "Space" || e.code === 'KeyK') {
		// simple enough
		if (playing) {
			stopAudio();
		} else {
			playAudio();
		}
	} else if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') {
		const ms = (60 / project.bpm);
		const bms = (ms / config.timelineSnapping);

		if (e.code === 'ArrowRight') bgmStart += bms;
		else bgmStart -= bms;
		bgmStart = Math.max(bgmStart, 0);
		if (playing) {
			stopAudio();
			playAudio();
		}
	} else if (e.code === 'Delete' || e.code === 'Backspace') {
		if (lastWindow === 'keyframes') {
			if (currentKeyframe) currentKeyframe.delete();
		} else if (lastWindow === 'explorer') {
			if (currentObject) {
				if (currentObject.classType === ClassType.Root) {
					showNotice("you can't delete the root object!", "my bad");
				} else {
					currentObject.delete();
					parseExplorer();
				}
			}
		}
	} else if (e.ctrlKey) {
		if (e.code === 'KeyC') {
			if (lastWindow === 'explorer') {
				if (currentObject) {
					e.preventDefault();
					if (currentObject instanceof Instance) {
						copy(JSON.stringify(currentObject.json()), 'element');
					} else {
						copy(JSON.stringify(currentObject.json()), 'node');
					}
				}
			}
		} else if (e.code === 'KeyS') {
			e.preventDefault();
			const url = URL.createObjectURL(new Blob([projectToJSON()], { type: 'application/json' }));
			const link = document.createElement('a');
			link.href = url;
			link.download = `${project.name}.motionworks`;

			document.body.appendChild(link);
			link.click();

			document.body.removeChild(link);
			URL.revokeObjectURL(url);
		} else if (e.code === 'KeyH') {
			e.preventDefault();
			showNotice(help.join('<br>'), 'sweet!');
		} else if (e.code === 'KeyI') {
			e.preventDefault();
			if (currentObject instanceof Instance) {
				chooseElement(currentObject ?? root, true);
			}
		}
	}
});
document.addEventListener('keyup', e => {
	keysDown.delete(e.code);
});

let emx = 0;
let emy = 0;
let em = false;
let ec = false;
let erc = false;

document.body.addEventListener('dragover', e => e.preventDefault());
document.body.addEventListener('drop', async (e) => {
	e.preventDefault();

	let type = null;
	const file = e.dataTransfer.files[0];
	if (file) {
		if (file.type.startsWith('audio/')) type = 'audio';
		else if (file.name.includes('.motionworks')) type = 'project';
	}

	if (type === 'audio') {
		try {
			const arrayBuffer = await file.arrayBuffer();
			project.audioRaw = arrayBuffer.slice();
			const audioBuffer = await audio.decodeAudioData(arrayBuffer);
			project.audio = audioBuffer;
		} catch (err) {
			showNotice("the audio file supplied was either corrupted, not recognized, or unreadable by your browser...", 'ok');
		}
	} else {
		const json = await file.text();
		importJSONProject(json);
	}
});

let startedAt = 0;
let bgmStart = 0;
let timePosition = 0;
let playing = false;
let bgm = null;

function playAudio() {
	playing = true;
	startedAt = audio.currentTime;
	if (project.audio) {
		bgm = audio.createBufferSource();
		bgm.buffer = project.audio;
		bgm.connect(audio.destination)
		bgm.start(audio.currentTime + 0.05, bgmStart);
		startedAt = audio.currentTime + 0.05;
	}
}

function stopAudio() {
	playing = false;
	if (!bgm) return;
	bgm.stop();
	bgm = null;
}

function getWaveform(start, end, length) {
	const top = new Int8Array(length);
	const bottom = new Int8Array(length);
	if (project.audio) {
		const data = project.audio.getChannelData(0);
		const rate = project.audio.sampleRate;
		for (let i = 0; i < length; i++) {
			let max = -128;
			let min = 127;
			let lastSample = null;

			if (config.useRMS) {
				max = 0;
			}

			if (data[Math.floor((lerp(start, end, i / length)) * rate)] !== undefined) {
				for (let j = 0; j < config.waveformFidelity; j++) {
					const sample = Math.floor((lerp(start, end, (i + (j / config.waveformFidelity)) / length)) * rate);
					if (!config.useRMS) {
						if (lastSample !== sample) {
							lastSample = sample;
							const d = Math.round((data[sample] ?? 0) * 127);
							max = Math.max(max, d);
							min = Math.min(min, d);
						}
					} else {
						const d = (data[sample] ?? 0);
						max += (d ** 2 * 255) / config.waveformFidelity;
					}
				}
				top[i] = max;
				bottom[i] = config.useRMS ? -max : min;
			}
		}
	}
	return [top, bottom];
}

// youll find a code block like this 2 more times
// i dont wanna think too much about how to handle
// cross canvas stuff so this is lowk copy and
// pasted with different varfiables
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
	e.preventDefault();
});

// root! its like the 
// blender cube except you cant 
// delete it and its actually userful
const root = new Instance(ClassType.Root);

parseExplorer();

$('sink').addEventListener('mouseup', e => {
	if (e.target === $('sink')) {
		hideContextMenu();
		hideTextInput();
	}
});
$('sink').addEventListener('contextmenu', e => {
	e.preventDefault();
});

$('textinput').addEventListener('keydown', e => {
	if (e.code === 'Enter') {
		hideTextInput();
		textInputFunc($('textinput').value);
	}
});

let cmoptions = null;
window.cm = function (i) {
	hideContextMenu();
	cmoptions[i].func();
}

const cmpadding = 12;
let lastmx = 0;
let lastmy = 0;
let lastUsedCM = false;

function getMenuPosition(width, height, noMove) {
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
	return [x, y];
}

let textInputFunc = null;
function showTextInput(func, n, noMove, text) {
	const ctxmenu = $('text');
	ctxmenu.classList.add('visible');
	textInputFunc = func;

	n = n.toUpperCase() ?? "OPTIONS";
	$('texttitle').innerText = n;
	$('textinput').value = text ?? "";
	$('textinput').focus();

	$('sink').classList.add('visible');

	const width = ctxmenu.offsetWidth;
	const height = ctxmenu.offsetHeight;
	const [x, y] = getMenuPosition(width, height, noMove);

	ctxmenu.style.left = `${Math.floor(x)}px`;
	ctxmenu.style.top = `${Math.floor(y)}px`;
}

function showContextMenu(opt, n, noMove) {
	lastUsedCM = !lastUsedCM;
	const ctxmenu = $(lastUsedCM ? 'cm1' : 'cm2');
	ctxmenu.classList.add('visible');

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
	const [x, y] = getMenuPosition(width, height, noMove);

	ctxmenu.style.left = `${Math.floor(x)}px`;
	ctxmenu.style.top = `${Math.floor(y)}px`;
}

$('closenotice').addEventListener('click', e => {
	$('dim').classList.remove('visible');
	$('notice').classList.remove('visible');
});

$('closeenter').addEventListener('click', e => {
	$('dim').classList.remove('visible');
	$('enter').classList.remove('visible');
});

$('viewdemo').addEventListener('click', async e => {
	$('dim').classList.remove('visible');
	$('enter').classList.remove('visible');

	importJSONProject(await (await fetch('demo.motionworks')).text());
});

$('cancelexport').addEventListener('click', e => {
	$('dim').classList.remove('visible');
	$('export').classList.remove('visible');
});

$('cancelease').addEventListener('click', e => {
	$('dim').classList.remove('visible');
	$('easingchooser').classList.remove('visible');
});

$('closeprojsettings').addEventListener('click', e => {
	$('dim').classList.remove('visible');
	$('projectsettings').classList.remove('visible');
});

function showNotice(text, button) {
	$('dim').classList.add('visible');
	$('notice').classList.add('visible');

	$('noticecontent').innerHTML = text;
	$('closenotice').innerText = button ?? 'ok';
}

function hideContextMenu() {
	$('sink').classList.remove('visible');
	const ctxmenu = $(lastUsedCM ? 'cm1' : 'cm2');
	ctxmenu.classList.remove('visible');
	currentRightClickedObject = null;
	rightClickedTrack = null;
}

function hideTextInput() {
	$('sink').classList.remove('visible');
	const ctxmenu = $('text');
	ctxmenu.classList.remove('visible');
	$('textinput').blur();
	currentRightClickedObject = null;
	rightClickedTrack = null;
}

function chooseElement(parent, hi) {
	const opts = [];
	currentRightClickedObject = parent;

	// hardcoded cause it works
	['Shape', 'Text', 'Frame', 'Anchor'].forEach(v => {
		opts.push({
			text: `Insert ${v}`,
			func: () => {
				currentObject = new Instance(ClassType[v], parent);
				lastWindow = 'explorer';
				parseExplorer();
				updateElementInspector();
			}
		});
	});
	showContextMenu(opts, `insert element`, !hi);
}

function chooseNode(parent, hi) {
	const opts = [];
	currentRightClickedObject = parent;

	['Repeat'].forEach(v => {
		opts.push({
			text: `Insert ${v}`,
			func: () => {
				currentObject = new ElementNode(NodeType[v], parent);
				lastWindow = 'explorer';
				parseExplorer();
				updateElementInspector();
			},
			hidden: parent.nodes[NodeType[v]]
		});
	});
	showContextMenu(opts, `insert node`, !hi);
}

function scrollToSelected() {
	for (let i = 0; i < explorer.length; i++) {
		if (explorer[i].target === currentObject) {
			explorerTargetScroll = i - 4;
			break;
		}
	}
}

function swap(t, a, b) {
	[t[a], t[b]] = [t[b], t[a]];
}

function getChildN(inst) {
	const parent = inst.parent;
	if (!parent) return 0; // must be root, and only 1 root is present at all times
	for (let i = 0; i < parent.children.length; i++) {
		const v = parent.children[i];
		if (v === inst) {
			return i;
		}
	}

	// its not supposed to get here AT ALL IN ANY CASE, but this error is here just in case
	// a beam of light hits my pc or smth like that one sm64 speedrun
	// orrrr my logic is just horrible.....
	throw new Error('unknown child number');
}

let lastWindow = null;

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
				cursor = "pointer"
				if (erc) {
					currentRightClickedObject = current.target;
					const childN = (current.target instanceof ElementNode) ? 0 : getChildN(current.target);
					showContextMenu([
						{
							text: `Insert element into "${current.target.name}"`,
							func: () => chooseElement(current.target),
							hidden: (current.target instanceof ElementNode)
						},
						{
							text: (current.target instanceof ElementNode) ? "Rename node" : "Rename element",
							func: () => {
								currentRightClickedObject = current.target;
								showTextInput(t => {
									current.target.name = t;
									updateElementInspector();
									parseExplorer();
								}, `Rename ${current.target.name} to...`, true, current.target.name);
							}
						},
						{
							text: (current.target instanceof ElementNode) ? "Delete node <p class='hover'>[Delete]</p>" : "Delete element <p class='hover'>[Delete]</p>",
							func: () => {
								current.target.delete();
								parseExplorer();
							},
							hidden: current.target.classType === ClassType.Root
						},
						{
							text: `Add node to "${current.target.name}"`,
							func: () => chooseNode(current.target),
							hidden: (current.target instanceof ElementNode)
						},
						{
							text: "priority",
							title: true,
							hidden: (current.target instanceof ElementNode) || !current.target.parent || current.target.parent.children.length === 1
						},
						{
							text: "Move up",
							func: () => {
								swap(current.target.parent.children, childN, childN - 1);
								parseExplorer();
							},
							hidden: (current.target instanceof ElementNode) || childN === 0
						},
						{
							text: "Move to top",
							func: () => {
								for (let i = childN; i > 0; i--) {
									swap(current.target.parent.children, i, i - 1);
								}
								parseExplorer();
							},
							hidden: (current.target instanceof ElementNode) || childN === 0
						},
						{
							text: "Move down",
							func: () => {
								swap(current.target.parent.children, childN, childN + 1);
								parseExplorer();
							},
							hidden: (current.target instanceof ElementNode) || !current.target.parent || current.target.parent.children.length - 1 === childN
						},
						{
							text: "Move to bottom",
							func: () => {
								for (let i = childN; i < current.target.parent.children.length - 1; i++) {
									swap(current.target.parent.children, i, i + 1);
								}
								parseExplorer();
							},
							hidden: (current.target instanceof ElementNode) || !current.target.parent || current.target.parent.children.length - 1 === childN
						},
						{
							text: "explorer",
							title: true,
						},
						{
							text: "Scroll to selected element",
							func: scrollToSelected,
							hidden: !currentObject
						},
						{
							text: "Scroll to top",
							func: () => explorerTargetScroll = -5,
						},
						{
							text: "Deselect",
							func: () => currentObject = null,
							hidden: !currentObject
						},
					], `editing ${current.target.name}`);
					erc = false;
				}
			}
			if (hover && ec) {
				lastWindow = 'explorer';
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
						updateElementInspector();
						lastWindow = 'explorer';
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
			ectx.fillStyle = (current.target instanceof ElementNode) ? "#ffa" : "#fff";
			ectx.drawImage(icons[current.icon + String((explorerRandom[s] + Math.floor(now / 500)) % 3 + 1)], 6 + offset * 18, y, 24, 24);
			ectx.fillText(current.target.name, 6 + offset * 18 + 28, y + 12);
		}
	}
	if (erc) {
		showContextMenu([
			{
				text: "Scroll to selected element",
				func: () => scrollToSelected,
				hidden: !currentObject
			},
			{
				text: "Scroll to top",
				func: () => explorerTargetScroll = -5,
			},
			{
				text: "Deselect",
				func: () => currentObject = null,
				hidden: !currentObject
			},
		], "explorer");
		erc = false;
	}
	ectx.fillStyle = "#444";
	ectx.fillRect(width - 2, 0, 2, height);
	erc = false;
	ec = false;
}

let kmx = 0;
let kmy = 0;
let km = false;
let kmu = false;
let kc = false;
let krc = false;
let rightClickedTrack = null;

let kdragmsx = 0;
let kdragmsy = 0;
let kdragunsure = false;
let kdragging = null;
let kdragtarget = null;
let kdragoffset = null;

kCanvas.addEventListener('mouseenter', e => km = true);
kCanvas.addEventListener('mouseleave', e => km = false);
kCanvas.addEventListener('mousemove', e => {
	const rect = kCanvas.getBoundingClientRect();

	kmx = e.clientX - rect.left;
	kmy = e.clientY - rect.top;
});
kCanvas.addEventListener('mousedown', e => {
	if (e.button === 0) {
		kc = true;
	}
});
kCanvas.addEventListener('mouseup', e => {
	if (e.button === 0) {
		kmu = true;
	}
});
kCanvas.addEventListener('contextmenu', e => {
	krc = true;
	e.preventDefault();
});

kCanvas.addEventListener('wheel', e => {
	const width = kCanvas.clientWidth;
	const keyframeTitleWidth = width * 0.2;
	const waveformWidth = width - keyframeTitleWidth;
	if (e.ctrlKey) {
		const target = (kmx - keyframeTitleWidth) / waveformWidth;
		tkx += target * tks;
		tks *= 2 ** (e.deltaY * (e.altKey ? 0.01 : 0.0015));
		tkx -= target * tks;
	} else {
		if (e.shiftKey) {
			kfTargetScroll += e.deltaY * (e.altKey ? 0.01 : 0.002) * 400;
		} else {
			tkx += e.deltaY * (e.altKey ? 0.01 : 0.002) * ks * 0.4;
		}
	}
	e.preventDefault();
});

let tkx = 0;
let tks = 3;
let kx = 0;
let ks = 3;

let selectedTime = 0;

function changeTimelineSnap(button) {
	const opts = [];

	[1, 2, 3, 4, 5, 6, 7, 8, 16, 24, 32, 64].forEach(v => {
		opts.push({
			text: `${config.timelineSnapping === v ? "&gt; " : ""}Snap to ${v}/4`,
			func: () => {
				config.timelineSnapping = v;
			}
		});
	});

	showContextMenu(opts, `change snapping`, !button);
}

function changeWaveformFidelity(button) {
	const opts = [];

	[25, 50, 100, 200, 400, 800].forEach(v => {
		opts.push({
			text: `${config.waveformFidelity === v ? "&gt; " : ""} ${v} samples/px`,
			func: () => {
				config.waveformFidelity = v;
			}
		});
	});

	showContextMenu(opts, `change waveform fidelity`, !button);
}

function changeWaveformResolution(button) {
	const opts = [];

	[0.5, 1, 2, 4].forEach(v => {
		opts.push({
			text: `${config.waveformResolution === v ? "&gt; " : ""} ${1 / v}x resolution`,
			func: () => {
				config.waveformResolution = v;
			}
		});
	});

	showContextMenu(opts, `change waveform resolution`, !button);
}

function updateKeyframeInspector() {
	$('kflength').value = usingBeats ? (currentKeyframe.length / (60 / project.bpm)) : (currentKeyframe.length);
	$('kfstart').value = currentKeyframe.start;
	$('kfend').value = currentKeyframe.end;
	$('kfusestart').checked = currentKeyframe.useStart;
	$('kfstart').disabled = !currentKeyframe.useStart;
}

function updateElementInspector() {
	$('eltext').value = currentObject.text;
	$('elfont').value = currentObject.font;
	$('elname').value = currentObject.name;
}

let kfTargetScroll = 0;
let kfScroll = 0;

function drawKeyframes(delta) {
	const [width, height] = resize(kCanvas);
	const t = 1 - (0.775 ** (delta / 1000 * 60));

	kfScroll = lerp(kfScroll, kfTargetScroll, t);
	if (kfTargetScroll < 0) {
		kfTargetScroll = lerp(kfTargetScroll, 0, t);
	}

	kx = lerp(kx, tkx, t);
	ks = lerp(ks, tks, t);

	if (tkx < -0.5) {
		tkx = lerp(tkx, 0, t);
	}

	kctx.fillStyle = "#222";
	kctx.fillRect(0, 0, width, height);
	const keyframeTitleWidth = width * 0.1;
	const waveformWidth = width - keyframeTitleWidth;
	const waveformWidthMult = config.waveformResolution;
	const [top, bottom] = getWaveform(kx, kx + ks, waveformWidth / waveformWidthMult);
	kctx.beginPath();
	kctx.lineJoin = "bevel";
	const h1 = height / 255;
	const h2 = height / 2;
	for (let i = 0; i < (waveformWidth / waveformWidthMult); i++) {
		for (let j = 0; j < waveformWidthMult; j++) {
			const pos = (i * waveformWidthMult + j) + 0.5 + keyframeTitleWidth;
			// honestly the logic here is jank but im too lazy to simplify it 
			// (i was messing around with the numbers to get it to look right)
			kctx.moveTo(pos, Math.floor((Math.max(top[i], bottom[i - 1]) + 1) * h1 + h2));
			kctx.lineTo(pos, Math.floor((Math.min(bottom[i], top[i - 1]) - 1) * h1 + h2));
		}
	}
	kctx.strokeStyle = "#444";
	kctx.lineWidth = 1;
	kctx.stroke();
	const ms = (60 / project.bpm);
	const bms = (ms / config.timelineSnapping);
	if (config.showTimelineBeats) {
		kctx.beginPath();
		kctx.font = '16px "DM Sans"';
		kctx.textBaseline = "top";
		kctx.textAlign = "left";
		kctx.fillStyle = "#bbb8";
		kctx.globalAlpha = ease(0, (ms / ks - 0.015) / 0.005) * 1;
		for (let i = Math.max(Math.floor((kx - project.bpmOffset) / ms), 0); i < Math.ceil((kx - project.bpmOffset + ks) / ms); i++) {
			const pos = (i * ms - kx + project.bpmOffset) / ks * waveformWidth + keyframeTitleWidth;
			kctx.moveTo(pos, 0);
			kctx.lineTo(pos, height);
			if ((ms / ks) > 0.01) {
				kctx.fillText(i + 1, pos + 4, 4);
			}
		}
		kctx.globalAlpha = 1;
		kctx.strokeStyle = "#bbb8";
		kctx.lineWidth = 2;
		kctx.stroke();
		if (bms / ks > 0.0025) {
			kctx.beginPath();
			for (let i = Math.max(Math.floor((kx - project.bpmOffset) / bms), 0); i < Math.ceil(((kx - project.bpmOffset) + ks) / bms); i++) {
				const pos = (i * bms - kx + project.bpmOffset) / ks * waveformWidth + keyframeTitleWidth;
				kctx.moveTo(pos, 0);
				kctx.lineTo(pos, height);
			}
			kctx.strokeStyle = "#bbb2";
			kctx.lineWidth = 2;
			kctx.globalAlpha = ease(0, (bms / ks - 0.0035) / 0.001) * 0.5;
			kctx.stroke();
			kctx.globalAlpha = 1;
		}
	}
	const playhead = (timePosition - kx) / ks * waveformWidth + keyframeTitleWidth;
	kctx.strokeStyle = "#8f8";
	kctx.lineWidth = 4;
	kctx.beginPath();
	kctx.moveTo(playhead, 0);
	kctx.lineTo(playhead, height);
	kctx.stroke();
	kctx.fillStyle = "#8f82";
	kctx.fillRect(0, 0, playhead, height);
	kctx.fillStyle = "#222";
	const metrowidth = 4;
	const scaleMult = height * 0.1;
	const metroStart = width - metrowidth * scaleMult * 0.8;
	kctx.fillRect(metroStart - scaleMult * 0.2, 0, metrowidth * scaleMult * 0.8 + scaleMult * 0.2, scaleMult);
	kctx.fillStyle = "#fff8";
	kctx.strokeStyle = "#fff8";
	kctx.lineWidth = 1;
	const beat = (timePosition - project.bpmOffset) * project.bpm / 60;
	for (let i = 0; i < metrowidth; i++) {
		const offset = scaleMult * (i * 0.8);
		kctx.globalAlpha = (Math.floor(beat) % 4 === i && beat > 0) ? (1 - ease(10, beat % 1)) : 0;
		kctx.fillRect(metroStart + offset, scaleMult * 0.2, scaleMult * 0.6, scaleMult * 0.6);
		kctx.globalAlpha = 1;
		kctx.strokeRect(metroStart + offset, scaleMult * 0.2, scaleMult * 0.6, scaleMult * 0.6);
	}
	const tracks = currentObject ? ((currentObject instanceof ElementNode) ? NodePropertyTypes[currentObject.nodeType] : PropertyTypes[currentObject.classType]) : null;
	window.tracks = tracks;
	const mouseAt = (kx + ((mx - keyframeTitleWidth) / waveformWidth) * ks);
	let hoveredTrack = tracks && km && Math.floor((kmy - 20 + kfScroll) / 32 + 1);
	if (hoveredTrack && hoveredTrack > tracks.length) {
		hoveredTrack = false;
	}
	if (kdragtarget) {
		if (kdragunsure && Math.hypot(kmx - kdragmsx, kmy - kdragmsy) > window.innerWidth / 2000) kdragunsure = false;
		if (!kdragunsure) {
			if (currentKeyframe === kdragtarget) updateKeyframeInspector();
			if (kdragging === 'time') {
				kdragtarget.time = Math.round((mouseAt - kdragoffset - project.bpmOffset) / bms) * bms + project.bpmOffset;
			} else if (kdragging === 'length') {
				kdragtarget.length = Math.max(Math.round((mouseAt - project.bpmOffset) / bms) * bms + project.bpmOffset - kdragtarget.time, 0);
			}
		}
		if (kmu || !km) {
			kdragging = null;
			kdragtarget = null;
		}
	}
	let hoveringOverKeyframe = false;
	let addKeyframeAt = null;
	const THEGOLDENSIGMA = Math.sqrt(2);
	if (tracks) {
		if (kfTargetScroll > (tracks.length - 2) * 32) {
			kfTargetScroll = lerp(kfTargetScroll, (tracks.length - 2) * 32, t);
		}
		// a lot of hot GARBAGEEE below.......
		tracks.forEach((p, i) => {
			kctx.beginPath();
			const otherfill = new Path2D();
			const highlighted = new Path2D();
			const outline = new Path2D();

			if ((rightClickedTrack ?? hoveredTrack) - 1 === i) {
				kctx.fillStyle = "#fff1";
				kctx.fillRect(0, i * 32 + 20 - kfScroll, width, 32);

				addKeyframeAt = Math.round((mouseAt - project.bpmOffset) / bms) + 1;
			}
			kctx.save();
			kctx.translate(keyframeTitleWidth, (i + 0.5) * 32 + 20 - kfScroll);
			kctx.rotate(Math.PI / 4);
			currentObject.keyframes[p].forEach(k => {
				const added2 = (1 - ease(10, (timePosition - k.time) / k.length)) * 8 + 8 - ease(10, (timePosition - k.time - k.length) / 0.5) * 8;
				// 100% TAKE ADVANTAGE of the fact this is all immediate mode ui by resizing stuff dynamically 
				// (no significant extra costs EXCEPT calculation)
				const added = (timePosition > k.time ? added2 : 0) + (currentKeyframe === k ? 4 : 0);
				const size = 18 + added;
				const sizeDiag = size / THEGOLDENSIGMA;

				const pos = (k.time - kx) / ks * waveformWidth / THEGOLDENSIGMA;
				const end = (k.time + k.length - kx) / ks * waveformWidth / THEGOLDENSIGMA;
				(currentKeyframe === k ? highlighted : outline).rect(pos - sizeDiag / 2, -(pos + sizeDiag / 2), sizeDiag, sizeDiag);
				(currentKeyframe === k ? highlighted : outline).rect(end - sizeDiag / 2, -(end + sizeDiag / 2), sizeDiag, sizeDiag);
				kctx.rect(pos - sizeDiag / 2, -(pos + sizeDiag / 2), sizeDiag, sizeDiag);
				kctx.rect(end - sizeDiag / 2, -(end + sizeDiag / 2), sizeDiag, sizeDiag);
			});
			kctx.restore();
			const highlightedbody = new Path2D();
			currentObject.keyframes[p].forEach(k => {
				const added2 = (1 - ease(10, (timePosition - k.time) / k.length)) * 8 + 8 - ease(10, (timePosition - k.time - k.length) / 0.5) * 8;
				const added = (timePosition > k.time ? added2 : 0) + (currentKeyframe === k ? 4 : 0);
				const size = 18 + added;

				const pos = (k.time - kx) / ks * waveformWidth;
				const end = (k.time + k.length - kx) / ks * waveformWidth;
				(currentKeyframe === k ? highlightedbody : otherfill).rect(end + keyframeTitleWidth, -size / 2 + (i + 0.5) * 32 + 20 - kfScroll, (pos - end), size);
				if (
					(kmx - keyframeTitleWidth) > pos - size / 2 &&
					(kmx - keyframeTitleWidth) < end + size / 2 &&
					kmy > (i) * 32 + 20 - kfScroll &&
					kmy < (i + 1) * 32 + 20 - kfScroll
				) {
					hoveringOverKeyframe = true;
					if (kc) {
						kdragunsure = true;
						kdragtarget = k;
						kdragmsx = kmx;
						kdragmsy = kmy;
						if ((kmx - keyframeTitleWidth) > end - size / 2) {
							kdragging = 'length';
							kdragoffset = 0;
						} else {
							kdragging = 'time';
							kdragoffset = mouseAt - k.time;
						}
						kc = false;
						currentKeyframe = k;
						updateKeyframeInspector();
						lastWindow = 'keyframes';
					}
				}
			});
			kctx.lineWidth = 4;

			// ima be honest i lowkey just moved lines around until it looked how i wanted
			kctx.strokeStyle = "#fff";
			kctx.stroke(highlightedbody);
			kctx.strokeStyle = "#0008";
			kctx.fillStyle = "#08b";
			kctx.stroke(otherfill);
			kctx.fill(otherfill);
			kctx.fill(highlightedbody);
			kctx.save();
			kctx.translate(keyframeTitleWidth, (i + 0.5) * 32 + 20 - kfScroll);
			kctx.rotate(Math.PI / 4);
			kctx.strokeStyle = "#0008";
			kctx.stroke(outline);
			kctx.strokeStyle = "#fff";
			kctx.stroke(highlighted);
			kctx.restore();
			kctx.fillStyle = "#0bf";
			kctx.fill();
		});

		if (currentKeyframe && hoveredTrack && !hoveringOverKeyframe && !kdragtarget) {
			let mouseTime = (addKeyframeAt - 1) * bms + project.bpmOffset;

			const otherfill = new Path2D();

			kctx.beginPath();
			kctx.save();
			kctx.translate(keyframeTitleWidth, (hoveredTrack - 1 + 0.5) * 32 + 20 - kfScroll);
			kctx.rotate(Math.PI / 4);
			const size = 18;
			const sizeDiag = size / THEGOLDENSIGMA;

			const pos = (mouseTime - kx) / ks * waveformWidth;
			const end = (mouseTime + currentKeyframe.length - kx) / ks * waveformWidth;
			kctx.rect(pos / THEGOLDENSIGMA - sizeDiag / 2, -(pos / THEGOLDENSIGMA + sizeDiag / 2), sizeDiag, sizeDiag);
			kctx.rect(end / THEGOLDENSIGMA - sizeDiag / 2, -(end / THEGOLDENSIGMA + sizeDiag / 2), sizeDiag, sizeDiag);
			kctx.restore();
			otherfill.rect(end + keyframeTitleWidth, -size / 2 + (hoveredTrack - 1 + 0.5) * 32 + 20 - kfScroll, (pos - end), size);
			kctx.lineWidth = 4;
			kctx.globalAlpha = 0.5;
			kctx.strokeStyle = "#0008";
			kctx.fillStyle = "#08b";
			kctx.stroke(otherfill);
			kctx.fill(otherfill);
			kctx.stroke();
			kctx.fillStyle = "#0bf";
			kctx.fill();
			kctx.globalAlpha = 1;

			if (kc) {
				kc = false;
				const n = new ElementKeyframe(mouseTime, currentKeyframe.length, currentKeyframe.start, currentKeyframe.end, currentKeyframe.easing, currentObject, tracks[hoveredTrack - 1]);
				n.useStart = currentKeyframe.useStart;
				kdragunsure = true;
				kdragtarget = n;
				kdragmsx = kmx;
				kdragmsy = kmy;
				kdragging = 'length';
				kdragoffset = 0;
				lastWindow = 'keyframes';
				currentKeyframe = n;
				updateKeyframeInspector();
			}
		}
	}
	if (hoveringOverKeyframe) cursor = 'pointer';
	kctx.fillStyle = "#222";
	kctx.fillRect(0, 0, keyframeTitleWidth, height);
	kctx.font = '16px "DM Sans"';
	kctx.textBaseline = "middle";
	kctx.textAlign = "left";
	if (tracks) {
		tracks.forEach((p, i) => {
			if ((rightClickedTrack ?? hoveredTrack) - 1 === i) {
				kctx.fillStyle = "#fff1";
				kctx.fillRect(0, i * 32 + 20 - kfScroll, keyframeTitleWidth, 32);
			}
			kctx.fillStyle = ((rightClickedTrack ?? hoveredTrack) && i !== (rightClickedTrack ?? hoveredTrack) - 1) ? "#fff8" : "#fff";
			kctx.fillText(MapKeyframeType[p], 4, (i + 0.5) * 32 + 20 - kfScroll, keyframeTitleWidth);
		});
	}

	kctx.fillStyle = "#444";
	kctx.fillRect(0, 0, width, 2);
	kctx.fillRect(keyframeTitleWidth - 2, 0, 2, height);
	if (kc) {
		const mult = bms;
		bgmStart = Math.max(Math.round((kx + ((mx - keyframeTitleWidth) / waveformWidth) * ks - project.bpmOffset) / mult) * mult + project.bpmOffset, 0);
		if (playing) {
			stopAudio();
			playAudio();
		}
		kc = false;
	}
	const showKeyframeTab = (hoveredTrack && addKeyframeAt) || currentKeyframe;
	if (krc) {
		krc = false;
		if (hoveredTrack) {
			rightClickedTrack = hoveredTrack;
		}
		selectedTime = Math.max(tkx + ((mx - keyframeTitleWidth) / waveformWidth) * tks, 0);
		const beat = Math.floor((addKeyframeAt - 1) / config.timelineSnapping);
		const frac = config.timelineSnapping > 1 ? ` ${(addKeyframeAt - 1) - beat * config.timelineSnapping}/${config.timelineSnapping}` : '';
		showContextMenu([
			{
				text: `Add keyframe <p class='hover'>(at ${beat + 1}${frac})</p>`,
				func: () => {
					const d = keyframeDefaults[tracks[hoveredTrack - 1]] ?? 0;
					const k = new ElementKeyframe((addKeyframeAt - 1) * bms + project.bpmOffset, bms, d, d, 0, currentObject, tracks[hoveredTrack - 1]);
					currentKeyframe = k;
					updateKeyframeInspector();
					lastWindow = 'keyframes';
				},
				hidden: !showKeyframeTab || !(hoveredTrack && addKeyframeAt)
			},
			{
				text: `Deselect keyframes`,
				func: () => {
					currentKeyframe = null;
				},
				hidden: !showKeyframeTab || !currentKeyframe
			},
			{
				text: `Delete keyframes <p class='hover'>[Delete]</p>`,
				func: () => currentKeyframe.delete(),
				hidden: !showKeyframeTab || !currentKeyframe
			},
			{
				text: 'timeline',
				title: true,
				hidden: !showKeyframeTab
			},
			{
				text: 'Reset viewport',
				func: () => {
					tks = 3;
					tkx = 0;
				}
			},
			{
				text: 'Change snapping',
				func: changeTimelineSnap
			},
			{
				text: 'performance',
				title: true,
			},
			{
				text: `${config.showTimelineBeats ? 'Hide' : 'Show'} beat lines`,
				func: () => config.showTimelineBeats = !config.showTimelineBeats,
			},
			{
				text: `${config.useRMS ? '> ' : ''}Use RMS waveform`,
				func: () => config.useRMS = !config.useRMS
			},
			{
				text: 'performance',
				title: true,
			},
			{
				text: 'Change waveform fidelity',
				func: changeWaveformFidelity
			},
			{
				text: 'Change waveform resolution',
				func: changeWaveformResolution
			},
			{
				text: 'audio options',
				title: true,
			},
			{
				text: "Set BPM...",
				func: () => {
					const approx = Math.round(project.bpm * 10) != project.bpm * 10;
					const d = Math.round(project.bpm) != project.bpm;
					showTextInput(t => {
						const n = Number(t);
						if (n && n === n) {
							project.bpm = n;
						} else { // nan/other
							showNotice("that's not a valid number!", 'sorry...');
						}
					}, `set bpm to... (current: ${approx ? "~" : ""}${(approx || d) ? project.bpm.toFixed(1) : Math.round(project.bpm)})`, true);
				}
			},
			{
				text: "Set beat offset...",
				func: () => {
					showContextMenu([
						{
							text: `Here <p class="hover">(${Math.round(selectedTime * 1000)} ms)</p>`,
							func: () => {
								project.bpmOffset = selectedTime;
							}
						},
						{
							text: `Back 1 beat <p class="hover">(${Math.round((selectedTime - 60 / project.bpm) * 1000)} ms)</p>`,
							func: () => {
								project.bpmOffset = selectedTime - 60 / project.bpm;
							}
						},
						{
							text: `Back n beats...`,
							func: () => {
								showTextInput(t => {
									const n = Number(t);
									if (n && n === n) {
										project.bpmOffset = selectedTime - (60 / project.bpm) * Number(t);
									} else { // nan/other
										showNotice("that's not a valid number!", 'sorry...');
									}
								}, "Back how many beats?", true)
							}
						}
					], "set beat offset...", true);
				}
			}
		], showKeyframeTab ? 'keyframes' : 'timeline');
	}
	kmu = false;
}

function drawViewport() {
	const [width, height] = resize(main);
	ctx.fillStyle = "#111";
	ctx.fillRect(0, 0, width, height);

	const scale = Math.min(width / project.resolution.w, height / project.resolution.h);
	ctx.translate(width / 2, height / 2);
	ctx.scale(scale, scale);
	ctx.fillStyle = bg;
	ctx.fillRect(-project.resolution.w / 2, -project.resolution.h / 2, project.resolution.w, project.resolution.h);

	highlightedPosition = null;
	root.draw();

	if (highlightedPosition) {
		ctx.save();
		ctx.setTransform(highlightedPosition);
		ctx.fillStyle = "#0bf";
		ctx.globalAlpha = 0.75 + Math.sin(performance.now() / 300) * 0.2;

		ctx.beginPath();
		ctx.rect(-4, -32, 8, 64);
		ctx.rect(-32, -4, 64, 8);
		ctx.fill();
		ctx.restore();
	}

	ctx.resetTransform();
	ctx.fillStyle = "#444";
	ctx.fillRect(width - 2, 0, 2, height);
}

const mimeTypes = {
	'video/3gpp': '3gp',
	'video/3gpp2': '3g2',
	'video/h261': 'h261',
	'video/h263': 'h263',
	'video/h264': 'h264',
	'video/iso.segment': 'm4s',
	'video/jpeg': 'jpgv',
	'video/mp4': 'mp4',
	'video/mpeg': 'mpeg',
	'video/ogg': 'ogv',
	'video/quicktime': 'mov',
	'video/webm': 'webm',
}

// omg video exports!!! the hardest part of this project.....
// ok post-ashley here i did NOT expect mediabunny to be THIS EASY
// i took some of the code from https://github.com/Vanilagy/mediabunny/blob/main/examples/procedural-generation/procedural-generation.ts
async function generateVideo(length, start) {
	const render = new OffscreenCanvas(project.resolution.w, project.resolution.h);
	const renderctx = render.getContext('2d');

	const output = new Output({
		target: new BufferTarget(),
		format: new Mp4OutputFormat(),
	});

	const videoCodec = await getFirstEncodableVideoCodec(output.format.getSupportedVideoCodecs(), {
		width: render.width,
		height: render.height,
	});
	if (!videoCodec) {
		showNotice("looks like your browser doesn't support video encoding...", 'awwwww');
	}
	const source = new CanvasSource(render, {
		codec: videoCodec,
		quality: new Quality('medium'),
	});

	output.addVideoTrack(source, { frameRate: project.fps }); // for now its forced 60 fps

	const upd = setInterval(() => {
		$('renderstatus').innerText = `rendering frame ${f} / ${Math.floor(length * project.fps)}`
	}, 100);

	await output.start();

	let f = 0;
	for (f; f < Math.floor(length * project.fps); f++) {
		const t = f / project.fps + start;

		renderctx.resetTransform();
		renderctx.fillStyle = bg;
		renderctx.fillRect(0, 0, project.resolution.w, project.resolution.h);
		renderctx.translate(project.resolution.w / 2, project.resolution.h / 2);
		timePosition = t;
		root.draw(renderctx);
		console.log(f);
		await source.add(t - start, 1 / project.fps);
	}

	source.close();
	await output.finalize();

	clearInterval(upd);
	$('dim').classList.remove('visible');
	$('export').classList.remove('visible');

	const videoBlob = new Blob([output.target.buffer], { type: output.format.mimeType });
	const url = URL.createObjectURL(videoBlob);
	const link = document.createElement('a');
	link.href = url;
	link.download = `${project.name}.${mimeTypes[output.format.mimeType]}`;

	document.body.appendChild(link);
	link.click();

	document.body.removeChild(link);
	URL.revokeObjectURL(url);
}

let exportStart = 0;
let exportEnd = 0;

let startDebounce = null;
let endDebounce = null;

$('project').addEventListener('click', e => {
	$('dim').classList.add('visible');
	$('projectsettings').classList.add('visible');

	$('projwidth').value = project.resolution.w;
	$('projheight').value = project.resolution.h;
});

$('help').addEventListener('click', e => {
	showNotice(help.join('<br>'), 'sweet!');
});

$('file').addEventListener('click', e => {
	const bounds = $('file').getBoundingClientRect();
	lastmx = bounds.left;
	lastmy = bounds.bottom;
	showContextMenu([
		{
			text: 'Save project',
			func: () => {
				const url = URL.createObjectURL(new Blob([projectToJSON()], { type: 'application/json' }));
				const link = document.createElement('a');
				link.href = url;
				link.download = `${project.name}.motionworks`;

				document.body.appendChild(link);
				link.click();

				document.body.removeChild(link);
				URL.revokeObjectURL(url);
			}
		},
		{
			text: 'Render to video...',
			func: () => {
				$('dim').classList.add('visible');
				$('export').classList.add('visible');

				renderPreview('imgstart', $('exportstart'));
				renderPreview('imgend', $('exportend'));
			}
		},
	], 'file', true);
});

async function renderPreview(id, t) {
	const render = new OffscreenCanvas(project.resolution.w, project.resolution.h);
	const renderctx = render.getContext('2d');
	renderctx.resetTransform();
	renderctx.fillStyle = bg;
	renderctx.fillRect(0, 0, project.resolution.w, project.resolution.h);
	renderctx.translate(project.resolution.w / 2, project.resolution.h / 2);
	timePosition = t;
	root.draw(renderctx);
	const url = URL.createObjectURL(await render.convertToBlob({ type: 'image/png' }));
	$(id).src = url;
	$(id).style.aspectRatio = `${project.resolution.w} / ${project.resolution.h}`;

	$(id).onload = () => {
		URL.revokeObjectURL(url);
	};
}

$('confirmexport').addEventListener('click', e => {
	generateVideo(exportEnd - exportStart, exportStart);
});

let imx = 0;
let imy = 0;
let im = 0;
let imh = false;

iCanvas.addEventListener('mouseenter', e => imh = true);
iCanvas.addEventListener('mouseleave', e => imh = false);

iCanvas.addEventListener('mousemove', e => {
	const rect = iCanvas.getBoundingClientRect();

	imx = e.clientX - rect.left;
	imy = e.clientY - rect.top;
});
iCanvas.addEventListener('mousedown', e => {
	if (e.button === 0) {
		im = true;
	}
});

function sanitizeNumber(a, negative) {
	if (negative) return a.replace(/(?!^)-/g).replace(/[^0-9.-]/g, '').replace(/(\..*)\./g, '$1');
	else return a.replace(/[^0-9.]/g, '').replace(/(\..*)\./g, '$1');
}

let usingBeats = $('usebeats').checked;

$('usebeats').addEventListener('change', e => {
	usingBeats = $('usebeats').checked;
	if (currentKeyframe) $('kflength').value = usingBeats ? (currentKeyframe.length / (60 / project.bpm)) : (currentKeyframe.length);
});

$('kfusestart').addEventListener('change', e => {
	if (currentKeyframe) {
		currentKeyframe.useStart = $('kfusestart').checked;
		$('kfstart').disabled = !currentKeyframe.useStart;
	}
});

$('kflength').addEventListener('input', e => {
	$('kflength').value = sanitizeNumber($('kflength').value);
	let n = Number($('kflength').value);
	if (n !== n) n = 0;
	if (currentKeyframe) {
		currentKeyframe.length = n;
	}
});

$('kfstart').addEventListener('input', e => {
	$('kfstart').value = sanitizeNumber($('kfstart').value, true);
	let n = Number($('kfstart').value);
	if (n !== n) n = 0;
	if (currentKeyframe) {
		currentKeyframe.start = n;
	}
});

$('kfend').addEventListener('input', e => {
	$('kfend').value = sanitizeNumber($('kfend').value, true);
	let n = Number($('kfend').value);
	if (n !== n) n = 0;
	if (currentKeyframe) {
		currentKeyframe.end = n;
	}
});

$('exportstart').addEventListener('input', e => {
	$('exportstart').value = sanitizeNumber($('exportstart').value, true);
	let n = Number($('exportstart').value);
	if (n !== n) n = 0;
	exportStart = n;
	if (startDebounce) clearTimeout(startDebounce);
	startDebounce = setTimeout(() => {
		renderPreview('imgstart', exportStart);
	}, 100);
});

$('exportend').addEventListener('input', e => {
	$('exportend').value = sanitizeNumber($('exportend').value, true);
	let n = Number($('exportend').value);
	if (n !== n) n = 0;
	exportEnd = n;
	if (endDebounce) clearTimeout(endDebounce);
	endDebounce = setTimeout(() => {
		renderPreview('imgend', exportEnd);
	}, 100);
});

$('projwidth').addEventListener('input', e => {
	$('projwidth').value = sanitizeNumber($('projwidth').value);
	let n = Number($('projwidth').value);
	if (n !== n) n = 1920;
	project.resolution.w = n;
});

$('projheight').addEventListener('input', e => {
	$('projheight').value = sanitizeNumber($('projheight').value);
	let n = Number($('projheight').value);
	if (n !== n) n = 1080;
	project.resolution.h = n;
});

$('eltext').addEventListener('input', e => {
	if (currentObject.text !== undefined) currentObject.text = $('eltext').value;
});

$('elfont').addEventListener('input', e => {
	if (currentObject.font !== undefined) currentObject.font = $('elfont').value;
});

$('elbold').addEventListener('change', e => {
	if (currentObject.bold !== undefined) currentObject.bold = $('elbold').checked;
});

$('elname').addEventListener('input', e => {
	if (currentObject) currentObject.name = $('elname').value;
});

['kflength', 'kfstart', 'kfend'].forEach(n => {
	$(n).addEventListener('keydown', e => {
		if (e.code === 'Enter') {
			$(n).blur();
		}
	});
});

{
	function upd(v) {
		const ca = $(`easing${v}`);
		const c = ca.getContext('2d');
		const [width, height] = resize(ca, window.devicePixelRatio * 2);
		c.strokeStyle = "#fb0";
		c.lineWidth = 3;
		c.beginPath();
		c.moveTo(0, height * 0.7);
		for (let x = 0; x < width; x++) {
			const y = ease(EasingType[v], x / width);
			c.lineTo(x, lerp(height * 0.2, height * 0.7, (1 - y)));
		}
		c.stroke();
		c.globalAlpha = 1;
		c.fillStyle = "#fff";
		c.strokeStyle = "#fff";
		c.font = `${Math.floor(height * 0.125)}px "DM Sans"`;
		c.textBaseline = "middle";
		c.textAlign = "center";
		c.fillText(v, width * 0.5, height * 0.95);
		$(`easingdiv${v}`).addEventListener('click', e => {
			if (currentKeyframe) currentKeyframe.easing = EasingType[v];
			$('dim').classList.remove('visible');
			$('easingchooser').classList.remove('visible');
		});
	}
	let e = "";
	MapEasingType.forEach(v => {
		e += `<div id='easingdiv${v}'><canvas id='easing${v}'></canvas></div>`;
	});
	$('eases').innerHTML = e;
	MapEasingType.forEach(v => {
		upd(v);
	});
}

setInterval(() => {
	project.time++;
}, 1000);

function updateInspector() {
	const [width, height] = resize(iCanvas);
	ictx.fillStyle = "#222";
	ictx.fillRect(0, 0, width, height);

	if (lastWindow === 'keyframes' && currentKeyframe) $('keyframeinspector').classList.add('visible');
	else $('keyframeinspector').classList.remove('visible');

	if (lastWindow === 'explorer' && currentObject) {
		$('elementinspector').classList.add('visible');

		if (currentObject.classType === ClassType.Shape) $('elshape').classList.remove('hidden');
		else $('elshape').classList.add('hidden');

		if (currentObject.classType === ClassType.Text) {
			$('eltext').classList.remove('hidden');
			$('elfont').classList.remove('hidden');
			$('elbold').classList.remove('hidden');
		}
		else {
			$('eltext').classList.add('hidden');
			$('elfont').classList.add('hidden');
			$('elbold').classList.add('hidden');
		}
	} else $('elementinspector').classList.remove('visible');

	if (currentKeyframe && lastWindow === 'keyframes') {
		ictx.strokeStyle = "#fb0"; // idk why but my mind INSISTS this be orange instead of blue even though it doesnt mathc
		ictx.lineWidth = 3;
		const t = (timePosition - currentKeyframe.time) / currentKeyframe.length;
		const v = ease(currentKeyframe.easing, t);
		ictx.beginPath();
		ictx.moveTo(0, height * 0.7);
		for (let x = 0; x < width; x++) {
			const y = ease(currentKeyframe.easing, x / width);
			ictx.lineTo(x, lerp(height * 0.2, height * 0.7, (1 - y)));
		}
		ictx.stroke();
		ictx.beginPath();
		ictx.moveTo(width * t, 0);
		ictx.lineTo(width * t, height);
		ictx.moveTo(0, lerp(height * 0.2, height * 0.7, (1 - v)));
		ictx.lineTo(width, lerp(height * 0.2, height * 0.7, (1 - v)));
		ictx.strokeStyle = "#fff8";
		ictx.globalAlpha = ease(7, (timePosition - currentKeyframe.time + 0.25) / 0.25) - ease(7, (timePosition - currentKeyframe.time - currentKeyframe.length) / 0.25);
		ictx.stroke();
		ictx.globalAlpha = 1;
		ictx.fillStyle = "#fff";
		ictx.strokeStyle = "#fff";
		ictx.font = '16px "DM Sans"';
		ictx.textBaseline = "middle";
		ictx.textAlign = "center";
		ictx.fillText(MapEasingType[currentKeyframe.easing], width * 0.5, height * 0.95);
		ictx.beginPath();
		const sizeMult = height * 0.1;
		// hardcoded cause lazy and its easier
		ictx.moveTo(sizeMult * 0.6, height - sizeMult * 0.8);
		ictx.lineTo(sizeMult * 0.3, height - sizeMult * 0.5);
		ictx.lineTo(sizeMult * 0.6, height - sizeMult * 0.2);
		ictx.moveTo(width - sizeMult * 0.6, height - sizeMult * 0.8);
		ictx.lineTo(width - sizeMult * 0.3, height - sizeMult * 0.5);
		ictx.lineTo(width - sizeMult * 0.6, height - sizeMult * 0.2);
		ictx.stroke();
		if (imh) {
			if (imy > height * 0.9) {
				if (imx < sizeMult) {
					if (im) {
						im = false;
						currentKeyframe.easing--;
						currentKeyframe.easing = (currentKeyframe.easing + 39) % 39;
					}
					cursor = 'pointer';
				} else if (imx > width - sizeMult) {
					if (im) {
						im = false;
						currentKeyframe.easing++;
						currentKeyframe.easing = (currentKeyframe.easing + 39) % 39;
					}
					cursor = 'pointer';
				} else {
					if (im) {
						imh = false;
						$('dim').classList.add('visible');
						$('easingchooser').classList.add('visible');
					}
					cursor = 'help';
				}
			}

			im = false;
		}
	}
}

let cursor = null;
let lastFrame = performance.now();
function draw() {
	const now = performance.now();
	const delta = now - lastFrame;
	lastFrame = now;

	if (audio.currentTime > startedAt && playing) {
		timePosition = bgmStart + (audio.currentTime - startedAt);
	} else {
		timePosition = bgmStart;
	}

	cursor = 'default';

	applyLayout();
	drawViewport();
	drawKeyframes(delta);
	drawExplorer(delta);
	updateInspector();

	document.body.style.cursor = cursor;

	requestAnimationFrame(draw);
}

$('dim').classList.add('visible');
$('enter').classList.add('visible');

draw();

// end of program.
[[[[[[[[[[[[[[[[[[[[[[[[[[[[[[[[]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]
	;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;
