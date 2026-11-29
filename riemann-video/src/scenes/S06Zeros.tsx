import {AbsoluteFill, Interactive, interpolate, Track, useCurrentFrame, useVideoConfig} from 'remotion';
import {Stars} from '../components/Fx';
import {Sub} from '../components/Sub';
import {ZETA_ZEROS} from '../data/math';
import {C, CLAMP, EASE_IN_OUT, EASE_OUT, MONO, SERIF} from '../theme';

const X0 = 960; // Re = 0 的屏幕位置会随镜头变，这里定义 Re=1/2 在屏幕中央
const UNIT = 520; // Re 方向 1 个单位 = 520px

const Plane = () => {
	const frame = useCurrentFrame();
	// 镜头：先看低处的零点（每单位虚部 18px），再向上飞越 300 个零点
	const fly = interpolate(frame, [200, 300], [0, 1], {...CLAMP, easing: EASE_IN_OUT});
	const scaleY = interpolate(fly, [0, 1], [17, 1.6]);
	const baseY = 960;
	const Y = (im: number) => baseY - im * scaleY;
	const xRe = (re: number) => X0 + (re - 0.5) * UNIT;
	const intro = interpolate(frame, [0, 30], [0, 1], {...CLAMP, easing: EASE_OUT});
	const finalGlow = interpolate(frame, [305, 340], [0, 1], CLAMP);

	return (
		<svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
			<defs>
				<filter id="g6">
					<feGaussianBlur stdDeviation="7" />
				</filter>
				<linearGradient id="strip" x1="0" x2="1">
					<stop offset="0" stopColor="#3E5BA8" stopOpacity="0" />
					<stop offset="0.5" stopColor="#3E5BA8" stopOpacity="0.22" />
					<stop offset="1" stopColor="#3E5BA8" stopOpacity="0" />
				</linearGradient>
			</defs>
			{/* 临界带 0 < Re < 1 */}
			<rect x={xRe(0)} y={0} width={UNIT} height={1080} fill="url(#strip)" opacity={intro} />
			<line x1={xRe(0)} y1={0} x2={xRe(0)} y2={1080} stroke="rgba(255,255,255,.18)" strokeDasharray="6 10" opacity={intro} />
			<line x1={xRe(1)} y1={0} x2={xRe(1)} y2={1080} stroke="rgba(255,255,255,.18)" strokeDasharray="6 10" opacity={intro} />
			<text x={xRe(0) - 14} y={1040} fill={C.muted} fontFamily={MONO} fontSize={20} textAnchor="end" opacity={intro}>
				Re = 0
			</text>
			<text x={xRe(1) + 14} y={1040} fill={C.muted} fontFamily={MONO} fontSize={20} opacity={intro}>
				Re = 1
			</text>
			{/* 临界线 */}
			<line x1={xRe(0.5)} y1={0} x2={xRe(0.5)} y2={1080} stroke={C.gold} strokeWidth={10 + finalGlow * 14} opacity={0.3 + finalGlow * 0.3} filter="url(#g6)" />
			<line x1={xRe(0.5)} y1={0} x2={xRe(0.5)} y2={1080} stroke={C.gold} strokeWidth={2.5} opacity={intro} />
			{ZETA_ZEROS.map((g, i) => {
				const y = Y(g);
				if (y < -30 || y > 1110) return null;
				const appearAt = i < 8 ? 100 + i * 12 : 205 + i * 0.25;
				const t = interpolate(frame, [appearAt, appearAt + 10], [0, 1], {...CLAMP, easing: EASE_OUT});
				const label = i < 8 && fly < 0.15;
				return (
					<g key={i} opacity={t}>
						<circle cx={xRe(0.5)} cy={y} r={i < 8 ? 16 : 7} fill={C.gold} opacity={i < 8 ? 0.35 : 0.12} filter="url(#g6)" />
						<circle cx={xRe(0.5)} cy={y} r={i < 8 ? 6 : 2.6} fill="#fff" />
						{label ? (
							<text x={xRe(0.5) + 26} y={y + 7} fill={C.white} fontFamily={MONO} fontSize={20} opacity={0.75}>
								½ + {g.toFixed(4)}… i
							</text>
						) : null}
					</g>
				);
			})}
		</svg>
	);
};

const Verified = () => {
	const frame = useCurrentFrame();
	const n = interpolate(frame, [212, 300], [0, 1], {...CLAMP, easing: EASE_IN_OUT});
	const value = Math.round(Math.pow(10, 13 * n));
	return (
		<div
			style={{
				position: 'absolute',
				left: 140,
				top: 150,
				fontFamily: MONO,
				color: C.white,
				opacity: interpolate(frame, [205, 220, 300, 320], [0, 1, 1, 0], CLAMP),
			}}
		>
			<div style={{fontSize: 20, letterSpacing: 6, color: C.muted}}>ZEROS CHECKED ON THE LINE</div>
			<div style={{fontSize: 72, fontWeight: 700, fontVariantNumeric: 'tabular-nums'}}>{value.toLocaleString('en-US')}</div>
			<div style={{fontSize: 22, color: C.green, marginTop: 6}}>例外：0</div>
		</div>
	);
};

const Statement = () => {
	const frame = useCurrentFrame();
	const a = interpolate(frame, [318, 345], [0, 1], {...CLAMP, easing: EASE_OUT});
	return (
		<div
			style={{
				position: 'absolute',
				left: 120,
				top: 330,
				width: 640,
				fontFamily: SERIF,
				color: C.white,
				opacity: a,
				translate: `${(1 - a) * -40}px 0`,
			}}
		>
			<div style={{fontFamily: MONO, fontSize: 22, letterSpacing: 8, color: C.gold}}>黎曼猜想</div>
			<div style={{fontSize: 62, fontWeight: 900, lineHeight: 1.35, marginTop: 18}}>
				ζ 函数所有的非平凡零点，
				<br />
				都落在
				<span style={{color: C.gold}}>这一条线</span>上。
			</div>
			<div style={{fontFamily: MONO, fontSize: 30, color: C.muted, marginTop: 26}}>Re(s) = 1/2</div>
		</div>
	);
};

const ZerosInner = () => {
	const {fps} = useVideoConfig();
	return (
		<>
			<AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, #0E1630 0%, #060A16 70%)'}} />
			<Stars count={180} seed={11} opacity={0.8} />
			<Plane />
			<Verified />
			<Statement />
			<Track name="字幕">
				<Sub name="字幕 1" durationInFrames={3.2 * fps}>
					ζ 函数有一些特殊的点，叫*零点*
				</Sub>
				<Sub name="字幕 2" from={3.3 * fps} durationInFrames={3.4 * fps}>
					算出来的前几个，全都排在*同一条直线*上
				</Sub>
				<Sub name="字幕 3" from={6.8 * fps} durationInFrames={3.4 * fps}>
					后来计算机验证了*十万亿个*，没有一个例外
				</Sub>
				<Sub name="字幕 4" from={10.6 * fps} durationInFrames={5.4 * fps}>
					可「算了十万亿个」，不等于「证明了全部」
				</Sub>
			</Track>
		</>
	);
};

export const S06Zeros = Interactive.create({
	Component: ZerosInner,
	layout: 'absolute-fill',
	schema: {...Interactive.backgroundSchema},
});
