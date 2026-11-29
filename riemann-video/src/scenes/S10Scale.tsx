import {AbsoluteFill, Interactive, interpolate, Track, useCurrentFrame, useVideoConfig} from 'remotion';
import {Sub} from '../components/Sub';
import {C, CLAMP, EASE_IN_OUT, EASE_OUT, MONO, SERIF} from '../theme';

const BG = '#F1EFEA';
const INK = '#16171B';

/** Part A：代码量对比（Mathlib4 ≈ 210 万行 vs 本证明 ≈ 1740 万行） */
const Bars = () => {
	const frame = useCurrentFrame();
	const exit = interpolate(frame, [215, 235], [1, 0], CLAMP);
	const unit = 120; // 每 100 万行 = 120px → 210 万 = 252px；1740 万 = 2088px（超出画面，镜头跟着走）
	const g1 = interpolate(frame, [20, 50], [0, 2.1], {...CLAMP, easing: EASE_OUT});
	const g2 = interpolate(frame, [80, 170], [0, 17.4], {...CLAMP, easing: EASE_IN_OUT});
	const camX = interpolate(g2, [10, 17.4], [0, 788], CLAMP);
	return (
		<AbsoluteFill style={{opacity: exit}}>
			<div style={{position: 'absolute', left: 0, top: 0, width: 4000, height: 1080, translate: `${-camX}px 0`}}>
				<div style={{position: 'absolute', left: 160, top: 260, fontFamily: SERIF, fontSize: 32, color: INK}}>
					Mathlib4 <span style={{color: '#777', fontSize: 26}}>全球数学家多年共建的数学库</span>
				</div>
				<div style={{position: 'absolute', left: 160, top: 316, height: 90, width: g1 * unit, background: INK, borderRadius: 6}} />
				<div style={{position: 'absolute', left: 180 + g1 * unit, top: 336, fontFamily: MONO, fontSize: 40, color: INK, fontWeight: 700}}>
					{(g1 * 100).toFixed(0)} 万行
				</div>

				<div style={{position: 'absolute', left: 160, top: 500, fontFamily: SERIF, fontSize: 32, color: INK, opacity: interpolate(frame, [70, 85], [0, 1], CLAMP)}}>
					这一份证明
				</div>
				<div style={{position: 'absolute', left: 160, top: 556, height: 90, width: g2 * unit, background: C.ai, borderRadius: 6}} />
				<div style={{position: 'absolute', left: 180 + g2 * unit, top: 576, fontFamily: MONO, fontSize: 40, color: C.ai, fontWeight: 700}}>
					{(g2 * 100).toFixed(0)} 万行
				</div>
				{/* 8 个 Mathlib 刻度 */}
				{Array.from({length: 8}, (_, i) => (
					<div
						key={i}
						style={{
							position: 'absolute',
							left: 160 + (i + 1) * 2.1 * unit - 2,
							top: 548,
							width: 3,
							height: 106,
							background: BG,
							opacity: interpolate(frame, [175 + i * 3, 180 + i * 3], [0, 0.9], CLAMP),
						}}
					/>
				))}
			</div>
			<div
				style={{
					position: 'absolute',
					right: 140,
					top: 140,
					fontFamily: MONO,
					fontSize: 150,
					fontWeight: 700,
					color: C.ai,
					opacity: interpolate(frame, [178, 192], [0, 1], CLAMP),
					scale: interpolate(frame, [178, 192], [1.4, 1], {...CLAMP, easing: EASE_OUT}),
				}}
			>
				×8
			</div>
		</AbsoluteFill>
	);
};

/** Part B：页数塔（《数学年刊》1884 至今 ≈ 16 万页 vs 本证明文字版 > 25 万页） */
const Towers = () => {
	const frame = useCurrentFrame();
	const f = frame - 230;
	const enter = interpolate(f, [0, 20], [0, 1], CLAMP);
	const h1 = interpolate(f, [10, 70], [0, 160], {...CLAMP, easing: EASE_OUT});
	const h2 = interpolate(f, [80, 170], [0, 250], {...CLAMP, easing: EASE_IN_OUT});
	const px = 2.7; // 每千页 2.7px
	const sheet = (h: number, x: number, color: string, key: string) => {
		const lines = [];
		for (let y = 0; y < h * px; y += 9) lines.push(<div key={key + y} style={{position: 'absolute', left: 0, right: 0, bottom: y, height: 1, background: 'rgba(0,0,0,.08)'}} />);
		return (
			<div style={{position: 'absolute', left: x, bottom: 170, width: 300, height: h * px, background: color, borderRadius: 4, overflow: 'hidden', boxShadow: '0 20px 40px rgba(0,0,0,.12)'}}>
				{lines}
			</div>
		);
	};
	return (
		<AbsoluteFill style={{opacity: enter}}>
			{sheet(h1, 520, '#FFFFFF', 'a')}
			{sheet(h2, 1100, '#FBE3D6', 'b')}
			<div style={{position: 'absolute', left: 440, width: 460, bottom: 90, textAlign: 'center', fontFamily: SERIF, fontSize: 28, color: INK}}>
				《数学年刊》1884 年至今全部论文
			</div>
			<div style={{position: 'absolute', left: 520, width: 300, bottom: 180 + h1 * px, textAlign: 'center', fontFamily: MONO, fontSize: 44, fontWeight: 700, color: INK}}>
				{Math.round(h1)}k 页
			</div>
			<div style={{position: 'absolute', left: 1020, width: 460, bottom: 90, textAlign: 'center', fontFamily: SERIF, fontSize: 28, color: C.ai}}>
				这份证明写成文字
			</div>
			<div style={{position: 'absolute', left: 1100, width: 300, bottom: 180 + h2 * px, textAlign: 'center', fontFamily: MONO, fontSize: 44, fontWeight: 700, color: C.ai}}>
				{Math.round(h2)}k+ 页
			</div>
		</AbsoluteFill>
	);
};

const ScaleInner = () => {
	const {fps} = useVideoConfig();
	return (
		<>
			<AbsoluteFill style={{backgroundColor: BG}} />
			<Bars />
			<Towers />
			<Track name="字幕">
				<Sub name="字幕 1" durationInFrames={3.6 * fps} style={{color: INK, textShadow: 'none', bottom: 70}}>
					这份证明有多长？
				</Sub>
				<Sub name="字幕 2" from={3.8 * fps} durationInFrames={3.6 * fps} style={{color: INK, textShadow: 'none', bottom: 70}}>
					是全世界数学家合力搭建的数学库的 ~8 倍~
				</Sub>
				<Sub name="字幕 3" from={7.7 * fps} durationInFrames={3.9 * fps} style={{color: INK, textShadow: 'none', bottom: 30, fontSize: 40}}>
					要是展开成人能读的文字：~超过 25 万页~
				</Sub>
				<Sub name="字幕 4" from={11.8 * fps} durationInFrames={4.2 * fps} style={{color: INK, textShadow: 'none', bottom: 30, fontSize: 40}}>
					比顶级期刊 140 多年发过的论文加起来还多
				</Sub>
			</Track>
		</>
	);
};

export const S10Scale = Interactive.create({
	Component: ScaleInner,
	layout: 'absolute-fill',
	schema: {...Interactive.backgroundSchema},
});
