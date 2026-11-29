import beats from '../data/beats.json';
import {SCENES} from '../lib';

/**
 * 摄影机：每个机位 = 画面要对准的点 (x,y)、缩放 z、侧倾 r（度）、机位内缓推 drift（每秒缩放增量）。
 * 摄影机用「临界阻尼弹簧」追机位：起步、到位都是自然加减速，永远不会急停；
 * 再叠加手持呼吸（多频正弦，永不静止）和关键词卡点轻推。
 */
export type Shot = {f: number; x: number; y: number; z: number; r?: number; drift?: number};

const W = 1920;
const H = 1080;

/** 机位提前量：让摄影机「到位」时刚好对上剧情点，而不是剧情发生后才开始动 */
const LEAD = 8;

export type Cam = {x: number; y: number; z: number; r: number};

const target = (shots: Shot[], f: number): Cam => {
	let s = shots[0];
	for (const k of shots) if (k.f - LEAD <= f) s = k;
	const held = Math.max(0, f - (s.f - LEAD));
	return {x: s.x, y: s.y, z: s.z + ((s.drift ?? 0.012) * held) / 30, r: s.r ?? 0};
};

/** 临界阻尼弹簧逐帧模拟（ω≈0.16/帧，约 25 帧到位），确定性、可重现 */
export const camAt = (shots: Shot[], frame: number): Cam => {
	if (!shots.length) return {x: W / 2, y: H / 2, z: 1, r: 0};
	const w = 0.16;
	const p = target(shots, 0);
	const v = {x: 0, y: 0, z: 0, r: 0};
	for (let f = 1; f <= frame; f++) {
		const t = target(shots, f);
		for (const k of ['x', 'y', 'z', 'r'] as const) {
			const a = w * w * (t[k] - p[k]) - 2 * w * v[k];
			v[k] += a;
			p[k] += v[k];
		}
	}
	return p;
};

/** 手持呼吸：多个不相干频率叠加，幅度很小 */
export const breathe = (f: number) => ({
	x: 5 * Math.sin(f * 0.037) + 2.4 * Math.sin(f * 0.091 + 1.3),
	y: 4 * Math.sin(f * 0.029 + 2) + 1.8 * Math.sin(f * 0.083 + 0.4),
	r: 0.2 * Math.sin(f * 0.041 + 0.5) + 0.08 * Math.sin(f * 0.11),
	z: 0.004 * Math.sin(f * 0.052 + 0.7),
});

/** 关键词卡点（来自配音对齐的 beats.json）：返回场景内帧号 */
export const keywordFrames = (sceneId: string): number[] => {
	const sc = SCENES.find((s) => s.id === sceneId);
	if (!sc) return [];
	const B = beats as Record<string, {kw: number[][]}>;
	const out: number[] = [];
	for (const l of sc.lines) for (const [a] of B[l.id]?.kw ?? []) out.push(l.from + Math.round(a * 30));
	return out;
};

/** 把镜头限制在画面内：缩放越大，可平移范围越大 */
export const clampCam = (c: Cam): Cam => {
	const z = Math.max(1, c.z);
	const hx = W / 2 / z;
	const hy = H / 2 / z;
	return {x: Math.min(W - hx, Math.max(hx, c.x)), y: Math.min(H - hy, Math.max(hy, c.y)), z, r: c.r};
};
