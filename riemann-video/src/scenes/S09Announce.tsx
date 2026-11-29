import {AbsoluteFill, Interactive, interpolate, Track, useCurrentFrame, useVideoConfig} from 'remotion';
import {Sub} from '../components/Sub';
import {C, CLAMP, EASE_OUT, MONO, SERIF} from '../theme';

const DateStamp = () => {
	const frame = useCurrentFrame();
	const full = '2026.11.20';
	const n = Math.floor(interpolate(frame, [4, 34], [0, full.length], CLAMP));
	return (
		<div style={{position: 'absolute', left: 140, top: 150, fontFamily: MONO, color: C.white}}>
			<div style={{fontSize: 128, fontWeight: 700, letterSpacing: 4, fontVariantNumeric: 'tabular-nums'}}>
				{full.slice(0, n)}
				<span style={{color: C.ai, opacity: Math.floor(frame / 12) % 2 ? 1 : 0}}>▍</span>
			</div>
			<div
				style={{
					fontFamily: SERIF,
					fontSize: 34,
					color: C.muted,
					marginTop: 6,
					opacity: interpolate(frame, [36, 56], [0, 1], CLAMP),
				}}
			>
				深圳 · 黎曼诞辰 200 周年学术研讨会 · 开幕日
			</div>
		</div>
	);
};

const Page = () => {
	const frame = useCurrentFrame();
	const a = interpolate(frame, [100, 125], [0, 1], {...CLAMP, easing: EASE_OUT});
	return (
		<div
			style={{
				position: 'absolute',
				left: 140,
				top: 470,
				width: 820,
				padding: '34px 40px',
				borderRadius: 18,
				background: 'rgba(255,255,255,.04)',
				border: '1px solid rgba(255,255,255,.12)',
				fontFamily: SERIF,
				color: C.white,
				opacity: a,
				translate: `0 ${(1 - a) * 40}px`,
			}}
		>
			<div style={{fontFamily: MONO, fontSize: 18, letterSpacing: 4, color: C.muted}}>个人网站 · 4 页说明</div>
			<div style={{fontSize: 46, fontWeight: 900, marginTop: 14, lineHeight: 1.3}}>A proof of the Riemann Hypothesis</div>
			<div style={{fontSize: 30, marginTop: 14}}>
				Levent Alpöge <span style={{color: C.muted}}>· Anthropic 数学家</span>
			</div>
			<div
				style={{
					fontSize: 30,
					marginTop: 10,
					color: C.ai,
					opacity: interpolate(frame, [228, 245], [0, 1], CLAMP),
				}}
			>
				with Claude
			</div>
		</div>
	);
};

const Archives = () => {
	const frame = useCurrentFrame();
	const items = [];
	for (let i = 0; i < 14; i++) {
		const col = i % 2;
		const row = Math.floor(i / 2);
		const t = interpolate(frame, [130 + i * 5, 145 + i * 5], [0, 1], {...CLAMP, easing: EASE_OUT});
		items.push(
			<div
				key={i}
				style={{
					position: 'absolute',
					left: 1200 + col * 330,
					top: 250 + row * 92,
					width: 300,
					height: 84,
					borderRadius: 12,
					background: 'rgba(232,120,74,.08)',
					border: `1px solid rgba(232,120,74,${0.25 + 0.5 * t})`,
					display: 'flex',
					alignItems: 'center',
					gap: 16,
					padding: '0 20px',
					fontFamily: MONO,
					fontSize: 21,
					color: C.white,
					opacity: t,
					scale: 0.85 + 0.15 * t,
				}}
			>
				<div style={{width: 34, height: 42, borderRadius: 4, background: C.ai, opacity: 0.85}} />
				<div>
					<div>rh.part{String(i + 1).padStart(2, '0')}.zip</div>
					<div style={{fontSize: 15, color: C.muted}}>Lean 4</div>
				</div>
			</div>,
		);
	}
	return <>{items}</>;
};

const AnnounceInner = () => {
	const {fps} = useVideoConfig();
	return (
		<>
			<AbsoluteFill style={{background: 'linear-gradient(135deg, #0A0B10 0%, #120D0B 100%)'}} />
			<DateStamp />
			<Page />
			<Archives />
			<Track name="字幕">
				<Sub name="字幕 1" durationInFrames={3.3 * fps}>
					2026 年 11 月 20 日，黎曼 200 岁生日的纪念会刚开幕
				</Sub>
				<Sub name="字幕 2" from={3.4 * fps} durationInFrames={3.9 * fps}>
					Anthropic 的数学家 *Levent Alpöge* 在个人网站上宣布：
				</Sub>
				<Sub name="字幕 3" from={7.5 * fps} durationInFrames={3.5 * fps}>
					他和 AI 模型 ~Claude~ 一起，找到了证明
				</Sub>
			</Track>
		</>
	);
};

export const S09Announce = Interactive.create({
	Component: AnnounceInner,
	layout: 'absolute-fill',
	schema: {...Interactive.backgroundSchema},
});
