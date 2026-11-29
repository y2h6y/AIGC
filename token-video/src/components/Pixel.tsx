import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C} from '../theme';

const hex = (h: string) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const shade = (h: string, k: number) => {
	const [r, g, b] = hex(h);
	const f = (v: number) => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)));
	return `rgb(${f(r)},${f(g)},${f(b)})`;
};

/** 积木像素画：每个像素带侧面阴影和顶面高光，像乐高/体素 */
export const Pixel: React.FC<{
	grid: string[];
	palette: Record<string, string>;
	px: number;
	depth?: number;
	style?: React.CSSProperties;
	children?: React.ReactNode;
}> = ({grid, palette, px, depth = 0.3, style, children}) => {
	const w = grid[0].length * px;
	const h = grid.length * px;
	const d = px * depth;
	const back: React.ReactNode[] = [];
	const front: React.ReactNode[] = [];
	grid.forEach((row, y) =>
		[...row].forEach((ch, x) => {
			const col = palette[ch];
			if (!col) return;
			back.push(<rect key={`b${x}-${y}`} x={x * px + d} y={y * px + d} width={px} height={px} fill={shade(col, -0.35)} />);
			front.push(<rect key={`f${x}-${y}`} x={x * px} y={y * px} width={px + 0.5} height={px + 0.5} fill={col} />);
			front.push(<rect key={`h${x}-${y}`} x={x * px} y={y * px} width={px} height={px * 0.16} fill={shade(col, 0.28)} />);
		}),
	);
	return (
		<svg width={w + d} height={h + d} viewBox={`0 0 ${w + d} ${h + d}`} style={{overflow: 'visible', ...style}} shapeRendering="crispEdges">
			{back}
			{front}
			{children}
		</svg>
	);
};

// ---------------- 角色：牛马（打工人） ----------------
const COW_HEAD = [
	'..hh........hh..',
	'...hkkkkkkkkh...',
	'..kwwwwbbwwwwk..',
	'.kwwwwbbbbwwwwk.',
	'.kwwwwwbbwwwwwk.',
	'.kwwwwwwwwwwwwk.',
	'.kwwwwwwwwwwwwk.',
	'.kwwwwwwwwwwwwk.',
	'.kppppppppppppk.',
	'.kppnnppppnnppk.',
	'.kppppppppppppk.',
	'..kppppppppppk..',
	'...kkkkkkkkkk...',
];
const COW_BODY = [
	'....kssttssk....',
	'...ksssttsssk...',
	'..kssssttssssk..',
	'.kssssssssssssk.',
	'.kssssssssssssk.',
	'.kkkkkkkkkkkkkk.',
];
const COW_PAL = {h: '#E9D3A6', k: '#26242A', w: '#FBF8F2', b: '#2E2C33', p: '#F4A7B4', n: '#8A4A57', s: '#8FB7F0', t: '#E5484D'};

export type CowMood = 'normal' | 'happy' | 'shock' | 'dizzy' | 'sparkle' | 'sad';

/** 眼睛/嘴巴用矢量叠加，表情更夸张 */
const CowFace: React.FC<{px: number; mood: CowMood; frame: number}> = ({px, mood, frame}) => {
	const ex = [4.5 * px, 11.5 * px];
	const ey = 6 * px;
	const blink = mood === 'normal' && frame % 96 > 90;
	const eyes = ex.map((x, i) => {
		if (mood === 'shock')
			return (
				<g key={i}>
					<circle cx={x} cy={ey} r={px * 1.5} fill="#fff" stroke={C.ink} strokeWidth={px * 0.3} />
					<circle cx={x + Math.sin(frame * 0.9 + i) * px * 0.3} cy={ey} r={px * 0.45} fill={C.ink} />
				</g>
			);
		if (mood === 'happy')
			return <path key={i} d={`M ${x - px} ${ey + px * 0.4} Q ${x} ${ey - px * 1.1} ${x + px} ${ey + px * 0.4}`} stroke={C.ink} strokeWidth={px * 0.5} fill="none" strokeLinecap="round" />;
		if (mood === 'dizzy') {
			const r = frame * 0.3;
			return (
				<g key={i} transform={`rotate(${(r * 57) % 360} ${x} ${ey})`}>
					<path d={`M ${x} ${ey} m ${-px} 0 a ${px} ${px} 0 1 1 ${px * 2} 0 a ${px * 0.6} ${px * 0.6} 0 1 1 ${-px * 1.2} 0`} stroke={C.ink} strokeWidth={px * 0.35} fill="none" />
				</g>
			);
		}
		if (mood === 'sparkle') {
			const s = px * (1.3 + 0.25 * Math.sin(frame * 0.5 + i));
			return <path key={i} d={`M ${x} ${ey - s} L ${x + s * 0.3} ${ey - s * 0.3} L ${x + s} ${ey} L ${x + s * 0.3} ${ey + s * 0.3} L ${x} ${ey + s} L ${x - s * 0.3} ${ey + s * 0.3} L ${x - s} ${ey} L ${x - s * 0.3} ${ey - s * 0.3} Z`} fill={C.gold} stroke={C.goldD} strokeWidth={px * 0.15} />;
		}
		if (mood === 'sad')
			return (
				<g key={i}>
					<rect x={x - px * 0.5} y={ey - px * 0.5} width={px} height={px * 1.2} fill={C.ink} />
					<path d={`M ${x - px * 1.2} ${ey - px * (i ? 1.6 : 1)} L ${x + px * 1.2} ${ey - px * (i ? 1 : 1.6)}`} stroke={C.ink} strokeWidth={px * 0.35} />
				</g>
			);
		return <rect key={i} x={x - px * 0.6} y={ey - (blink ? 0.15 : 0.8) * px} width={px * 1.2} height={(blink ? 0.3 : 1.6) * px} fill={C.ink} />;
	});
	const mouth =
		mood === 'shock' ? (
			<ellipse cx={8 * px} cy={11.3 * px} rx={px * 1.2} ry={px * (0.9 + 0.2 * Math.sin(frame))} fill="#5A2632" />
		) : mood === 'happy' || mood === 'sparkle' ? (
			<path d={`M ${6.5 * px} ${10.8 * px} Q ${8 * px} ${12.2 * px} ${9.5 * px} ${10.8 * px}`} stroke="#5A2632" strokeWidth={px * 0.4} fill="none" strokeLinecap="round" />
		) : null;
	return (
		<g>
			{eyes}
			{mouth}
		</g>
	);
};

/** 打工"牛马"：头会上下晃，偶尔眨眼 */
export const Cow: React.FC<{px?: number; mood?: CowMood; sweat?: boolean; style?: React.CSSProperties; body?: boolean; t?: number}> = ({
	px = 14,
	mood = 'normal',
	sweat = false,
	style,
	body = true,
	t,
}) => {
	const f = useCurrentFrame();
	const frame = t ?? f;
	const headBob = Math.sin(frame * 0.18) * px * 0.25 + (mood === 'shock' ? Math.sin(frame * 2.1) * px * 0.15 : 0);
	return (
		<div style={{position: 'relative', width: 16 * px, height: (body ? 19 : 13) * px, ...style}}>
			{body ? (
				<div style={{position: 'absolute', left: 0, top: 12.6 * px}}>
					<Pixel grid={COW_BODY} palette={COW_PAL} px={px} />
				</div>
			) : null}
			<div style={{position: 'absolute', left: 0, top: headBob}}>
				<Pixel grid={COW_HEAD} palette={COW_PAL} px={px}>
					<CowFace px={px} mood={mood} frame={frame} />
				</Pixel>
				{sweat
					? [0, 1, 2].map((i) => {
							const p = ((frame + i * 11) % 33) / 33;
							return (
								<svg key={i} width={px * 2} height={px * 3} style={{position: 'absolute', left: (i % 2 ? 15.5 : -1.5) * px + (i === 2 ? 2 * px : 0), top: (1 + p * 6) * px, opacity: 1 - p}}>
									<path d={`M ${px} 0 Q ${px * 2} ${px * 1.8} ${px} ${px * 2.4} Q 0 ${px * 1.8} ${px} 0`} fill="#7FC8FF" stroke="#3B8FD9" strokeWidth={2} />
								</svg>
							);
						})
					: null}
			</div>
		</div>
	);
};

// ---------------- 角色：AI 小T ----------------
const BOT = [
	'.......kk.......',
	'.......yy.......',
	'...kkkkkkkkkk...',
	'..kbbbbbbbbbbk..',
	'.kbkkkkkkkkkkbk.',
	'.kbkddddddddkbk.',
	'.kbkddddddddkbk.',
	'.kbkddddddddkbk.',
	'.kbkddddddddkbk.',
	'.kbkkkkkkkkkkbk.',
	'..kbbbbbbbbbbk..',
	'...kkkkkkkkkk...',
	'....kbbbbbbk....',
	'...kbbyyyybbk...',
	'...kbbbbbbbbk...',
	'....kk....kk....',
];
const BOT_PAL = {k: '#1E2140', y: C.gold, b: C.blue, d: '#121530'};
export type BotMood = 'idle' | 'eat' | 'happy' | 'tired';

export const Bot: React.FC<{px?: number; mood?: BotMood; mouth?: number; style?: React.CSSProperties; color?: string}> = ({
	px = 12,
	mood = 'idle',
	mouth = 0,
	style,
	color,
}) => {
	const frame = useCurrentFrame();
	const pal = color ? {...BOT_PAL, b: color} : BOT_PAL;
	const y = Math.sin(frame * 0.2) * px * 0.3;
	const blink = frame % 80 > 76;
	const e = (x: number) =>
		mood === 'happy' ? (
			<path key={x} d={`M ${x - px * 0.8} ${6.8 * px} Q ${x} ${5.6 * px} ${x + px * 0.8} ${6.8 * px}`} stroke={C.cyan} strokeWidth={px * 0.45} fill="none" />
		) : mood === 'tired' ? (
			<rect key={x} x={x - px * 0.8} y={6.4 * px} width={px * 1.6} height={px * 0.35} fill={C.cyan} />
		) : (
			<rect key={x} x={x - px * 0.5} y={(blink ? 6.4 : 5.8) * px} width={px} height={(blink ? 0.3 : 1.4) * px} fill={C.cyan} />
		);
	return (
		<div style={{position: 'relative', width: 16 * px, height: 16 * px, translate: `0 ${y}px`, ...style}}>
			<Pixel grid={BOT} palette={pal} px={px}>
				{mood === 'eat' ? (
					<rect x={5 * px} y={(6.6 - mouth * 1.4) * px} width={6 * px} height={(0.5 + mouth * 2.6) * px} rx={px * 0.4} fill={C.cyan} opacity={0.9} />
				) : (
					<>
						{e(6 * px)}
						{e(10 * px)}
						<rect x={6.5 * px} y={8.2 * px} width={3 * px} height={px * 0.35} fill={C.cyan} opacity={0.8} />
					</>
				)}
			</Pixel>
		</div>
	);
};

// ---------------- 道具 ----------------
/** 金色 Token 币，spin 为翻转角度（度） */
export const Coin: React.FC<{size?: number; spin?: number; style?: React.CSSProperties}> = ({size = 60, spin = 0, style}) => {
	const sx = Math.cos((spin * Math.PI) / 180);
	return (
		<div style={{width: size, height: size, scale: `${Math.max(0.08, Math.abs(sx))} 1`, ...style}}>
			<svg width={size} height={size} viewBox="0 0 60 60">
				<circle cx={30} cy={32} r={27} fill={C.goldD} />
				<circle cx={30} cy={29} r={27} fill={C.gold} />
				<circle cx={30} cy={29} r={20} fill="none" stroke="#FFE08A" strokeWidth={3} />
				<text x={30} y={39} textAnchor="middle" fontFamily="'Press Start 2P', monospace" fontSize={22} fill={C.goldD}>
					T
				</text>
				<path d="M 14 18 Q 20 10 30 9" stroke="#FFF3C4" strokeWidth={3} fill="none" strokeLinecap="round" opacity={sx > 0 ? 0.9 : 0.2} />
			</svg>
		</div>
	);
};

export const Laptop: React.FC<{px?: number; open?: number; glow?: boolean}> = ({px = 14, open = 1, glow = true}) => {
	const frame = useCurrentFrame();
	return (
		<div style={{position: 'relative', width: 14 * px, height: 9 * px}}>
			<div
				style={{
					position: 'absolute',
					left: px,
					top: 0,
					width: 12 * px,
					height: 7.5 * px,
					background: '#3A3D48',
					borderRadius: px * 0.6,
					transformOrigin: '50% 100%',
					rotate: `x ${(1 - open) * 86}deg`,
					boxShadow: glow ? `0 0 ${px * 3}px rgba(127,243,255,${0.25 + 0.1 * Math.sin(frame * 0.4)})` : 'none',
				}}
			>
				<div style={{position: 'absolute', left: px * 0.7, top: px * 0.7, right: px * 0.7, bottom: px * 0.7, background: glow ? '#1C2B3E' : '#22242C', borderRadius: px * 0.3, overflow: 'hidden'}}>
					{glow
						? [0, 1, 2, 3].map((i) => (
								<div
									key={i}
									style={{
										position: 'absolute',
										left: px * 0.6,
										top: px * (0.6 + i * 1.3),
										height: px * 0.5,
										width: `${30 + ((frame * 3 + i * 37) % 60)}%`,
										background: i % 2 ? C.cyan : C.gold,
										opacity: 0.7,
										borderRadius: 3,
									}}
								/>
							))
						: null}
				</div>
			</div>
			<div style={{position: 'absolute', left: 0, top: 7.5 * px, width: 14 * px, height: 1.2 * px, background: '#5A5E6C', borderRadius: `0 0 ${px}px ${px}px`}} />
		</div>
	);
};
