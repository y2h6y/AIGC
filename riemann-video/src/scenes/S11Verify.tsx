import {AbsoluteFill, Interactive, interpolate, Track, useCurrentFrame, useVideoConfig} from 'remotion';
import {Sub} from '../components/Sub';
import {C, CLAMP, EASE_OUT, MONO, SERIF} from '../theme';

const CHECKS = [
	'lake build  →  175,187 个文件全部编译通过',
	'只依赖 Lean 的 3 条标准数学公理',
	'3 个独立编写的验证内核，全量复核',
	'Lean & Mathlib 社区联合声明：表述确为黎曼猜想',
];

const Terminal = () => {
	const frame = useCurrentFrame();
	const exit = interpolate(frame, [228, 246], [1, 0], CLAMP);
	return (
		<div
			style={{
				position: 'absolute',
				left: 220,
				top: 190,
				width: 1480,
				padding: '40px 50px',
				borderRadius: 18,
				background: '#0C0F0D',
				border: '1px solid rgba(123,216,143,.25)',
				boxShadow: '0 40px 120px rgba(0,0,0,.6)',
				fontFamily: MONO,
				fontSize: 34,
				color: C.white,
				opacity: exit * interpolate(frame, [0, 14], [0, 1], CLAMP),
			}}
		>
			<div style={{display: 'flex', gap: 10, marginBottom: 30}}>
				{['#FF5F57', '#FEBC2E', '#28C840'].map((c) => (
					<div key={c} style={{width: 14, height: 14, borderRadius: 7, background: c}} />
				))}
			</div>
			{CHECKS.map((t, i) => {
				const at = 30 + i * 42;
				const a = interpolate(frame, [at, at + 12], [0, 1], {...CLAMP, easing: EASE_OUT});
				const tick = interpolate(frame, [at + 22, at + 28], [0, 1], CLAMP);
				return (
					<div key={t} style={{display: 'flex', gap: 26, alignItems: 'center', margin: '22px 0', opacity: a, translate: `${(1 - a) * 30}px 0`}}>
						<span style={{color: tick > 0.5 ? C.green : C.muted, width: 40, fontWeight: 700}}>{tick > 0.5 ? '✓' : '…'}</span>
						<span style={{fontFamily: SERIF, fontSize: 36}}>{t}</span>
					</div>
				);
			})}
			<div style={{marginTop: 30, color: C.green, fontSize: 30, opacity: interpolate(frame, [210, 220], [0, 1], CLAMP)}}>
				no errors · 0 sorry
			</div>
		</div>
	);
};

const Quote = () => {
	const frame = useCurrentFrame();
	const a = interpolate(frame, [250, 275], [0, 1], {...CLAMP, easing: EASE_OUT});
	const pct = interpolate(frame, [262, 330], [0, 98], {...CLAMP, easing: EASE_OUT});
	return (
		<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: a}}>
			<div style={{fontFamily: MONO, fontSize: 190, fontWeight: 700, color: C.green, fontVariantNumeric: 'tabular-nums', marginTop: -140}}>{pct.toFixed(0)}%</div>
			<div style={{fontFamily: SERIF, fontSize: 52, fontWeight: 900, color: C.white, marginTop: 4}}>“我有 98% 或 99% 的把握，它是对的。”</div>
			<div style={{fontFamily: SERIF, fontSize: 30, color: C.muted, marginTop: 24}}>—— 詹姆斯 · 梅纳德，2022 年菲尔兹奖得主</div>
		</AbsoluteFill>
	);
};

const VerifyInner = () => {
	const {fps} = useVideoConfig();
	return (
		<>
			<AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, #0F1712 0%, #07080B 75%)'}} />
			<Terminal />
			<Quote />
			<Track name="字幕">
				<Sub name="字幕 1" durationInFrames={3.6 * fps}>
					它是用 *Lean* 写的——一种能逐行检查推理的语言
				</Sub>
				<Sub name="字幕 2" from={3.8 * fps} durationInFrames={3.9 * fps}>
					机器一行一行核对下来，*没有找到漏洞*
				</Sub>
			</Track>
		</>
	);
};

export const S11Verify = Interactive.create({
	Component: VerifyInner,
	layout: 'absolute-fill',
	schema: {...Interactive.backgroundSchema},
});
