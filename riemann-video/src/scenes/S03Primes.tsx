import {AbsoluteFill, Interactive, interpolate, Track, useCurrentFrame, useVideoConfig} from 'remotion';
import {Sub} from '../components/Sub';
import {isPrime} from '../data/math';
import {C, CLAMP, EASE_OUT, MONO, SERIF} from '../theme';

const COLS = 20;
const ROWS = 9;
const CELL = 78;
const GX = (1920 - COLS * CELL) / 2;
const GY = 120;

// 每个合数在第几轮被筛掉（被 2/3/5/7 中最小的因数筛）
const sieveRound = (n: number) => {
	if (n === 1) return 0;
	for (const [k, p] of [2, 3, 5, 7, 11, 13].entries()) if (n % p === 0 && n !== p) return k + 1;
	return -1;
};

const Grid = () => {
	const frame = useCurrentFrame();
	const cells = [];
	for (let n = 1; n <= COLS * ROWS; n++) {
		const r = Math.floor((n - 1) / COLS);
		const c = (n - 1) % COLS;
		const appear = interpolate(frame, [(r + c) * 1.4, (r + c) * 1.4 + 14], [0, 1], {...CLAMP, easing: EASE_OUT});
		const round = sieveRound(n);
		const killAt = 50 + Math.max(round, 0) * 16;
		const killed = round >= 0 ? interpolate(frame, [killAt, killAt + 12], [0, 1], CLAMP) : 0;
		const prime = isPrime(n);
		const glow = prime ? interpolate(frame, [160, 180], [0, 1], CLAMP) : 0;
		// 第二段：高亮孪生素数 101/103 与空隙 113→127
		const special = n === 101 || n === 103 || n === 113 || n === 127;
		const pulse = special ? interpolate(frame, [300, 316], [0, 1], CLAMP) : 0;
		cells.push(
			<div
				key={n}
				style={{
					position: 'absolute',
					left: GX + c * CELL,
					top: GY + r * CELL,
					width: CELL,
					height: CELL,
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
					fontFamily: SERIF,
					fontWeight: prime ? 900 : 400,
					fontSize: 30,
					color: prime ? (glow > 0.5 ? C.goldDeep : C.paperInk) : C.paperInk,
					opacity: appear * (1 - killed * 0.86),
					scale: 1 + pulse * 0.25,
				}}
			>
				{prime ? (
					<div
						style={{
							position: 'absolute',
							inset: 10,
							borderRadius: '50%',
							border: `2px solid ${C.goldDeep}`,
							opacity: glow * (special ? 1 : 0.55),
							scale: 0.6 + glow * 0.4,
						}}
					/>
				) : null}
				{n}
				{round >= 0 ? (
					<div
						style={{
							position: 'absolute',
							left: 16,
							right: 16,
							top: '52%',
							height: 2,
							background: C.paperInk,
							opacity: 0.5,
							scale: `${killed} 1`,
							transformOrigin: 'left',
						}}
					/>
				) : null}
			</div>,
		);
	}
	return <>{cells}</>;
};

const SieveLabel = () => {
	const frame = useCurrentFrame();
	const k = Math.min(5, Math.max(0, Math.floor((frame - 66) / 16)));
	const p = [2, 3, 5, 7, 11, 13][k];
	return (
		<div
			style={{
				position: 'absolute',
				right: GX,
				top: 50,
				fontFamily: MONO,
				fontSize: 24,
				letterSpacing: 3,
				color: C.paperInk,
				opacity: interpolate(frame, [56, 66, 160, 172], [0, 0.7, 0.7, 0], CLAMP),
			}}
		>
			划掉 {p} 的倍数
		</div>
	);
};

const Annotations = () => {
	const frame = useCurrentFrame();
	const t = interpolate(frame, [304, 330], [0, 1], {...CLAMP, easing: EASE_OUT});
	const cx = (n: number) => GX + ((n - 1) % COLS) * CELL + CELL / 2;
	const cy = (n: number) => GY + Math.floor((n - 1) / COLS) * CELL + CELL / 2;
	return (
		<svg width={1920} height={1080} style={{position: 'absolute', inset: 0}} opacity={t}>
			<path
				d={`M ${cx(101)} ${cy(101) - 34} Q ${(cx(101) + cx(103)) / 2} ${cy(101) - 70} ${cx(103)} ${cy(103) - 34}`}
				stroke={C.goldDeep}
				strokeWidth={3}
				fill="none"
				strokeDasharray={200}
				strokeDashoffset={200 * (1 - t)}
			/>
			<text x={(cx(101) + cx(103)) / 2} y={cy(101) - 78} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={24} fill={C.goldDeep}>
				挨着
			</text>
			{[113, 127].map((n) => (
				<circle key={n} cx={cx(n)} cy={cy(n)} r={34} stroke={C.ai} strokeWidth={3} fill="none" />
			))}
			{Array.from({length: 13}, (_, i) => 114 + i).map((n) => (
				<rect key={n} x={cx(n) - 30} y={cy(n) + 24} width={60} height={4} fill={C.ai} opacity={0.55} />
			))}
			<text x={960} y={878} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={26} fill={C.ai}>
				113 和 127 之间，连续 13 个都不是素数
			</text>
		</svg>
	);
};

const PrimesInner = () => {
	const {fps} = useVideoConfig();
	return (
		<>
			<AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, #F7F1E5 0%, #E9DFCB 100%)'}} />
			<Grid />
			<SieveLabel />
			<Annotations />
			<Track name="字幕">
				<Sub name="字幕 1" durationInFrames={3.6 * fps} accent="#9A6A1E" style={{color: C.paperInk, textShadow: 'none', bottom: 80}}>
					先认识主角：*素数*——只能被 1 和它自己整除的数
				</Sub>
				<Sub name="字幕 2" from={3.8 * fps} durationInFrames={3.4 * fps} accent="#9A6A1E" style={{color: C.paperInk, textShadow: 'none', bottom: 80}}>
					2、3、5、7、11……它们是所有整数的「原子」
				</Sub>
				<Sub name="字幕 3" from={7.4 * fps} durationInFrames={2.6 * fps} accent="#9A6A1E" style={{color: C.paperInk, textShadow: 'none', bottom: 80}}>
					可它们在数轴上出现得*毫无规律*
				</Sub>
				<Sub name="字幕 4" from={10.1 * fps} durationInFrames={2.9 * fps} accent="#9A6A1E" style={{color: C.paperInk, textShadow: 'none', bottom: 80}}>
					有时紧挨着，有时隔得很远
				</Sub>
			</Track>
		</>
	);
};

export const S03Primes = Interactive.create({
	Component: PrimesInner,
	layout: 'absolute-fill',
	schema: {...Interactive.backgroundSchema},
});
