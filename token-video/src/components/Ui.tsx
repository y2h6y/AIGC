import {Audio} from '@remotion/media';
import React from 'react';
import {AbsoluteFill, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {CLAMP, lin, pop, rand, scene, shake} from '../lib';
import {C, GARA, MONO, SANS, SERIF} from '../theme';
import beats from '../data/beats.json';
import {breathe, camAt, clampCam, keywordFrames, Shot} from './Camera';
import {DepthProvider, Orbit, orbitState} from './Depth';
import {Doodles} from './Doodles';
import {Paper} from './Paper';

/** 音效：卡点重音（印章/金币/升级/报错）压得更轻，避免连续卡点刺耳 */
const HARD_HITS = new Set(['stamp', 'cash', 'levelup', 'error', 'boing', 'sparkle', 'notify', 'coin']);
export const Sfx: React.FC<{name: string; at: number; vol?: number}> = ({name, at, vol = 0.55}) => (
	<Audio
		name={`音效 ${name}`}
		src={staticFile(`sfx/${name}.wav`)}
		from={Math.max(0, Math.round(at))}
		volume={vol * (HARD_HITS.has(name) ? 0.46 : 0.7)}
	/>
);

/** 白卡片：弹性入场 + 轻微 3D 倾斜 */
export const Card: React.FC<{
	at: number;
	x: number;
	y: number;
	w: number;
	h?: number;
	from?: 'top' | 'bottom' | 'left' | 'right' | 'scale';
	tilt?: number;
	style?: React.CSSProperties;
	children?: React.ReactNode;
}> = ({at, x, y, w, h, from = 'scale', tilt = 0, style, children}) => {
	const frame = useCurrentFrame();
	const p = pop(frame, at);
	if (frame < at) return null;
	const off = (1 - p) * 420;
	const tr = from === 'top' ? `0 ${-off}px` : from === 'bottom' ? `0 ${off}px` : from === 'left' ? `${-off}px 0` : from === 'right' ? `${off}px 0` : '0 0';
	return (
		<div
			style={{
				position: 'absolute',
				left: x,
				top: y,
				width: w,
				height: h,
				background: C.card,
				borderRadius: 22,
				boxShadow: '0 18px 40px rgba(60,45,25,.16), 0 2px 0 rgba(255,255,255,.8) inset',
				border: `1px solid ${C.line}`,
				translate: tr,
				scale: from === 'scale' ? `${Math.max(0, p)}` : undefined,
				rotate: `${tilt + Math.sin(frame * 0.05) * 0.6}deg`,
				opacity: Math.min(1, p * 1.5),
				...style,
			}}
		>
			{children}
		</div>
	);
};

/** 红色印章：从大砸到小，带轻微旋转 */
export const Stamp: React.FC<{at: number; x: number; y: number; text: string; size?: number; color?: string; rotate?: number}> = ({
	at,
	x,
	y,
	text,
	size = 64,
	color = C.red,
	rotate = -12,
}) => {
	const frame = useCurrentFrame();
	if (frame < at) return null;
	const p = lin(frame, at, at + 7, 0, 1);
	return (
		<div
			style={{
				position: 'absolute',
				left: x,
				top: y,
				padding: `${size * 0.15}px ${size * 0.35}px`,
				border: `${size * 0.09}px solid ${color}`,
				borderRadius: size * 0.18,
				color,
				fontFamily: SERIF,
				fontWeight: 900,
				fontSize: size,
				letterSpacing: size * 0.1,
				whiteSpace: 'nowrap',
				scale: interpolate(p, [0, 1], [3, 1]),
				opacity: p,
				rotate: `${rotate}deg`,
				background: 'rgba(255,255,255,.35)',
				mixBlendMode: 'multiply',
			}}
		>
			{text}
		</div>
	);
};

/** 老虎机式滚动数字 */
export const Roll: React.FC<{value: number; size?: number; color?: string; font?: string; prefix?: string; suffix?: string}> = ({
	value,
	size = 72,
	color = C.ink,
	font = MONO,
	prefix = '',
	suffix = '',
}) => {
	const s = Math.round(value).toLocaleString('en-US');
	const digitsTotal = s.replace(/,/g, '').length;
	let di = 0;
	return (
		<span style={{fontFamily: font, fontSize: size, fontWeight: 700, color, display: 'inline-flex', alignItems: 'center', lineHeight: 1}}>
			{prefix}
			{[...s].map((ch, i) => {
				if (ch === ',') return <span key={i}>,</span>;
				const place = digitsTotal - 1 - di++;
				const v = (value / Math.pow(10, place)) % 10;
				const frac = v - Math.floor(v);
				return (
					<span key={i} style={{display: 'inline-block', height: size, overflow: 'hidden', width: '0.62em', position: 'relative'}}>
						<span style={{position: 'absolute', left: 0, top: -frac * size, display: 'flex', flexDirection: 'column'}}>
							<span style={{height: size}}>{Math.floor(v) % 10}</span>
							<span style={{height: size}}>{(Math.floor(v) + 1) % 10}</span>
						</span>
					</span>
				);
			})}
			{suffix}
		</span>
	);
};

/** 章节大标题：中文粗衬线 + 英文斜体小字（灵感库 agent-04 模板） */
export const Heading: React.FC<{at: number; x?: number; y: number; zh: string; en: string; size?: number; align?: 'center' | 'left'; color?: string}> = ({
	at,
	x,
	y,
	zh,
	en,
	size = 76,
	align = 'center',
	color = C.ink,
}) => {
	const frame = useCurrentFrame();
	if (frame < at) return null;
	return (
		<div style={{position: 'absolute', left: x ?? 0, right: x === undefined ? 0 : undefined, top: y, textAlign: align}}>
			<div style={{fontFamily: SERIF, fontWeight: 900, fontSize: size, color, letterSpacing: 4}}>
				{[...zh].map((ch, i) => {
					const p = pop(frame, at + i * 2, {damping: 9});
					return (
						<span key={i} style={{display: 'inline-block', translate: `0 ${(1 - p) * -60}px`, scale: `${1 + (1 - p) * 0.2} ${p}`, opacity: Math.min(1, p * 2)}}>
							{ch}
						</span>
					);
				})}
			</div>
			<div style={{fontFamily: GARA, fontSize: size * 0.36, color: C.orange, marginTop: -size * 0.12, opacity: lin(frame, at + 8, at + 20)}}>{en}</div>
		</div>
	);
};

/** 字幕：深色胶囊，按说话进度逐字点亮；*金色* ~橙色~ */
const SubLine: React.FC<{text: string; from: number; dur: number; marks?: number[][]}> = ({text, from, dur, marks}) => {
	const frame = useCurrentFrame() - from;
	if (frame < -4 || frame > dur + 10) return null;
	const chars: {ch: string; c: string | null}[] = [];
	let m: string | null = null;
	for (const ch of text) {
		if (ch === '*' || ch === '~') {
			const want = ch === '*' ? C.gold : C.orange;
			m = m === want ? null : want;
			continue;
		}
		chars.push({ch, c: m});
	}
	const p = pop(frame + 4, 0, {damping: 13, stiffness: 240});
	const out = interpolate(frame, [dur, dur + 10], [0, 1], CLAMP);
	// 用配音对齐得到的「进度→时间」映射；没有就按匀速
	// 去掉重复/倒退的进度点，保证插值输入严格递增
	const mk = (marks ?? [[0, 0], [1, dur / 30 * 0.92]]).filter((x, i, arr) => i === 0 || x[0] > arr[i - 1][0]);
	const fr = mk.length > 1 ? mk.map((x) => x[0]) : [0, 1];
	const tm = mk.length > 1 ? mk.map((x) => x[1] * 30) : [0, dur * 0.92];
	const timeOf = (i: number) => interpolate(i / Math.max(1, chars.length - 1), fr, tm, CLAMP);
	return (
		<div style={{position: 'absolute', left: 0, right: 0, bottom: 58, display: 'flex', justifyContent: 'center', opacity: 1 - out, transform: `translateY(${out * 40}px)`}}>
			<div
				style={{
					padding: '14px 34px',
					borderRadius: 999,
					background: 'rgba(24,24,30,.86)',
					fontFamily: SANS,
					fontWeight: 700,
					fontSize: 44,
					letterSpacing: 1,
					color: 'rgba(255,255,255,.4)',
					transform: `translateY(${(1 - p) * 30}px) scale(${0.85 + 0.15 * p}, ${0.7 + 0.3 * p})`,
					boxShadow: '0 10px 30px rgba(0,0,0,.25)',
				}}
			>
				{chars.map((c, i) => {
					const t = timeOf(i);
					const lit = interpolate(frame, [t - 2, t + 2], [0, 1], CLAMP);
					const hit = c.c ? Math.max(0, 1 - Math.abs(frame - t - 3) / 6) : 0;
					return (
						<span
							key={i}
							style={{
								display: 'inline-block',
								whiteSpace: 'pre',
								color: c.c ?? '#fff',
								opacity: 0.38 + 0.62 * lit,
								transform: `translateY(${(1 - lit) * 4 - hit * 10}px) scale(${1 + hit * 0.28})`,
							}}
						>
							{c.ch}
						</span>
					);
				})}
			</div>
		</div>
	);
};

/**
 * 场景外壳：背景（视差 30%）+ 环境涂鸦（视差 60%）+ 摄影机层（机位弹簧跟随 + 手持呼吸 + 关键词卡点 + 冲击/抖动 + 3D 环绕）
 * + 配音 + 字幕。字幕和配音不随镜头动。
 */
export const SceneShell: React.FC<{
	id: string;
	bg?: React.ReactNode;
	shakes?: number[];
	punches?: number[];
	orbit?: Orbit[];
	shots?: Shot[];
	doodles?: string[];
	/** 画面最底层的填充色 */
	fill?: string;
	children: React.ReactNode;
}> = ({id, bg, shakes = [], punches = [], orbit = [], shots = [], doodles, fill = '#E9E3D8', children}) => {
	const frame = useCurrentFrame();
	const sc = scene(id);
	let dx = 0;
	let dy = 0;
	for (const s of shakes) {
		const [a, b] = shake(frame, s, 14, 16);
		dx += a;
		dy += b;
	}
	// 冲击变焦：手动标的重拍 + 配音里的关键词
	let pz = 1;
	for (const p of punches) {
		const q = frame - p;
		if (q >= 0 && q < 24) pz += 0.07 * Math.exp(-q / 7) * Math.min(1, q / 2);
	}
	for (const p of keywordFrames(id)) {
		const q = frame - p;
		if (q >= -2 && q < 18) pz += 0.035 * Math.exp(-Math.max(0, q) / 6) * Math.min(1, (q + 2) / 4);
	}
	const cam = clampCam(camAt(shots, frame));
	const br = breathe(frame);
	const z = cam.z * pz * (1 + br.z);
	const r = cam.r + br.r;
	const fx = cam.x - br.x - dx / z;
	const fy = cam.y - br.y - dy / z;
	const camT = `translate(960px, 540px) rotate(${r}deg) scale(${z}) translate(${-fx}px, ${-fy}px)`;
	// 背景/涂鸦按比例跟随（视差），并带过扫描避免露边
	const par = (k: number, over: number) =>
		`translate(960px, 540px) rotate(${r * k}deg) scale(${over * (1 + (z - 1) * k)}) translate(${-(960 + (fx - 960) * k)}px, ${-(540 + (fy - 540) * k)}px)`;
	// 2D→3D 环绕：场景各层按 z 拉开，镜头绕着自己的场景转；只在窗口内开启 3D
	const o = orbitState(frame, orbit);
	const active = o.k > 0 || o.yaw !== 0;
	const B = beats as Record<string, {marks: number[][]}>;
	return (
		<AbsoluteFill style={{overflow: 'hidden', backgroundColor: fill}}>
			<AbsoluteFill style={{transformOrigin: '0 0', transform: par(0.3, 1.12) + (active ? ` translateX(${-o.yaw * 5}px)` : '')}}>{bg ?? <Paper />}</AbsoluteFill>
			{doodles ? (
				<AbsoluteFill style={{transformOrigin: '0 0', transform: par(0.6, 1.0)}}>
					<Doodles colors={doodles} seed={id.length * 7} />
				</AbsoluteFill>
			) : null}
			<AbsoluteFill style={{transformOrigin: '0 0', transform: camT}}>
				<div style={{position: 'absolute', inset: 0, perspective: 1400}}>
					<div
						style={{
							position: 'absolute',
							inset: 0,
							transformStyle: active ? 'preserve-3d' : 'flat',
							transform: active ? `scale(${o.scale}) rotateX(${o.pitch}deg) rotateY(${o.yaw}deg)` : undefined,
						}}
					>
						<DepthProvider k={o.k}>{children}</DepthProvider>
					</div>
				</div>
			</AbsoluteFill>
			{sc.lines.map((l) => (
				<SubLine key={l.id} text={l.text} from={l.from} dur={l.dur} marks={B[l.id]?.marks} />
			))}
			{sc.lines.map((l) => (
				<Audio key={l.id} name={`配音 ${l.id}`} src={staticFile(`voice/${l.id}.wav`)} from={l.from} volume={1} />
			))}
		</AbsoluteFill>
	);
};

/** 彩纸爆炸 */
export const Confetti: React.FC<{at: number; x: number; y: number; n?: number; colors?: string[]}> = ({
	at,
	x,
	y,
	n = 60,
	colors = [C.gold, C.orange, C.blue, C.green, C.red],
}) => {
	const frame = useCurrentFrame();
	const t = frame - at;
	if (t < 0 || t > 90) return null;
	return (
		<>
			{Array.from({length: n}, (_, i) => {
				const a = rand(i, 1) * Math.PI * 2;
				const v = 14 + rand(i, 2) * 18;
				const px = x + Math.cos(a) * v * t * 0.9;
				const py = y + Math.sin(a) * v * t * 0.7 - 10 * t + 0.9 * t * t;
				return (
					<div
						key={i}
						style={{
							position: 'absolute',
							left: px,
							top: py,
							width: 12 + rand(i, 3) * 10,
							height: 7 + rand(i, 4) * 6,
							background: colors[i % colors.length],
							rotate: `${t * (8 + rand(i, 5) * 20)}deg`,
							scale: `${Math.cos(t * 0.3 + i)} 1`,
							opacity: 1 - t / 90,
							borderRadius: 2,
						}}
					/>
				);
			})}
		</>
	);
};

/** 价格吊牌：摆动 */
export const Tag: React.FC<{at: number; x: number; y: number; text: string; color?: string}> = ({at, x, y, text, color = C.orange}) => {
	const frame = useCurrentFrame();
	if (frame < at) return null;
	const p = pop(frame, at, {damping: 8});
	const swing = Math.sin((frame - at) * 0.25) * 14 * Math.exp(-(frame - at) / 30);
	return (
		<div style={{position: 'absolute', left: x, top: y, transformOrigin: '50% -30px', rotate: `${swing + (1 - p) * 40}deg`, scale: `${p}`}}>
			<div style={{position: 'absolute', left: '50%', top: -30, width: 2, height: 30, background: C.muted}} />
			<div style={{background: color, color: '#fff', fontFamily: MONO, fontWeight: 700, fontSize: 30, padding: '8px 18px', borderRadius: 10, whiteSpace: 'nowrap', boxShadow: '0 8px 18px rgba(0,0,0,.18)'}}>
				{text}
			</div>
		</div>
	);
};

