import {AbsoluteFill, Interactive, interpolate, Track, useCurrentFrame, useVideoConfig} from 'remotion';
import {Sub} from '../components/Sub';
import {rand} from '../data/math';
import {C, CLAMP, EASE_IN_OUT, EASE_OUT, MONO, SERIF} from '../theme';

const PAPER = '#EDE3CF';
const INK = '#2B241B';

/** 左：人写的 940 页手稿（12 年） */
const Manuscript = () => {
	const frame = useCurrentFrame();
	const stack = interpolate(frame, [10, 100], [0, 1], {...CLAMP, easing: EASE_OUT});
	const sheets = [];
	const n = Math.floor(stack * 40);
	for (let i = 0; i < n; i++) {
		const flagged = [7, 15, 23, 31].includes(i);
		const flagOn = flagged ? interpolate(frame, [190 + [7, 15, 23, 31].indexOf(i) * 14, 200 + [7, 15, 23, 31].indexOf(i) * 14], [0, 1], CLAMP) : 0;
		sheets.push(
			<div
				key={i}
				style={{
					position: 'absolute',
					left: 230 + (rand(i, 1) - 0.5) * 18,
					bottom: 250 + i * 11,
					width: 420,
					height: 26,
					background: i % 2 ? '#FBF6EA' : '#F5EEDD',
					border: '1px solid rgba(43,36,27,.18)',
					rotate: `${(rand(i, 2) - 0.5) * 2.4}deg`,
				}}
			>
				{flagged ? (
					<div style={{position: 'absolute', right: -70, top: -10, display: 'flex', alignItems: 'center', gap: 6, opacity: flagOn, translate: `${(1 - flagOn) * 30}px 0`}}>
						<div style={{width: 46, height: 2, background: C.red}} />
						<div style={{width: 22, height: 22, borderRadius: 11, background: C.red, color: '#fff', fontFamily: MONO, fontSize: 15, fontWeight: 700, textAlign: 'center', lineHeight: '22px'}}>!</div>
					</div>
				) : null}
			</div>,
		);
	}
	return (
		<AbsoluteFill style={{width: 960, background: PAPER}}>
			{sheets}
			<div style={{position: 'absolute', left: 120, top: 120, fontFamily: SERIF, color: INK}}>
				<div style={{fontSize: 22, letterSpacing: 6, opacity: 0.6}}>同一天 · 另一份证明</div>
				<div style={{fontSize: 96, fontWeight: 900, marginTop: 6}}>940 页</div>
				<div style={{fontSize: 34, marginTop: 6, opacity: interpolate(frame, [60, 80], [0, 1], CLAMP)}}>独自写了 12 年 · 没用 AI</div>
			</div>
		</AbsoluteFill>
	);
};

/** 右：AI 审稿倒计时 8 小时 */
const Clock = () => {
	const frame = useCurrentFrame();
	const enter = interpolate(frame, [110, 135], [0, 1], {...CLAMP, easing: EASE_OUT});
	const elapsed = interpolate(frame, [135, 230], [0, 8 * 3600], {...CLAMP, easing: EASE_IN_OUT});
	const h = Math.floor(elapsed / 3600);
	const m = Math.floor((elapsed % 3600) / 60);
	const s = Math.floor(elapsed % 60);
	const done = interpolate(frame, [230, 240], [0, 1], CLAMP);
	const sweep = (elapsed / (8 * 3600)) * 360;
	return (
		<div style={{position: 'absolute', left: 960, top: 0, width: 960, height: 1080, background: '#0A0B0F', opacity: enter}}>
			<svg width={960} height={1080} style={{position: 'absolute', inset: 0}}>
				<circle cx={480} cy={470} r={210} stroke="rgba(255,255,255,.08)" strokeWidth={14} fill="none" />
				<circle
					cx={480}
					cy={470}
					r={210}
					stroke={done > 0.5 ? C.red : C.ai}
					strokeWidth={14}
					fill="none"
					strokeDasharray={2 * Math.PI * 210}
					strokeDashoffset={2 * Math.PI * 210 * (1 - sweep / 360)}
					strokeLinecap="round"
					transform="rotate(-90 480 470)"
				/>
			</svg>
			<div style={{position: 'absolute', left: 0, right: 0, top: 410, textAlign: 'center', fontFamily: MONO, fontSize: 92, fontWeight: 700, color: C.white, fontVariantNumeric: 'tabular-nums'}}>
				{String(h).padStart(2, '0')}:{String(m).padStart(2, '0')}:{String(s).padStart(2, '0')}
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 120, textAlign: 'center', fontFamily: SERIF, fontSize: 30, color: C.muted, letterSpacing: 4}}>
				公开之后 · 有人用 <span style={{color: C.ai}}>AI</span> 去读
			</div>
			<div
				style={{
					position: 'absolute',
					left: 0,
					right: 0,
					top: 740,
					textAlign: 'center',
					fontFamily: SERIF,
					fontSize: 52,
					fontWeight: 900,
					color: C.red,
					opacity: done,
					scale: 1.2 - 0.2 * done,
				}}
			>
				⚠ 发现疑点
			</div>
		</div>
	);
};

const TwistInner = () => {
	const {fps} = useVideoConfig();
	return (
		<>
			<Manuscript />
			<Clock />
			<Track name="字幕">
				<Sub name="字幕 1" durationInFrames={3.8 * fps} style={{left: 960, padding: '0 70px', fontSize: 40}}>
					更戏剧的是，同一天还公开了一份 *940 页*的人工证明
				</Sub>
				<Sub name="字幕 2" from={4 * fps} durationInFrames={3.4 * fps} style={{left: 960, padding: '0 70px', fontSize: 40}}>
					公开 ~8 小时~后，有人借助 AI 找到了疑点
				</Sub>
				<Sub name="字幕 3" from={7.6 * fps} durationInFrames={5.4 * fps} style={{left: 960, padding: '0 70px', fontSize: 50, fontWeight: 900}}>
					AI 不只会证明，也开始~检验~
				</Sub>
			</Track>
		</>
	);
};

export const S12Twist = Interactive.create({
	Component: TwistInner,
	layout: 'absolute-fill',
	schema: {...Interactive.backgroundSchema},
});
