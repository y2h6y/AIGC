import {AbsoluteFill, Interactive, interpolate, Track, useCurrentFrame, useVideoConfig} from 'remotion';
import {Sub} from '../components/Sub';
import {C, CLAMP, EASE_IN_OUT, EASE_OUT, MONO, SERIF} from '../theme';

const MILESTONES = [
	{year: 1859, who: '黎曼', what: '提出猜想', ai: false},
	{year: 1914, who: '哈代', what: '线上有无穷多个零点', ai: false},
	{year: 1942, who: '塞尔伯格', what: '一定比例的零点在线上', ai: false},
	{year: 1974, who: '莱文森', what: '至少 1/3 在线上', ai: false},
	{year: 1989, who: '康瑞', what: '至少 2/5 在线上', ai: false},
	{year: 2026, who: 'Alpöge + Claude', what: '全部在线上（待人类读懂）', ai: true},
];

const PX_PER_YEAR = 34;
const START = 1855;
const TRACK_Y = 640;

const Relay = () => {
	const frame = useCurrentFrame();
	// 镜头沿时间轴从 1859 走到 2026
	const year = interpolate(frame, [20, 330], [1859, 2026], {...CLAMP, easing: EASE_IN_OUT});
	const camX = (year - START) * PX_PER_YEAR - 960 + 200;
	const X = (y: number) => (y - START) * PX_PER_YEAR - camX;
	const runnerX = X(year);
	return (
		<svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
			<defs>
				<linearGradient id="trk" x1="0" x2="1">
					<stop offset="0" stopColor={C.gold} />
					<stop offset="0.92" stopColor={C.gold} />
					<stop offset="1" stopColor={C.ai} />
				</linearGradient>
				<filter id="g13">
					<feGaussianBlur stdDeviation="6" />
				</filter>
			</defs>
			<line x1={X(1859)} y1={TRACK_Y} x2={X(2026)} y2={TRACK_Y} stroke="rgba(255,255,255,.14)" strokeWidth={4} />
			<line x1={X(1859)} y1={TRACK_Y} x2={runnerX} y2={TRACK_Y} stroke={year > 2020 ? 'url(#trk)' : C.gold} strokeWidth={5} />
			{/* 最后一小段：橙色 */}
			<line x1={X(2020)} y1={TRACK_Y} x2={Math.max(X(2020), Math.min(runnerX, X(2026)))} y2={TRACK_Y} stroke={C.ai} strokeWidth={7} />
			{Array.from({length: 18}, (_, i) => 1860 + i * 10).map((y) => (
				<text key={y} x={X(y)} y={TRACK_Y + 46} fill="rgba(255,255,255,.25)" fontFamily={MONO} fontSize={18} textAnchor="middle">
					{y}
				</text>
			))}
			{MILESTONES.map((m, i) => {
				const reached = interpolate(year, [m.year - 4, m.year], [0, 1], CLAMP);
				const up = i % 2 === 0;
				const color = m.ai ? C.ai : C.gold;
				return (
					<g key={m.year} opacity={reached}>
						<circle cx={X(m.year)} cy={TRACK_Y} r={18} fill={color} opacity={0.4} filter="url(#g13)" />
						<circle cx={X(m.year)} cy={TRACK_Y} r={8} fill={color} />
						<line x1={X(m.year)} y1={TRACK_Y} x2={X(m.year)} y2={up ? TRACK_Y - 120 : TRACK_Y + 90} stroke={color} strokeOpacity={0.5} strokeWidth={1.5} />
						<text x={X(m.year)} y={up ? TRACK_Y - 200 : TRACK_Y + 136} fill={color} fontFamily={MONO} fontSize={34} fontWeight={700} textAnchor="middle">
							{m.year}
						</text>
						<text x={X(m.year)} y={up ? TRACK_Y - 158 : TRACK_Y + 178} fill={C.white} fontFamily={SERIF} fontSize={30} fontWeight={700} textAnchor="middle">
							{m.who}
						</text>
						<text x={X(m.year)} y={up ? TRACK_Y - 126 : TRACK_Y + 214} fill={C.muted} fontFamily={SERIF} fontSize={24} textAnchor="middle">
							{m.what}
						</text>
					</g>
				);
			})}
			<circle cx={runnerX} cy={TRACK_Y} r={11} fill="#fff" />
		</svg>
	);
};

const QuoteCard = () => {
	const frame = useCurrentFrame();
	const a = interpolate(frame, [118, 140], [0, 1], {...CLAMP, easing: EASE_OUT});
	const out = interpolate(frame, [250, 265], [1, 0], CLAMP);
	return (
		<div
			style={{
				position: 'absolute',
				left: 0,
				right: 0,
				top: 150,
				textAlign: 'center',
				fontFamily: SERIF,
				color: C.white,
				opacity: a * out,
			}}
		>
			<div style={{fontSize: 64, fontWeight: 900}}>
				“AI 更像是跑完了<span style={{color: C.ai}}>最后一小段</span>赛程。”
			</div>
			<div style={{fontSize: 28, color: C.muted, marginTop: 16}}>—— 詹姆斯 · 梅纳德</div>
		</div>
	);
};

const RelayInner = () => {
	const {fps} = useVideoConfig();
	return (
		<>
			<AbsoluteFill style={{background: 'linear-gradient(180deg, #0B0A0F 0%, #1A120C 70%, #2A1A0E 100%)'}} />
			<Relay />
			<QuoteCard />
			<Track name="字幕">
				<Sub name="字幕 1" durationInFrames={3.8 * fps}>
					那 AI 是不是比数学家更厉害了？梅纳德说了句很清醒的话：
				</Sub>
				<Sub name="字幕 2" from={8.9 * fps} durationInFrames={3.6 * fps}>
					前面 167 年的长跑，是一代代*数学家*跑下来的
				</Sub>
				<Sub name="字幕 3" from={12.7 * fps} durationInFrames={3.3 * fps}>
					而且现在，机器核对完了，*人类还没读懂*
				</Sub>
			</Track>
		</>
	);
};

export const S13Relay = Interactive.create({
	Component: RelayInner,
	layout: 'absolute-fill',
	schema: {...Interactive.backgroundSchema},
});
