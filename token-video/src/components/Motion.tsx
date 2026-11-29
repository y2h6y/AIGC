import React from 'react';
import {interpolate, spring, useCurrentFrame} from 'remotion';
import {CLAMP, EASE_IN_OUT, EASE_OUT, FPS} from '../lib';

/**
 * 进出场包装器：子元素保持原有绝对定位，Life 只叠加进/出动画。
 * o = 变换中心（场景坐标），box = 元素包围盒 [x,y,w,h]（擦除类动画用）。
 */
export type In = 'pop' | 'drop' | 'swing' | 'unfold' | 'iris' | 'wipe' | 'spin' | 'zoomBlur' | 'slide' | 'stretch' | 'rise' | 'none';
export type Out = 'shrink' | 'toss' | 'suck' | 'fold' | 'irisOut' | 'tvOff' | 'swipe' | 'fall' | 'dissolve' | 'wipeOut';
type Dir = 'left' | 'right' | 'up' | 'down';

const ss = (p: number) => p * p * (3 - 2 * p);
const sp = (f: number, d = 11, st = 170) => spring({frame: f, fps: FPS, config: {damping: d, stiffness: st, mass: 0.8}});

export const Life: React.FC<{
	at?: number;
	inn?: In;
	out?: number;
	outType?: Out;
	o?: [number, number];
	box?: [number, number, number, number];
	dir?: Dir;
	to?: [number, number];
	children: React.ReactNode;
}> = ({at = 0, inn = 'pop', out, outType = 'shrink', o = [960, 540], box, dir = 'left', to, children}) => {
	const frame = useCurrentFrame();
	if (frame < at) return null;
	const OUTDUR = 16;
	if (out !== undefined && frame > out + OUTDUR) return null;
	const t = frame - at;
	const [ox, oy] = o;
	let tx = 0;
	let ty = 0;
	let sx = 1;
	let sy = 1;
	let rot = 0;
	let skew = 0;
	let op = 1;
	let blur = 0;
	let clip: string | undefined;
	const dv = dir === 'left' ? [-1, 0] : dir === 'right' ? [1, 0] : dir === 'up' ? [0, -1] : [0, 1];

	// ---------- 进场 ----------
	switch (inn) {
		case 'pop': {
			const p = sp(t, 9);
			sx = sy = p;
			op = Math.min(1, p * 2);
			break;
		}
		case 'drop': {
			const fall = Math.min(1, (t / 11) ** 2);
			ty = (1 - fall) * -760;
			const land = t - 11;
			const b = land >= 0 ? Math.sin(Math.min(1, land / 9) * Math.PI) * Math.exp(-land / 9) * 0.28 : 0;
			sx = 1 + b;
			sy = 1 - b;
			break;
		}
		case 'swing': {
			const p = sp(t, 7, 140);
			rot = (1 - p) * -95;
			op = Math.min(1, t / 4);
			break;
		}
		case 'unfold': {
			const p = sp(t, 10, 190);
			sy = p;
			sx = 0.9 + 0.1 * p;
			op = Math.min(1, t / 3);
			break;
		}
		case 'iris': {
			const p = ss(Math.min(1, t / 14));
			clip = `circle(${p * 1500}px at ${ox}px ${oy}px)`;
			break;
		}
		case 'wipe': {
			const p = EASE_OUT(Math.min(1, t / 14));
			if (box) {
				const [x, y, w, h] = box;
				const r = 1920 - (x + w * p);
				clip = `inset(${Math.max(0, y - 40)}px ${r}px ${Math.max(0, 1080 - y - h - 40)}px ${Math.max(0, x - 40)}px)`;
			}
			tx = (1 - p) * -30;
			break;
		}
		case 'spin': {
			const p = sp(t, 12, 150);
			rot = (1 - p) * -220;
			sx = sy = p;
			break;
		}
		case 'zoomBlur': {
			const p = EASE_OUT(Math.min(1, t / 14));
			sx = sy = 1.9 - 0.9 * p;
			blur = (1 - p) * 18;
			op = p;
			break;
		}
		case 'slide': {
			const p = sp(t, 12, 200);
			tx = dv[0] * (1 - p) * 700;
			ty = dv[1] * (1 - p) * 500;
			const vel = t > 0 ? Math.abs(sp(t, 12, 200) - sp(t - 1, 12, 200)) : 0;
			skew = -dv[0] * vel * 140;
			op = Math.min(1, t / 3);
			break;
		}
		case 'stretch': {
			const p = sp(t, 6, 220);
			sx = 0.15 + 0.85 * p;
			sy = 1 + (1 - p) * 0.6;
			op = Math.min(1, t / 3);
			break;
		}
		case 'rise': {
			const p = EASE_OUT(Math.min(1, t / 16));
			ty = (1 - p) * 120;
			blur = (1 - p) * 10;
			op = p;
			break;
		}
		default:
			break;
	}

	// ---------- 退场 ----------
	if (out !== undefined && frame >= out) {
		const q = Math.min(1, (frame - out) / OUTDUR);
		switch (outType) {
			case 'shrink': {
				// 先微微鼓起（预备动作）再收缩旋转
				const k = q < 0.25 ? 1 + 0.1 * Math.sin((q / 0.25) * Math.PI * 0.5) : interpolate(q, [0.25, 1], [1.1, 0], {...CLAMP, easing: EASE_IN_OUT});
				sx *= k;
				sy *= k;
				rot += q * 25;
				break;
			}
			case 'toss': {
				const g = q * OUTDUR;
				tx += (dv[0] || 0.6) * g * 34;
				ty += -g * 26 + g * g * 2.6;
				rot += g * 9 * (dv[0] >= 0 ? 1 : -1);
				op *= 1 - q * q;
				break;
			}
			case 'suck': {
				const p = q * q * q;
				const [x2, y2] = to ?? [960, 540];
				tx += (x2 - ox) * p;
				ty += (y2 - oy) * p;
				const k = 1 - 0.92 * p;
				sx *= k * (1 + 0.4 * Math.sin(q * Math.PI));
				sy *= k;
				rot += p * 120;
				break;
			}
			case 'fold': {
				const p = EASE_IN_OUT(q);
				sy *= 1 - p;
				sx *= 1 + 0.08 * Math.sin(q * Math.PI);
				break;
			}
			case 'irisOut': {
				const p = ss(q);
				clip = `circle(${(1 - p) * 1500}px at ${ox}px ${oy}px)`;
				break;
			}
			case 'tvOff': {
				// 老电视关机：先压成一条线，再缩成一个亮点
				if (q < 0.55) {
					sy *= 1 - 0.97 * ss(q / 0.55);
					sx *= 1 + 0.08 * (q / 0.55);
				} else {
					sy *= 0.03;
					sx *= 1.08 * (1 - ss((q - 0.55) / 0.45));
				}
				break;
			}
			case 'swipe': {
				const p = q * q;
				tx += dv[0] * p * 1400;
				ty += dv[1] * p * 900;
				skew += -dv[0] * Math.sin(q * Math.PI) * 18;
				blur += Math.sin(q * Math.PI) * 6;
				break;
			}
			case 'fall': {
				const g = q * OUTDUR;
				ty += g * g * 4.2;
				rot += g * 3.5 * (dv[0] >= 0 ? 1 : -1);
				break;
			}
			case 'dissolve': {
				sx *= 1 + 0.18 * q;
				sy *= 1 + 0.18 * q;
				blur += q * 16;
				op *= 1 - q;
				break;
			}
			case 'wipeOut': {
				if (box) {
					const p = EASE_IN_OUT(q);
					const [x, y, w, h] = box;
					clip = `inset(${Math.max(0, y - 40)}px ${Math.max(0, 1920 - x - w - 40)}px ${Math.max(0, 1080 - y - h - 40)}px ${x + w * p}px)`;
				} else op *= 1 - q;
				break;
			}
		}
	}
	return (
		<div
			style={{
				position: 'absolute',
				inset: 0,
				transformOrigin: `${ox}px ${oy}px`,
				transform: `translate(${tx}px, ${ty}px) rotate(${rot}deg) skewX(${skew}deg) scale(${sx}, ${sy})`,
				opacity: op,
				filter: blur > 0.3 ? `blur(${blur}px)` : undefined,
				clipPath: clip,
				pointerEvents: 'none',
			}}
		>
			{children}
		</div>
	);
};

/** 文字逐字弹入（每字带不同的小旋转），给标题/标签用 */
export const Pops: React.FC<{text: string; at: number; step?: number; style?: React.CSSProperties}> = ({text, at, step = 2, style}) => {
	const frame = useCurrentFrame();
	return (
		<span style={style}>
			{[...text].map((ch, i) => {
				const p = sp(frame - at - i * step, 8, 220);
				return (
					<span key={i} style={{display: 'inline-block', whiteSpace: 'pre', transform: `translateY(${(1 - p) * 40}px) rotate(${(1 - p) * (i % 2 ? 25 : -25)}deg) scale(${p})`, opacity: Math.min(1, p * 2)}}>
						{ch}
					</span>
				);
			})}
		</span>
	);
};

export const EASE = {EASE_OUT, EASE_IN_OUT};
