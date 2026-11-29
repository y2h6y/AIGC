import React from 'react';
import {spring, useCurrentFrame} from 'remotion';
import {FPS, rand} from '../lib';

/**
 * 环境小涂鸦：画面边缘不断「冒出 → 漂一会儿 → 缩没」的小星星/圆环/加号/波浪线，
 * 让画面任何时刻都有一点生命感。只出现在四周，避开主体区域。
 */
const SHAPES = ['star', 'ring', 'plus', 'squiggle', 'dots', 'tri'] as const;

const Shape: React.FC<{kind: (typeof SHAPES)[number]; c: string; s: number}> = ({kind, c, s}) => {
	switch (kind) {
		case 'star':
			return (
				<svg width={s} height={s} viewBox="-10 -10 20 20">
					<path d="M0 -9 L2.2 -2.2 L9 0 L2.2 2.2 L0 9 L-2.2 2.2 L-9 0 L-2.2 -2.2 Z" fill={c} />
				</svg>
			);
		case 'ring':
			return (
				<svg width={s} height={s} viewBox="-10 -10 20 20">
					<circle r={7} fill="none" stroke={c} strokeWidth={3} />
				</svg>
			);
		case 'plus':
			return (
				<svg width={s} height={s} viewBox="-10 -10 20 20">
					<path d="M0 -8 V8 M-8 0 H8" stroke={c} strokeWidth={3.4} strokeLinecap="round" />
				</svg>
			);
		case 'squiggle':
			return (
				<svg width={s * 1.6} height={s} viewBox="-16 -10 32 20">
					<path d="M-14 0 Q-10 -7 -6 0 T2 0 T10 0 T14 -3" fill="none" stroke={c} strokeWidth={3} strokeLinecap="round" />
				</svg>
			);
		case 'dots':
			return (
				<svg width={s} height={s} viewBox="-10 -10 20 20">
					{[-6, 0, 6].map((x) => (
						<circle key={x} cx={x} cy={x / 3} r={2.4} fill={c} />
					))}
				</svg>
			);
		default:
			return (
				<svg width={s} height={s} viewBox="-10 -10 20 20">
					<path d="M0 -8 L7 6 L-7 6 Z" fill="none" stroke={c} strokeWidth={3} strokeLinejoin="round" />
				</svg>
			);
	}
};

export const Doodles: React.FC<{colors: string[]; n?: number; seed?: number; opacity?: number}> = ({colors, n = 8, seed = 1, opacity = 0.7}) => {
	const frame = useCurrentFrame();
	const items = [];
	for (let k = 0; k < n; k++) {
		const life = 70 + Math.floor(rand(k, seed) * 50);
		const offset = Math.floor(rand(k, seed + 7) * life);
		const cyc = Math.floor((frame + offset) / life);
		const t = (frame + offset) % life;
		const r = (j: number) => rand(k * 131 + cyc * 17 + seed, j);
		// 只在四周：上下两条带或左右两条带
		const edge = Math.floor(r(1) * 4);
		const x = edge === 0 ? 60 + r(2) * 260 : edge === 1 ? 1600 + r(2) * 260 : 80 + r(2) * 1760;
		const y = edge === 2 ? 50 + r(3) * 120 : edge === 3 ? 900 + r(3) * 120 : 80 + r(3) * 900;
		const pin = spring({frame: t, fps: FPS, config: {damping: 8, stiffness: 200}});
		const outq = Math.max(0, (t - (life - 14)) / 14);
		const sc = pin * (1 - outq * outq);
		const kind = SHAPES[Math.floor(r(4) * SHAPES.length)];
		items.push(
			<div
				key={k}
				style={{
					position: 'absolute',
					left: x + Math.sin(t * 0.05 + k) * 14,
					top: y - t * (0.25 + r(5) * 0.35),
					transform: `rotate(${t * (r(6) > 0.5 ? 2.2 : -2.2) + outq * 180}deg) scale(${sc})`,
					opacity,
				}}
			>
				<Shape kind={kind} c={colors[Math.floor(r(7) * colors.length)]} s={18 + r(8) * 22} />
			</div>,
		);
	}
	return <>{items}</>;
};
