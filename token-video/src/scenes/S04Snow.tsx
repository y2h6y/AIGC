import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {Life} from '../components/Motion';
import {Coin, Cow} from '../components/Pixel';
import {Card, SceneShell, Sfx} from '../components/Ui';
import {at, lin, pop, scene} from '../lib';
import {C, KUAI, SANS} from '../theme';

const ID = 'snow';
const MSGS = [
	{me: true, w: 0.62},
	{me: false, w: 0.78},
	{me: true, w: 0.5},
	{me: false, w: 0.7},
	{me: true, w: 0.56},
	{me: false, w: 0.74},
];
const BASE = 830;
const COIN_H = 15;

/** 04 滚雪球：每发一条消息，蓝色扫描线把整段历史重读一遍；右边每轮花费 = 一摞越来越高的金币 */
export const S04Snow: React.FC = () => {
	const frame = useCurrentFrame();
	const L0 = at(ID, 0, 0);
	// 消息节奏跟着第一句配音的实际时长走
	const step = Math.round((scene(ID).lines[0].dur * 0.95) / MSGS.length);
	const msgAt = (k: number) => L0 + 4 + k * step;
	const L1 = at(ID, 1, 0);
	const shown = MSGS.filter((_, k) => frame >= msgAt(k)).length;
	// 第 2 句：最后一摞冲破天花板
	const boom = lin(frame, L1 + 4, L1 + 40, 0, 1);
	const {durationInFrames: D} = useVideoConfig();
	const OUT = D - 26;
	return (
		<SceneShell
			id={ID}
			punches={[L1 + 4]}
			shakes={[L1 + 30]}
			doodles={[C.blue, C.orange, C.gold]}
			shots={[
				{f: 0, x: 500, y: 460, z: 1.24, r: -1},
				{f: msgAt(3), x: 500, y: 600, z: 1.3},
				{f: msgAt(5), x: 1320, y: 640, z: 1.18, r: 0.6},
				{f: L1, x: 960, y: 520, z: 1.0},
				{f: L1 + 30, x: 1440, y: 400, z: 1.2, r: 1.2},
			]}
		>
			{/* 聊天窗口 */}
			<Life inn="none" o={[500, 480]} out={OUT} outType="swipe" dir="left">
			<Card at={0} x={120} y={90} w={760} h={780} from="left" tilt={-1}>
				<div style={{height: 70, borderBottom: `2px solid ${C.line}`, display: 'flex', alignItems: 'center', padding: '0 28px', gap: 12}}>
					{['#FF5F57', '#FEBC2E', '#28C840'].map((c) => (
						<div key={c} style={{width: 16, height: 16, borderRadius: 8, background: c}} />
					))}
					<div style={{fontFamily: SANS, fontWeight: 700, fontSize: 26, color: C.muted, marginLeft: 18}}>和 AI 的对话</div>
				</div>
				<div style={{position: 'relative', padding: '20px 28px'}}>
					{MSGS.map((m, k) => {
						if (frame < msgAt(k)) return null;
						const p = pop(frame, msgAt(k));
						return (
							<div key={k} style={{display: 'flex', justifyContent: m.me ? 'flex-end' : 'flex-start', marginBottom: 18}}>
								<div
									style={{
										width: `${m.w * 100}%`,
										height: m.me ? 62 : 96,
										borderRadius: 20,
										background: m.me ? C.orange : '#E8EBFF',
										scale: `${p}`,
										transformOrigin: m.me ? '100% 50%' : '0% 50%',
										padding: '16px 20px',
										boxSizing: 'border-box',
									}}
								>
									{[0, 1].slice(0, m.me ? 1 : 2).map((r) => (
										<div key={r} style={{height: 12, width: `${85 - r * 30}%`, borderRadius: 6, background: m.me ? 'rgba(255,255,255,.7)' : 'rgba(84,104,242,.35)', marginBottom: 14}} />
									))}
								</div>
							</div>
						);
					})}
					{/* 重读扫描线：每条新消息后从头扫到尾 */}
					{MSGS.map((_, k) => {
						const t = frame - msgAt(k) - 4;
						const len = 10 + k * 2;
						if (k === 0 || t < 0 || t > len) return null;
						const y = (t / len) * (k + 1) * 100;
						return (
							<div key={k} style={{position: 'absolute', left: 10, right: 10, top: y, height: 70, background: 'linear-gradient(180deg, rgba(84,104,242,0) 0%, rgba(84,104,242,.35) 80%, rgba(84,104,242,.9) 100%)', borderRadius: 8}} />
						);
					})}
				</div>
				{shown > 1 ? (
					<div style={{position: 'absolute', right: 26, bottom: 24, fontFamily: KUAI, fontSize: 34, color: C.blue, scale: `${pop(frame, msgAt(shown - 1))}`}}>
						又从头读了 {shown} 条 ↺
					</div>
				) : null}
			</Card>
			</Life>
			{/* 右：每一轮的花费 = 金币摞 */}
			<Life at={4} inn="wipe" box={[1010, 110, 340, 64]} out={OUT + 2} outType="fold" o={[1180, 140]}>
			<div style={{position: 'absolute', left: 1010, top: 110, fontFamily: SANS, fontWeight: 900, fontSize: 46, color: C.ink, opacity: lin(frame, 6, 18)}}>
				每一轮的花费
			</div>
			</Life>
			<Life inn="none" o={[1390, 860]} out={OUT + 3} outType="fall" dir="right">
			<div style={{position: 'absolute', left: 980, top: BASE + 40, width: 820, height: 6, background: C.ink, borderRadius: 3}} />
			{MSGS.map((_, k) => {
				if (k % 2 === 0) return null;
				const round = (k + 1) / 2; // 第 1/2/3 轮（AI 回复时结算）
				const n = round * 5 + (k === 5 ? Math.round(boom * 46) : 0);
				const x = 1040 + (round - 1) * 260;
				return (
					<div key={k}>
						{Array.from({length: n}, (_, j) => {
							const t0 = msgAt(k) + 2 + j * 1.2;
							if (frame < t0) return null;
							const drop = lin(frame, t0, t0 + 8, -400, 0, (t) => t * t);
							return <Coin key={j} size={150} spin={70 + (j % 3) * 4} style={{position: 'absolute', left: x + Math.sin(j * 1.7) * 6, top: BASE - 60 - j * COIN_H + drop, height: 60, scale: '1 0.4'}} />;
						})}
						<div style={{position: 'absolute', left: x, width: 150, top: BASE + 56, textAlign: 'center', fontFamily: SANS, fontWeight: 700, fontSize: 30, color: C.muted, opacity: frame >= msgAt(k) ? 1 : 0}}>
							第 {round} 轮
						</div>
					</div>
				);
			})}
			</Life>
			{/* 越聊越贵的箭头 */}
			<Life inn="none" box={[980, 150, 760, 600]} out={OUT} outType="wipeOut">
			<svg width={900} height={700} style={{position: 'absolute', left: 980, top: 150, overflow: 'visible'}}>
				<path d="M 60 560 C 300 520, 480 380, 700 60" stroke={C.red} strokeWidth={10} fill="none" strokeLinecap="round" strokeDasharray={900} strokeDashoffset={900 * (1 - lin(frame, L1, L1 + 22))} />
				<path d="M 670 70 L 705 50 L 712 92" stroke={C.red} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={lin(frame, L1 + 18, L1 + 22)} />
			</svg>
			</Life>
			{/* 牛马从底部探头仰望 */}
			<Life inn="none" o={[1730, 1000]} out={OUT + 1} outType="fall" dir="right">
			<div style={{position: 'absolute', left: 1640, top: 1080 - 260 * pop(frame, L1 + 10, {damping: 9}), rotate: '-10deg'}}>
				<Cow px={11} mood="shock" body={false} sweat />
			</div>
			</Life>
			{MSGS.map((_, k) => (
				<Sfx key={k} name={k % 2 ? 'notify' : 'pop'} at={msgAt(k)} vol={0.35} />
			))}
			{MSGS.map((_, k) => (k ? <Sfx key={`w${k}`} name="whoosh" at={msgAt(k) + 4} vol={0.18} /> : null))}
			<Sfx name="cash" at={L1 + 6} vol={0.5} />
			<Sfx name="stamp" at={L1 + 30} vol={0.5} />
		</SceneShell>
	);
};
