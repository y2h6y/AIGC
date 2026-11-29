import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {Life} from '../components/Motion';
import {Bot, Coin} from '../components/Pixel';
import {Card, Roll, SceneShell, Sfx} from '../components/Ui';
import {at, EASE_IN_OUT, lin, pop} from '../lib';
import {C, KUAI, MONO, SANS, SERIF} from '../theme';

const ID = 'what';
const TEXT = '帮我把这份方案改得高级一点';
const TYPE_END = 34;
const SEND = 40;
const LAND = 58; // 字块落到传送带
const BELT_Y = 600;
const V = 6.2; // 传送带速度 px/帧
const CHIP = 78;
const X0 = 170;
const MOUTH_X = 1450;
const COST = [1, 2, 1, 1, 2, 1, 1, 2, 1, 2, 2, 1, 2]; // 示意：每个字 1~2 个 Token

const eatFrame = (i: number) => LAND + 12 + (MOUTH_X - (X0 + i * CHIP)) / V;

/** 03 Token 是什么：输入框打字 → 字块掉上传送带 → 小T 一口一口吃掉，吐出金币计数 */
export const S03What: React.FC = () => {
	const frame = useCurrentFrame();
	const typed = Math.floor(lin(frame, 4, TYPE_END, 0, TEXT.length, (t) => t));
	const inputUp = lin(frame, LAND, LAND + 16, 0, 1);
	const eaten = TEXT.split('').filter((_, i) => frame >= eatFrame(i)).length;
	const N = TEXT.length;
	const lastIdx = N - eaten; // 最近一次被吃掉的字
	const total = COST.slice(lastIdx).reduce((a, b) => a + b, 0);
	const lastEat = eaten ? eatFrame(lastIdx) : -99;
	const chew = Math.max(0, Math.min(1, 1 - (frame - lastEat) / 8));
	const nextEat = eaten < N ? eatFrame(N - eaten - 1) : 9999;
	const open = Math.max(chew, lin(frame, nextEat - 10, nextEat, 0, 1));
	const CALL = at(ID, 1, 0);
	const {durationInFrames: D} = useVideoConfig();
	const OUT = D - 26;
	return (
		<SceneShell
			id={ID}
			punches={[SEND, CALL]}
			doodles={[C.gold, C.blue, C.orange]}
			shots={[
				{f: 0, x: 960, y: 210, z: 1.36},
				{f: SEND, x: 760, y: 400, z: 1.12, r: -0.8},
				{f: LAND + 10, x: 1080, y: 560, z: 1.2},
				{f: LAND + 55, x: 1480, y: 520, z: 1.36, r: 1},
				{f: CALL, x: 760, y: 340, z: 1.12},
				{f: CALL + 55, x: 1000, y: 480, z: 1.04, drift: 0.02},
			]}
		>
			{/* 输入框 */}
			<div
				style={{
					position: 'absolute',
					left: 300,
					top: 130 - inputUp * 260,
					width: 1320,
					height: 120,
					borderRadius: 60,
					background: C.card,
					border: `3px solid ${C.ink}`,
					boxShadow: '0 12px 0 rgba(31,32,38,.12)',
					display: 'flex',
					alignItems: 'center',
					padding: '0 30px 0 50px',
					opacity: 1 - inputUp,
					scale: `${pop(frame, 0)}`,
				}}
			>
				<div style={{flex: 1, fontFamily: SANS, fontWeight: 700, fontSize: 52, color: C.ink, whiteSpace: 'nowrap'}}>
					{frame < LAND - 10 ? TEXT.slice(0, typed) : ''}
					<span style={{opacity: Math.floor(frame / 8) % 2 ? 1 : 0, color: C.blue}}>|</span>
				</div>
				<div
					style={{
						width: 80,
						height: 80,
						borderRadius: 40,
						background: frame >= SEND ? C.blue : '#C9CEF5',
						color: '#fff',
						fontSize: 44,
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						scale: `${frame >= SEND && frame < SEND + 8 ? 0.8 : 1}`,
					}}
				>
					↑
				</div>
			</div>
			{/* 传送带 */}
			<Life at={4} inn="wipe" box={[90, BELT_Y + 60, 1420, 110]} out={OUT} outType="wipeOut">
			<div style={{position: 'absolute', left: 90, top: BELT_Y + 70, width: 1420, height: 46, borderRadius: 23, background: `repeating-linear-gradient(90deg, #3A3D48 0 40px, #4C505E 40px 80px)`, backgroundPosition: `${frame >= LAND ? (frame - LAND) * V : 0}px 0`, border: '4px solid #2A2C34'}} />
			{[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
				<div key={i} style={{position: 'absolute', left: 110 + i * 180, top: BELT_Y + 116, width: 34, height: 34, borderRadius: 17, background: '#5A5E6C', border: '4px solid #2A2C34', rotate: `${frame * 12}deg`}}>
					<div style={{position: 'absolute', left: 13, top: 2, width: 4, height: 22, background: '#2A2C34'}} />
				</div>
			))}
			</Life>
			{/* 字块 */}
			{TEXT.split('').map((ch, i) => {
				if (frame < SEND + 2 || frame >= eatFrame(i)) return null;
				const startX = 380 + i * 52;
				const startY = 150;
				const endX = X0 + i * CHIP;
				// 每个字块各自起飞、各自落地（不再统一在 LAND 帧瞬移）
				const t0 = SEND + 2 + i * 1.0;
				const t1 = t0 + 15;
				const fly = lin(frame, t0, t1, 0, 1, EASE_IN_OUT);
				const landed = frame >= t1;
				const since = frame - t1;
				const x = landed ? endX + Math.max(0, frame - LAND - 12) * V : startX + (endX - startX) * fly;
				const y = landed
					? BELT_Y - Math.max(0, Math.sin(since * 0.55) * 12 * Math.exp(-since / 5))
					: startY + (BELT_Y - startY) * fly - Math.sin(fly * Math.PI) * 150;
				const rot = landed ? Math.sin(since * 0.8) * 6 * Math.exp(-since / 4) * (i % 2 ? 1 : -1) : Math.sin(fly * Math.PI) * 26 * (i % 2 ? 1 : -1);
				const big = ch === '高' && frame >= CALL;
				return (
					<div
						key={i}
						style={{
							position: 'absolute',
							left: x,
							top: y,
							width: CHIP - 10,
							height: 70,
							borderRadius: 14,
							background: big ? C.gold : C.card,
							border: `3px solid ${C.ink}`,
							boxShadow: '0 6px 0 rgba(31,32,38,.25)',
							fontFamily: SANS,
							fontWeight: 900,
							fontSize: 40,
							color: C.ink,
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'center',
							rotate: `${rot}deg`,
						}}
					>
						{ch}
					</div>
				);
			})}
			{/* 小T 吃字 */}
			<Life at={10} inn="drop" o={[1576, 672]} out={OUT + 2} outType="tvOff">
				<div style={{position: 'absolute', left: 1440, top: 400, scale: `${1 + chew * 0.06}`}}>
					<Bot px={17} mood={frame >= LAND ? 'eat' : 'idle'} mouth={open} />
				</div>
			</Life>
			{/* 吐出的金币，飞向计数器 */}
			{TEXT.split('').map((_, i) => {
				const t = frame - eatFrame(i);
				if (t < 0 || t > 22) return null;
				const p = t / 22;
				return <Coin key={i} size={56} spin={t * 30} style={{position: 'absolute', left: 1570 + p * 60, top: 420 - Math.sin(p * Math.PI) * 220 - p * 120}} />;
			})}
			{/* 计数器 */}
			<Life inn="none" o={[1610, 200]} out={OUT + 4} outType="swipe" dir="right">
			<Card at={LAND} x={1400} y={110} w={420} from="right">
				<div style={{padding: '20px 28px'}}>
					<div style={{fontFamily: SANS, fontSize: 24, color: C.muted, letterSpacing: 3}}>已消耗 TOKEN</div>
					<Roll value={lin(frame, lastEat, lastEat + 8, total - (eaten ? COST[lastIdx] : 0), total)} size={86} color={C.goldD} />
				</div>
			</Card>
			</Life>
			{/* 第 2 句：一个字 ≈ 1~2 个 Token */}
			<Life inn="none" o={[710, 480]} out={OUT} outType="fold">
			<Card at={CALL} x={330} y={150} w={760} h={330} from="top" tilt={-1.5}>
				<div style={{display: 'flex', alignItems: 'center', height: '100%', padding: '0 40px', gap: 36}}>
					<div style={{width: 210, height: 210, borderRadius: 30, background: C.gold, border: `5px solid ${C.ink}`, fontFamily: SERIF, fontWeight: 900, fontSize: 150, display: 'flex', alignItems: 'center', justifyContent: 'center', rotate: `${Math.sin(frame * 0.2) * 4}deg`}}>
						高
					</div>
					<div>
						<div style={{fontFamily: KUAI, fontSize: 64, color: C.ink}}>≈ 1~2 个</div>
						<div style={{display: 'flex', gap: 14, marginTop: 14}}>
							{[0, 1].map((k) => (
								<Coin key={k} size={84} spin={frame * 5} style={{translate: `0 ${Math.min(0, Math.sin((frame - CALL) * 0.3 + k * 1.6) * 26)}px`, opacity: k === 1 ? 0.55 : 1}} />
							))}
						</div>
						<div style={{fontFamily: MONO, fontSize: 22, color: C.muted, marginTop: 10}}>* 不同模型切分方式不同，仅为大致估计</div>
					</div>
				</div>
			</Card>
			</Life>
			{Array.from({length: 11}, (_, i) => (
				<Sfx key={i} name="type" at={4 + i * 3} vol={0.35} />
			))}
			<Sfx name="click" at={SEND} vol={0.6} />
			<Sfx name="whoosh" at={SEND + 4} vol={0.35} />
			{TEXT.split('').map((_, i) => (
				<Sfx key={`e${i}`} name={i % 2 ? 'coin' : 'chomp'} at={eatFrame(i)} vol={0.3} />
			))}
			<Sfx name="pop" at={CALL} vol={0.5} />
		</SceneShell>
	);
};
