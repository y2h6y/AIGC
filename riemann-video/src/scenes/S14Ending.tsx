import {AbsoluteFill, Interactive, interpolate, Track, useCurrentFrame, useVideoConfig} from 'remotion';
import {Stars} from '../components/Fx';
import {Sub} from '../components/Sub';
import {ZETA_ZEROS} from '../data/math';
import {C, CLAMP, EASE_OUT, MONO, SERIF} from '../theme';

const ridge = (seed: number, base: number, amp: number) => {
	const pts = ['M 0 1080'];
	for (let x = 0; x <= 1920; x += 20) {
		const y = base - amp * (0.55 * Math.sin(x / 260 + seed) + 0.3 * Math.sin(x / 97 + seed * 2) + 0.15 * Math.sin(x / 41 + seed * 3)) - (x > 760 && x < 1160 ? (200 - Math.abs(960 - x)) * (amp / 160) : 0);
		pts.push(`L ${x} ${y.toFixed(1)}`);
	}
	pts.push('L 1920 1080 Z');
	return pts.join(' ');
};

const Landscape = () => {
	const frame = useCurrentFrame();
	const dawn = interpolate(frame, [0, 200], [0, 1], CLAMP);
	const drift = frame * 0.15;
	return (
		<>
			<AbsoluteFill
				style={{
					background: `radial-gradient(ellipse at 50% ${78 - dawn * 8}%, rgba(233,170,100,${0.15 + 0.45 * dawn}) 0%, rgba(80,50,40,${0.25 * dawn}) 35%, rgba(0,0,0,0) 65%), linear-gradient(180deg, #05070F 0%, #0D1020 60%, #1D1622 100%)`,
				}}
			/>
			<Stars count={150} seed={21} opacity={1 - dawn * 0.6} />
			{/* 天上的临界线与零点：在山后升起 */}
			<svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
				<defs>
					<filter id="g14">
						<feGaussianBlur stdDeviation="6" />
					</filter>
				</defs>
				<line x1={960} y1={0} x2={960} y2={760} stroke={C.gold} strokeWidth={2} opacity={0.5 * dawn} />
				{ZETA_ZEROS.slice(0, 40).map((g, i) => (
					<circle key={i} cx={960} cy={760 - g * 6 - drift} r={3} fill="#fff" opacity={dawn * 0.7} />
				))}
			</svg>
			<svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
				<path d={ridge(1.3, 860, 90)} fill="#141019" transform={`translate(${-drift * 0.3} 0)`} />
				<path d={ridge(4.1, 930, 70)} fill="#0D0B11" />
				<path d={ridge(2.2, 1000, 50)} fill="#060508" />
			</svg>
		</>
	);
};

const EndCard = () => {
	const frame = useCurrentFrame();
	const a = interpolate(frame, [330, 360], [0, 1], {...CLAMP, easing: EASE_OUT});
	return (
		<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: a}}>
			<div style={{position: 'absolute', inset: 0, background: 'rgba(5,6,10,.72)'}} />
			<div style={{fontFamily: SERIF, fontSize: 120, fontWeight: 900, color: C.white, letterSpacing: 12, marginTop: -80}}>黎曼猜想</div>
			<div style={{fontFamily: MONO, fontSize: 24, letterSpacing: 10, color: C.gold, marginTop: 12}}>1859 — 2026</div>
			<div style={{fontFamily: SERIF, fontSize: 24, color: C.muted, marginTop: 70, textAlign: 'center', lineHeight: 1.8}}>
				截至 2026 年 11 月，形式化证明已通过 Lean 核验，人类数学界仍在审读
				<br />
				资料：科技日报 · 中国青年报 · 科普中国 · Science（2026.11）
			</div>
		</AbsoluteFill>
	);
};

const EndingInner = () => {
	const {fps} = useVideoConfig();
	return (
		<>
			<Landscape />
			<Track name="正文">
				<Sub name="引言" durationInFrames={5 * fps} style={{bottom: 'auto', top: 300, fontSize: 60, fontWeight: 900, lineHeight: 1.5}}>
					{'“数学家的目标不只是*登顶*，\n更要看见*山后的风景*。”'}
				</Sub>
				<Sub
					name="提问"
					from={5.4 * fps}
					durationInFrames={5.4 * fps}
					style={{bottom: 'auto', top: 330, fontSize: 70, fontWeight: 900}}
				>
					{'如果 ~AI~ 能证明一切，\n你还会想学数学吗？'}
				</Sub>
			</Track>
			<Track name="署名">
				<Sub name="引言署名" from={1.2 * fps} durationInFrames={3.8 * fps} style={{bottom: 'auto', top: 520, fontSize: 28, fontWeight: 400, color: C.muted}}>
					—— 徐文强，清华大学丘成桐数学科学中心
				</Sub>
				<Sub name="评论引导" from={7 * fps} durationInFrames={3.8 * fps} style={{bottom: 'auto', top: 560, fontSize: 30, fontWeight: 400, color: C.muted}}>
					评论区聊聊
				</Sub>
			</Track>
			<EndCard />
		</>
	);
};

export const S14Ending = Interactive.create({
	Component: EndingInner,
	layout: 'absolute-fill',
	schema: {...Interactive.backgroundSchema},
});
