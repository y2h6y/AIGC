import {AbsoluteFill, Interactive, interpolate, Track, useCurrentFrame, useVideoConfig} from 'remotion';
import {Sub} from '../components/Sub';
import {PRIMES, psiApprox, psiTrue, ZETA_ZEROS, zeroWave} from '../data/math';
import {C, CLAMP, EASE_IN_OUT, EASE_OUT, MONO} from '../theme';

const XMIN = 1.6;
const XMAX = 40;
const L = 160;
const R = 1760;

/** 叠加的零点数量：5 段之后指数增长到 300 */
const useN = () => {
	const frame = useCurrentFrame();
	if (frame < 120) return 0;
	if (frame < 225) return interpolate(frame, [120, 220], [0, 5], CLAMP);
	const p = interpolate(frame, [225, 430], [0, 1], {...CLAMP, easing: EASE_IN_OUT});
	return 5 * Math.pow(60, p);
};

const Waves = () => {
	const frame = useCurrentFrame();
	const n = useN();
	const fade = interpolate(frame, [230, 270], [1, 0.18], CLAMP);
	const rows = [];
	for (let k = 0; k < 5; k++) {
		const on = interpolate(n, [k, k + 0.6], [0, 1], CLAMP);
		const cy = 120 + k * 52;
		const pts: string[] = [];
		for (let i = 0; i <= 500; i++) {
			const x = XMIN + (i / 500) * (XMAX - XMIN);
			const v = zeroWave(x, k) / (2 * Math.sqrt(x) / ZETA_ZEROS[k]);
			pts.push(`${L + (i / 500) * (R - L)},${cy - v * 18}`);
		}
		rows.push(
			<g key={k} opacity={on * fade}>
				<polyline points={pts.join(' ')} fill="none" stroke={C.gold} strokeWidth={2} opacity={0.85} />
				<text x={L - 20} y={cy + 6} fill={C.muted} fontFamily={MONO} fontSize={18} textAnchor="end">
					γ{k + 1}={ZETA_ZEROS[k].toFixed(2)}
				</text>
			</g>,
		);
	}
	return (
		<svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
			{rows}
		</svg>
	);
};

const Chart = () => {
	const frame = useCurrentFrame();
	const n = useN();
	const T = 400;
	const B = 860;
	const Y = (v: number) => B - ((v + 2) / 46) * (B - T);
	const X = (x: number) => L + ((x - XMIN) / (XMAX - XMIN)) * (R - L);
	const S = 900;
	const approx: string[] = [];
	const truth: string[] = [];
	let prev = psiTrue(XMIN);
	for (let i = 0; i <= S; i++) {
		const x = XMIN + (i / S) * (XMAX - XMIN);
		const yv = Math.max(-2, Math.min(44, psiApprox(x, n)));
		approx.push(`${i ? 'L' : 'M'} ${X(x).toFixed(1)} ${Y(yv).toFixed(1)}`);
		const t = psiTrue(x);
		truth.push(i ? `L ${X(x).toFixed(1)} ${Y(prev).toFixed(1)} L ${X(x).toFixed(1)} ${Y(t).toFixed(1)}` : `M ${X(x)} ${Y(t)}`);
		prev = t;
	}
	const intro = interpolate(frame, [0, 30], [0, 1], {...CLAMP, easing: EASE_OUT});
	const truthOn = interpolate(frame, [20, 50], [0, 0.22], CLAMP);
	const tickOn = interpolate(n, [40, 120], [0, 1], CLAMP);
	return (
		<svg width={1920} height={1080} style={{position: 'absolute', inset: 0}} opacity={intro}>
			<defs>
				<filter id="g7">
					<feGaussianBlur stdDeviation="5" />
				</filter>
			</defs>
			<line x1={L} y1={B} x2={R} y2={B} stroke="rgba(255,255,255,.22)" strokeWidth={2} />
			<path d={truth.join(' ')} stroke="#fff" strokeWidth={2} fill="none" opacity={truthOn} />
			<path d={approx.join(' ')} stroke={C.gold} strokeWidth={9} fill="none" opacity={0.35} filter="url(#g7)" />
			<path d={approx.join(' ')} stroke={C.gold} strokeWidth={3} fill="none" strokeLinejoin="round" />
			{PRIMES.filter((p) => p <= XMAX).map((p, i) => (
				<g key={p} opacity={interpolate(tickOn, [i / 14, i / 14 + 0.25], [0, 1], CLAMP)}>
					<line x1={X(p)} y1={B} x2={X(p)} y2={B + 14} stroke={C.gold} strokeWidth={2} />
					<text x={X(p)} y={B + 44} fill={C.gold} fontFamily={MONO} fontSize={22} textAnchor="middle">
						{p}
					</text>
				</g>
			))}
		</svg>
	);
};

const Counter = () => {
	const frame = useCurrentFrame();
	const n = useN();
	return (
		<div
			style={{
				position: 'absolute',
				left: 200,
				top: 400,
				textAlign: 'left',
				fontFamily: MONO,
				color: C.white,
				opacity: interpolate(frame, [115, 135], [0, 1], CLAMP),
			}}
		>
			<div style={{fontSize: 20, letterSpacing: 6, color: C.muted}}>叠加的零点</div>
			<div style={{fontSize: 64, fontWeight: 700, fontVariantNumeric: 'tabular-nums', color: C.gold}}>{Math.ceil(n)}</div>
		</div>
	);
};

const MusicInner = () => {
	const {fps} = useVideoConfig();
	return (
		<>
			<AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 70%, #141018 0%, #07080B 70%)'}} />
			<Waves />
			<Chart />
			<Counter />
			<Track name="字幕">
				<Sub name="字幕 1" durationInFrames={3.6 * fps}>
					零点和素数，到底有什么关系？
				</Sub>
				<Sub name="字幕 2" from={3.8 * fps} durationInFrames={3.5 * fps}>
					每一个零点，都对应着一段*波*
				</Sub>
				<Sub name="字幕 3" from={7.5 * fps} durationInFrames={3.4 * fps}>
					把这些波，一层一层叠加起来——
				</Sub>
				<Sub name="字幕 4" from={11 * fps} durationInFrames={3.6 * fps}>
					素数的*阶梯*，自己浮现了出来
				</Sub>
				<Sub name="字幕 5" from={14.8 * fps} durationInFrames={3.2 * fps}>
					零点全在线上，素数的「噪音」就是*最小*的
				</Sub>
			</Track>
		</>
	);
};

export const S07Music = Interactive.create({
	Component: MusicInner,
	layout: 'absolute-fill',
	schema: {...Interactive.backgroundSchema},
});
