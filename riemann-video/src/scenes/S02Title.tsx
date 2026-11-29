import {AbsoluteFill, Interactive, interpolate, useCurrentFrame} from 'remotion';
import {Stars} from '../components/Fx';
import {ZETA_ZEROS} from '../data/math';
import {C, CLAMP, EASE_OUT, MONO, SERIF} from '../theme';

const LINE_X = 1380;

const CriticalLine = () => {
	const frame = useCurrentFrame();
	const grow = interpolate(frame, [0, 40], [0, 1], {...CLAMP, easing: EASE_OUT});
	return (
		<svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
			<defs>
				<linearGradient id="lineg" x1="0" x2="0" y1="1" y2="0">
					<stop offset="0" stopColor={C.gold} stopOpacity="0" />
					<stop offset="0.25" stopColor={C.gold} stopOpacity="1" />
					<stop offset="0.85" stopColor={C.gold} stopOpacity="1" />
					<stop offset="1" stopColor={C.gold} stopOpacity="0" />
				</linearGradient>
				<filter id="glow2">
					<feGaussianBlur stdDeviation="6" />
				</filter>
			</defs>
			<rect x={LINE_X - 6} y={1080 - 1080 * grow} width={12} height={1080 * grow} fill="url(#lineg)" filter="url(#glow2)" opacity={0.6} />
			<rect x={LINE_X - 1.5} y={1080 - 1080 * grow} width={3} height={1080 * grow} fill="url(#lineg)" />
			{ZETA_ZEROS.slice(0, 22).map((g, i) => {
				const y = 1040 - g * 19;
				const t = interpolate(frame, [20 + i * 3, 32 + i * 3], [0, 1], {...CLAMP, easing: EASE_OUT});
				return (
					<g key={i} opacity={t}>
						<circle cx={LINE_X} cy={y} r={14 * t} fill={C.gold} opacity={0.25} filter="url(#glow2)" />
						<circle cx={LINE_X} cy={y} r={4.5} fill="#fff" />
					</g>
				);
			})}
			<text x={LINE_X + 26} y={1010} fill={C.muted} fontFamily={MONO} fontSize={20} opacity={interpolate(frame, [60, 80], [0, 1], CLAMP)}>
				Re(s) = 1/2
			</text>
		</svg>
	);
};

const Title = () => {
	const frame = useCurrentFrame();
	const a = (d: number) => interpolate(frame, [d, d + 18], [0, 1], {...CLAMP, easing: EASE_OUT});
	return (
		<div style={{position: 'absolute', left: 170, top: 300, fontFamily: SERIF}}>
			<div
				style={{
					fontFamily: MONO,
					fontSize: 22,
					letterSpacing: 10,
					color: C.muted,
					opacity: a(18),
				}}
			>
				THE RIEMANN HYPOTHESIS · 1859 — 2026
			</div>
			<div
				style={{
					fontSize: 190,
					fontWeight: 900,
					color: C.white,
					lineHeight: 1.15,
					marginTop: 18,
					letterSpacing: 12,
					opacity: a(4),
					translate: `0 ${(1 - a(4)) * 40}px`,
					filter: `blur(${(1 - a(4)) * 12}px)`,
					textShadow: '0 0 60px rgba(233,195,123,.25)',
				}}
			>
				黎曼猜想
			</div>
			<div
				style={{
					fontSize: 96,
					fontWeight: 700,
					color: C.white,
					marginTop: 6,
					letterSpacing: 6,
					opacity: a(26),
					translate: `${(1 - a(26)) * -30}px 0`,
				}}
			>
				被 <span style={{color: C.ai}}>AI</span> 证明了
				<span style={{color: C.gold, opacity: interpolate(frame, [60, 70], [0, 1], CLAMP)}}>？</span>
			</div>
		</div>
	);
};

const TitleInner = () => (
	<>
		<Stars count={140} seed={3} />
		<AbsoluteFill style={{background: 'radial-gradient(ellipse at 72% 60%, rgba(233,195,123,.10), rgba(0,0,0,0) 55%)'}} />
		<CriticalLine />
		<Title />
	</>
);

export const S02Title = Interactive.create({
	Component: TitleInner,
	layout: 'absolute-fill',
	schema: {...Interactive.backgroundSchema},
});
