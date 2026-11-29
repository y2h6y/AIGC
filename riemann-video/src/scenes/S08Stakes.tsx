import {AbsoluteFill, Interactive, interpolate, Track, useCurrentFrame, useVideoConfig} from 'remotion';
import {Sub} from '../components/Sub';
import {rand} from '../data/math';
import {C, CLAMP, EASE_OUT, MONO, SERIF} from '../theme';

const CX = 960;
const CY = 470;
const N = 1100;

/** 上千条以“假设黎曼猜想成立”为前提的结论，挂在同一个根上 */
const Network = () => {
	const frame = useCurrentFrame();
	const shake = interpolate(frame, [225, 240, 300, 320], [0, 1, 1, 0], CLAMP);
	const red = interpolate(frame, [230, 250, 300, 325], [0, 1, 1, 0], CLAMP);
	const fadeOut = interpolate(frame, [320, 345], [1, 0.25], CLAMP);
	const nodes = [];
	const edges = [];
	for (let i = 0; i < N; i++) {
		// 黄金角螺旋排布，半径 ∝ √i
		const a = i * 2.39996 + rand(i, 1) * 0.3;
		const rr = 50 + Math.sqrt(i) * 12 + rand(i, 2) * 10;
		let x = CX + Math.cos(a) * rr * 1.55;
		let y = CY + Math.sin(a) * rr * 0.92;
		const appear = interpolate(frame, [20 + Math.sqrt(i) * 5, 30 + Math.sqrt(i) * 5], [0, 1], CLAMP);
		if (appear <= 0) continue;
		// 抖动 & 下坠
		const fall = shake * (rand(i, 5) * 14) * Math.sin(frame * 0.9 + i);
		x += fall;
		y += fall * 0.6 + shake * rand(i, 6) * 18;
		const parent = i < 6 ? -1 : Math.floor(i * (0.55 + rand(i, 3) * 0.3));
		if (parent < 0) {
			edges.push(<line key={'e' + i} x1={CX} y1={CY} x2={x} y2={y} stroke={C.gold} strokeOpacity={0.35 * appear} strokeWidth={1.2} />);
		} else {
			const pa = parent * 2.39996 + rand(parent, 1) * 0.3;
			const pr = 50 + Math.sqrt(parent) * 12 + rand(parent, 2) * 10;
			edges.push(
				<line
					key={'e' + i}
					x1={CX + Math.cos(pa) * pr * 1.55}
					y1={CY + Math.sin(pa) * pr * 0.92}
					x2={x}
					y2={y}
					stroke={red > 0.5 && rand(i, 7) > 0.4 ? C.red : C.gold}
					strokeOpacity={0.16 * appear * (red > 0 && rand(i, 8) > 0.5 ? 1 - red * 0.8 : 1)}
					strokeWidth={1}
				/>,
			);
		}
		nodes.push(<circle key={'n' + i} cx={x} cy={y} r={1.8 + rand(i, 4) * 2.2} fill={red > 0.3 && rand(i, 7) > 0.4 ? C.red : C.white} opacity={appear * 0.8} />);
	}
	return (
		<svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: fadeOut}}>
			<defs>
				<filter id="g8">
					<feGaussianBlur stdDeviation="14" />
				</filter>
			</defs>
			{edges}
			{nodes}
			<circle cx={CX} cy={CY} r={70} fill={C.gold} opacity={0.35} filter="url(#g8)" />
			<circle cx={CX} cy={CY} r={44} fill="#0B0A0E" stroke={C.gold} strokeWidth={3} />
			<text x={CX} y={CY + 11} textAnchor="middle" fill={C.gold} fontFamily={MONO} fontWeight={700} fontSize={30}>
				RH
			</text>
		</svg>
	);
};

const Count = () => {
	const frame = useCurrentFrame();
	const v = Math.round(interpolate(frame, [30, 200], [0, 1000], {...CLAMP, easing: EASE_OUT}));
	return (
		<div
			style={{
				position: 'absolute',
				left: 120,
				top: 110,
				fontFamily: MONO,
				color: C.white,
				opacity: interpolate(frame, [20, 40, 320, 340], [0, 1, 1, 0], CLAMP),
			}}
		>
			<div style={{fontSize: 20, letterSpacing: 6, color: C.muted}}>「假设 RH 成立」的结论</div>
			<div style={{fontSize: 76, fontWeight: 700, fontVariantNumeric: 'tabular-nums'}}>
				{v.toLocaleString('en-US')}
				{v >= 1000 ? '+' : ''}
			</div>
		</div>
	);
};

const Prize = () => {
	const frame = useCurrentFrame();
	const a = interpolate(frame, [330, 355], [0, 1], {...CLAMP, easing: EASE_OUT});
	return (
		<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: a, scale: 0.9 + 0.1 * a}}>
			<div style={{fontFamily: MONO, fontSize: 168, fontWeight: 700, color: C.gold, letterSpacing: 4, textShadow: '0 0 60px rgba(233,195,123,.35)', marginTop: -120}}>
				$1,000,000
			</div>
			<div style={{fontFamily: SERIF, fontSize: 36, color: C.white, marginTop: 10, letterSpacing: 6}}>克雷数学研究所 · 千禧年七大难题</div>
		</AbsoluteFill>
	);
};

const StakesInner = () => {
	const {fps} = useVideoConfig();
	return (
		<>
			<AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #15111C 0%, #07080B 70%)'}} />
			<Network />
			<Count />
			<Prize />
			<Track name="字幕">
				<Sub name="字幕 1" durationInFrames={3.2 * fps}>
					它为什么这么重要？
				</Sub>
				<Sub name="字幕 2" from={3.4 * fps} durationInFrames={4 * fps}>
					上千条数学结论，都以「*假设它成立*」为前提
				</Sub>
				<Sub name="字幕 3" from={7.5 * fps} durationInFrames={3.3 * fps}>
					它要是错的，这一整片都会~塌掉~
				</Sub>
				<Sub name="字幕 4" from={11 * fps} durationInFrames={3 * fps}>
					证明它，能拿 *100 万美元*
				</Sub>
			</Track>
		</>
	);
};

export const S08Stakes = Interactive.create({
	Component: StakesInner,
	layout: 'absolute-fill',
	schema: {...Interactive.backgroundSchema},
});
