import {AbsoluteFill, Interactive, interpolate, Track, useCurrentFrame, useVideoConfig} from 'remotion';
import {Sub} from '../components/Sub';
import {C, CLAMP, EASE_OUT, GARAMOND, MONO, SERIF} from '../theme';

const PAPER = '#E7DAC0';
const INK = '#3A2C1C';

/** 手稿纸张：纹理 + 折痕 + 暗角 */
const Parchment = () => (
	<>
		<AbsoluteFill style={{background: `radial-gradient(ellipse at 45% 40%, #F1E6CE 0%, ${PAPER} 55%, #BFA57C 120%)`}} />
		<svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: 0.35, mixBlendMode: 'multiply'}}>
			<filter id="paperfx">
				<feTurbulence type="fractalNoise" baseFrequency="0.012 0.04" numOctaves={4} seed={7} />
				<feColorMatrix type="matrix" values="0 0 0 0 0.55  0 0 0 0 0.42  0 0 0 0 0.25  0 0 0 0.6 0" />
			</filter>
			<rect width="100%" height="100%" filter="url(#paperfx)" />
			<line x1={960} y1={0} x2={960} y2={1080} stroke="#8A6E45" strokeWidth={1.5} opacity={0.35} />
		</svg>
	</>
);

const Manuscript = () => {
	const frame = useCurrentFrame();
	const a = (d: number, len = 24) => interpolate(frame, [d, d + len], [0, 1], {...CLAMP, easing: EASE_OUT});
	// 镜头缓慢推近
	const zoom = interpolate(frame, [0, 390], [1, 1.08], CLAMP);
	return (
		<AbsoluteFill style={{scale: zoom, color: INK}}>
			<div style={{position: 'absolute', left: 150, top: 120, fontFamily: SERIF, fontWeight: 900, fontSize: 210, opacity: a(0, 30) * 0.9, letterSpacing: 6}}>
				1859
			</div>
			<div style={{position: 'absolute', left: 160, top: 370, width: 680, fontFamily: GARAMOND, fontSize: 40, lineHeight: 1.35, opacity: a(14)}}>
				Ueber die Anzahl der Primzahlen unter einer gegebenen Grösse.
			</div>
			<div style={{position: 'absolute', left: 160, top: 500, fontFamily: SERIF, fontSize: 28, opacity: a(26) * 0.8}}>
				《论小于给定数值的素数个数》· 黎曼，33 岁
			</div>

			{/* 右页：ζ 与素数的桥梁（欧拉乘积） */}
			<div style={{position: 'absolute', left: 1060, top: 210, fontFamily: GARAMOND, fontSize: 64, opacity: a(100, 30)}}>
				ζ(s) = Σ <span style={{fontSize: 44}}>1/n</span>
				<sup style={{fontSize: 30}}>s</sup>
			</div>
			<div style={{position: 'absolute', left: 1060, top: 320, fontFamily: GARAMOND, fontSize: 64, opacity: a(130, 30)}}>
				= Π <span style={{fontSize: 44}}>1/(1 − p</span>
				<sup style={{fontSize: 30}}>−s</sup>
				<span style={{fontSize: 44}}>)</span>
			</div>
			<div style={{position: 'absolute', left: 1068, top: 430, fontFamily: SERIF, fontSize: 26, opacity: a(150) * 0.8}}>
				左边是所有整数，右边只有<span style={{color: C.goldDeep, fontWeight: 900}}>素数 p</span>
			</div>
			<svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
				<path
					d="M 1060 520 C 1200 505, 1420 540, 1700 515"
					stroke={INK}
					strokeWidth={2}
					fill="none"
					strokeDasharray={700}
					strokeDashoffset={700 * (1 - a(150, 30))}
					opacity={0.6}
				/>
			</svg>

			{/* 那句名言 */}
			<div style={{position: 'absolute', left: 1060, top: 600, width: 720, fontFamily: GARAMOND, fontSize: 36, lineHeight: 1.4, opacity: a(200, 30)}}>
				„… es ist sehr wahrscheinlich, dass alle Wurzeln reell sind.“
			</div>
			<div style={{position: 'absolute', left: 1060, top: 720, width: 720, fontFamily: SERIF, fontSize: 28, lineHeight: 1.6, opacity: a(225, 30) * 0.85}}>
				“所有的根<span style={{color: C.goldDeep, fontWeight: 900}}>很可能</span>都是实的。
				<br />
				……试了几次没成功，我暂时把证明放到了一边。”
			</div>
			<div
				style={{
					position: 'absolute',
					left: 1050,
					top: 590,
					width: 740,
					height: 240,
					border: `3px solid ${C.ai}`,
					borderRadius: 120,
					opacity: a(300, 14) * 0.85,
					scale: 0.92 + a(300, 14) * 0.08,
					rotate: '-2deg',
				}}
			/>
		</AbsoluteFill>
	);
};

const Y167 = () => {
	const frame = useCurrentFrame();
	return (
		<div
			style={{
				position: 'absolute',
				left: 150,
				top: 640,
				fontFamily: MONO,
				fontSize: 26,
				letterSpacing: 6,
				color: INK,
				opacity: interpolate(frame, [300, 320], [0, 0.7], CLAMP),
			}}
		>
			1859 ────────────────── 2026
		</div>
	);
};

const RiemannInner = () => {
	const {fps} = useVideoConfig();
	return (
		<>
			<Parchment />
			<Manuscript />
			<Y167 />
			<Track name="字幕">
				<Sub name="字幕 1" durationInFrames={3.1 * fps} accent="#9A6A1E" style={{color: INK, textShadow: 'none'}}>
					1859 年，33 岁的黎曼交出了一篇很短的论文
				</Sub>
				<Sub name="字幕 2" from={3.2 * fps} durationInFrames={3.3 * fps} accent="#9A6A1E" style={{color: INK, textShadow: 'none'}}>
					他把*素数*，和一个叫 *ζ 函数*的东西连在了一起
				</Sub>
				<Sub name="字幕 3" from={6.6 * fps} durationInFrames={3.3 * fps} accent="#9A6A1E" style={{color: INK, textShadow: 'none'}}>
					他还顺手写下了一个*猜想*
				</Sub>
				<Sub name="字幕 4" from={10 * fps} durationInFrames={3 * fps} accent="#9A6A1E" style={{color: INK, textShadow: 'none', fontSize: 56, fontWeight: 900}}>
					这一放，就是 ~167 年~
				</Sub>
			</Track>
		</>
	);
};

export const S05Riemann = Interactive.create({
	Component: RiemannInner,
	layout: 'absolute-fill',
	schema: {...Interactive.backgroundSchema},
});
