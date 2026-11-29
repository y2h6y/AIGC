import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {rand} from '../lib';
import {C} from '../theme';

/** 奶油纸低多边形背景：三角面明暗不一，缓慢漂移，带颗粒 */
export const Paper: React.FC<{tint?: string}> = ({tint}) => {
	const frame = useCurrentFrame();
	const {width, height} = useVideoConfig();
	const cols = 12;
	const rows = 8;
	const cw = width / (cols - 2);
	const rh = height / (rows - 2);
	const P = (i: number, j: number) => [
		(i - 1) * cw + (rand(i * 31 + j, 1) - 0.5) * cw * 0.7 + Math.sin(frame / 90 + i + j) * 6,
		(j - 1) * rh + (rand(i * 17 + j, 2) - 0.5) * rh * 0.7 + Math.cos(frame / 110 + i * 2) * 5,
	];
	const tris: React.ReactNode[] = [];
	for (let i = 0; i < cols; i++) {
		for (let j = 0; j < rows; j++) {
			const a = P(i, j);
			const b = P(i + 1, j);
			const c = P(i, j + 1);
			const d = P(i + 1, j + 1);
			for (const [k, pts] of [[0, [a, b, d]], [1, [a, d, c]]] as const) {
				const l = 93 + rand(i * 97 + j * 13 + k, 3) * 5;
				tris.push(
					<polygon
						key={`${i}-${j}-${k}`}
						points={pts.map((p) => p.join(',')).join(' ')}
						fill={`hsl(38, 24%, ${l}%)`}
					/>,
				);
			}
		}
	}
	return (
		<AbsoluteFill style={{backgroundColor: C.paper}}>
			<svg width={width} height={height} style={{position: 'absolute', inset: 0}}>
				{tris}
			</svg>
			{tint ? <AbsoluteFill style={{background: tint}} /> : null}
			<svg width="100%" height="100%" style={{position: 'absolute', inset: 0, opacity: 0.06, mixBlendMode: 'multiply'}}>
				<filter id="pgrain">
					<feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={Math.floor(frame / 3) % 30} />
				</filter>
				<rect width="100%" height="100%" filter="url(#pgrain)" />
			</svg>
			<AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(60,40,20,.16) 100%)'}} />
		</AbsoluteFill>
	);
};
