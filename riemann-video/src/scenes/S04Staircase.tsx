import {AbsoluteFill, Interactive, interpolate, Track, useCurrentFrame, useVideoConfig} from 'remotion';
import {Sub} from '../components/Sub';
import {li, primePi} from '../data/math';
import {C, CLAMP, EASE_IN_OUT, EASE_OUT, MONO} from '../theme';

const L = 200;
const R = 1720;
const T = 150;
const B = 820;

const Chart = () => {
	const frame = useCurrentFrame();
	// x 轴范围：100 → 10000（指数推远）
	const p = interpolate(frame, [110, 270], [0, 1], {...CLAMP, easing: EASE_IN_OUT});
	const N = 100 * Math.pow(100, p);
	const yMax = Math.max(primePi(N), li(N)) * 1.12;
	const X = (x: number) => L + (x / N) * (R - L);
	const Y = (y: number) => B - (y / yMax) * (B - T);
	const draw = interpolate(frame, [0, 100], [0, 1], {...CLAMP, easing: EASE_OUT});

	const steps: string[] = [];
	const smooth: string[] = [];
	const area: string[] = [];
	const S = 700;
	let prev = 0;
	for (let i = 0; i <= S * draw; i++) {
		const x = (i / S) * N;
		const y = primePi(x);
		if (i === 0) steps.push(`M ${X(x)} ${Y(y)}`);
		else steps.push(`L ${X(x)} ${Y(prev)} L ${X(x)} ${Y(y)}`);
		prev = y;
	}
	for (let i = 0; i <= S; i++) {
		const x = 2 + (i / S) * (N - 2);
		smooth.push(`${i === 0 ? 'M' : 'L'} ${X(x)} ${Y(li(x))}`);
	}
	for (let i = 0; i <= S; i++) {
		const x = 2 + (i / S) * (N - 2);
		area.push(`${X(x)},${Y(li(x))}`);
	}
	for (let i = S; i >= 0; i--) {
		const x = 2 + (i / S) * (N - 2);
		area.push(`${X(x)},${Y(primePi(x))}`);
	}
	const smoothOn = interpolate(frame, [205, 235], [0, 1], CLAMP);
	const errOn = interpolate(frame, [295, 315], [0, 1], CLAMP);
	const ticks = [0.25, 0.5, 0.75, 1].map((f) => f * N);

	return (
		<svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
			<defs>
				<filter id="g4">
					<feGaussianBlur stdDeviation="5" />
				</filter>
			</defs>
			<line x1={L} y1={B} x2={R} y2={B} stroke="rgba(255,255,255,.25)" strokeWidth={2} />
			<line x1={L} y1={T} x2={L} y2={B} stroke="rgba(255,255,255,.25)" strokeWidth={2} />
			{ticks.map((t) => (
				<text key={t} x={X(t)} y={B + 38} fill={C.muted} fontFamily={MONO} fontSize={20} textAnchor="middle">
					{Math.round(t).toLocaleString('en-US')}
				</text>
			))}
			<polygon points={area.join(' ')} fill={C.ai} opacity={0.35 * errOn} />
			<path d={steps.join(' ')} stroke={C.gold} strokeWidth={8} fill="none" opacity={0.35} filter="url(#g4)" />
			<path d={steps.join(' ')} stroke={C.gold} strokeWidth={3} fill="none" strokeLinejoin="round" />
			<path d={smooth.join(' ')} stroke={C.white} strokeWidth={2.5} strokeDasharray="10 10" fill="none" opacity={smoothOn} />
			<text x={R - 10} y={Y(li(N)) - 22} fill={C.white} fontFamily={MONO} fontSize={22} textAnchor="end" opacity={smoothOn}>
				平滑曲线 Li(x)
			</text>
			<text x={L + 16} y={T + 10} fill={C.gold} fontFamily={MONO} fontSize={22}>
				π(x)：不超过 x 的素数个数
			</text>
		</svg>
	);
};

const Readout = () => {
	const frame = useCurrentFrame();
	const p = interpolate(frame, [110, 270], [0, 1], {...CLAMP, easing: EASE_IN_OUT});
	const N = Math.round(100 * Math.pow(100, p));
	return (
		<div
			style={{
				position: 'absolute',
				left: 240,
				top: 200,
				textAlign: 'left',
				fontFamily: MONO,
				fontSize: 30,
				color: C.white,
				fontVariantNumeric: 'tabular-nums',
				opacity: interpolate(frame, [20, 40], [0, 1], CLAMP),
			}}
		>
			<div style={{color: C.muted, fontSize: 20, letterSpacing: 4}}>x = {N.toLocaleString('en-US')}</div>
			<div>
				π(x) = <span style={{color: C.gold, fontWeight: 700}}>{primePi(N).toLocaleString('en-US')}</span>
			</div>
		</div>
	);
};

const StairInner = () => {
	const {fps} = useVideoConfig();
	return (
		<>
			<AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 30%, #12141B 0%, #07080B 70%)'}} />
			<Chart />
			<Readout />
			<Track name="字幕">
				<Sub name="字幕 1" durationInFrames={3.3 * fps}>
					把素数一个个数出来，画成一条*阶梯*
				</Sub>
				<Sub name="字幕 2" from={3.5 * fps} durationInFrames={3.2 * fps}>
					近看，它歪歪扭扭
				</Sub>
				<Sub name="字幕 3" from={6.8 * fps} durationInFrames={3 * fps}>
					拉远——它竟然贴着一条*平滑的曲线*
				</Sub>
				<Sub name="字幕 4" from={9.85 * fps} durationInFrames={2.15 * fps}>
					可中间那点~误差~，到底从哪来？
				</Sub>
			</Track>
		</>
	);
};

export const S04Staircase = Interactive.create({
	Component: StairInner,
	layout: 'absolute-fill',
	schema: {...Interactive.backgroundSchema},
});
