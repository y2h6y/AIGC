import {Easing, interpolate, spring} from 'remotion';
import script from './data/script.json';
import voice from './data/voice.json';

export const FPS = 30;
export const CLAMP = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const EASE_OUT = Easing.bezier(0.16, 1, 0.3, 1);
export const EASE_IN_OUT = Easing.bezier(0.65, 0, 0.35, 1);

/** 弹性入场（会过冲，0→~1.1→1） */
export const pop = (frame: number, at: number, cfg: {damping?: number; stiffness?: number; mass?: number} = {}) =>
	spring({frame: frame - at, fps: FPS, config: {damping: cfg.damping ?? 11, stiffness: cfg.stiffness ?? 170, mass: cfg.mass ?? 0.8}});
/** 线性/缓动区间映射 */
export const lin = (frame: number, a: number, b: number, from = 0, to = 1, easing = EASE_OUT) =>
	interpolate(frame, [a, b], [from, to], {...CLAMP, easing});
/** 衰减抖动 */
export const shake = (frame: number, at: number, dur = 12, amp = 12): [number, number] => {
	const p = frame - at;
	if (p < 0 || p > dur) return [0, 0];
	const k = (1 - p / dur) * amp;
	return [Math.sin(p * 2.7) * k, Math.cos(p * 3.3) * k * 0.7];
};
export const bob = (frame: number, speed = 0.14, amp = 6, phase = 0) => Math.sin(frame * speed + phase) * amp;
export const rand = (i: number, k = 0) => {
	const x = Math.sin((i + 1) * 12.9898 + (k + 1) * 78.233) * 43758.5453;
	return x - Math.floor(x);
};
export const fmt = (n: number) => Math.round(n).toLocaleString('en-US');

// ---------- 时间线：由配音时长驱动 ----------
/** 每句话说完后的额外留白（秒），给动画留空间 */
const AFTER: Record<string, number> = {
	h1: 0.6, w1: 0.3, c1: 0.5, s0: 0.3, s1: 0.9, s2: 0.9, s3: 1.2, l1: 0.4, l2: 0.8, a1: 0.8, p0: 0.3, p1: 0.9, p2: 0.9, p3: 0.9, e1: 0.6, e2: 0.8,
};
export type Line = {id: string; text: string; from: number; dur: number};
export type Scene = {id: string; dur: number; lines: Line[]};
const V = voice as Record<string, number>;

export const SCENES: Scene[] = script.scenes.map((sc) => {
	let t = Math.round(sc.pre * FPS);
	const lines = sc.lines.map((ln) => {
		const dur = Math.ceil(V[ln.id] * FPS);
		const l = {id: ln.id, text: ln.text, from: t, dur};
		t += dur + Math.round((AFTER[ln.id] ?? script.gap) * FPS);
		return l;
	});
	const last = lines[lines.length - 1];
	return {id: sc.id, lines, dur: last.from + last.dur + Math.round(sc.post * FPS)};
});
export const TRANS = 14;
export const TOTAL = SCENES.reduce((a, s) => a + s.dur, 0) - TRANS * (SCENES.length - 1);
export const scene = (id: string) => {
	const s = SCENES.find((x) => x.id === id);
	if (!s) throw new Error('no scene ' + id);
	return s;
};
/** 第 i 句开始后 sec 秒对应的帧 */
export const at = (id: string, i: number, sec = 0) => scene(id).lines[i].from + Math.round(sec * FPS);
