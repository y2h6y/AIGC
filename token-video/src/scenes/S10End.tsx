import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Paper} from '../components/Paper';
import {Bot, Coin, Cow, Laptop} from '../components/Pixel';
import {Life} from '../components/Motion';
import {Confetti, SceneShell, Sfx} from '../components/Ui';
import {at, lin, pop} from '../lib';
import {C, KUAI, MONO, SANS, SERIF} from '../theme';

const ID = 'end';

const Bg: React.FC = () => {
	const frame = useCurrentFrame();
	const warm = lin(frame, at(ID, 1) - 10, at(ID, 1) + 30);
	return <Paper tint={`linear-gradient(180deg, rgba(255,170,90,${0.28 * warm}) 0%, rgba(240,118,63,${0.22 * warm}) 100%)`} />;
};

/** 10 结尾：金币翻转变成钟表 → 18:00 合上电脑下班 → 一碗热乎面 → 评论区提问 */
export const S10End: React.FC = () => {
	const frame = useCurrentFrame();
	const E0 = at(ID, 0);
	const E1 = at(ID, 1);
	const E2 = at(ID, 2);
	const flip = lin(frame, E0 + 4, E0 + 22, 0, 180, (t) => t);
	const isClock = flip >= 90;
	const spinH = lin(frame, E0 + 22, E0 + 70, 0, 1);
	const minute = spinH * 360 * 9; // 分针转 9 圈 → 18:00
	const hour = 150 + spinH * 30 + 0; // 17:00(150°)→18:00(180°)
	const clockMove = lin(frame, E1 - 6, E1 + 14);
	const lid = lin(frame, E1 + 6, E1 + 20);
	const walk = Math.max(0, frame - (E1 + 24));
	const endCard = frame >= E2;
	return (
		<SceneShell
			id={ID}
			bg={<Bg />}
			punches={[E0 + 22, E2]}
			doodles={[C.gold, C.orange, C.red, C.green]}
			shots={[
				{f: 0, x: 960, y: 400, z: 1.34},
				{f: E0 + 40, x: 960, y: 430, z: 1.2, r: 0.8},
				{f: E1 - 6, x: 960, y: 540, z: 1.0},
				{f: E1 + 40, x: 1150, y: 520, z: 1.12},
				{f: E2, x: 960, y: 450, z: 1.04},
				{f: E2 + 60, x: 960, y: 460, z: 1.1, drift: 0.015},
			]}
		>
			{/* 金币 → 时钟 */}
			<div
				style={{
					position: 'absolute',
					left: 960 - 200 + clockMove * -560,
					top: 200 + clockMove * -110,
					width: 400,
					height: 400,
					scale: `${1 - clockMove * 0.45}`,
					opacity: endCard ? lin(frame, E2, E2 + 10, 1, 0) : 1,
				}}
			>
				{isClock ? (
					<svg width={400} height={400} style={{scale: `${Math.abs(Math.cos((flip * Math.PI) / 180))} 1`}}>
						<circle cx={200} cy={206} r={180} fill={C.goldD} />
						<circle cx={200} cy={200} r={180} fill="#FFFDF8" stroke={C.ink} strokeWidth={14} />
						{Array.from({length: 12}, (_, i) => (
							<rect key={i} x={196} y={36} width={8} height={i % 3 ? 18 : 34} fill={C.ink} transform={`rotate(${i * 30} 200 200)`} />
						))}
						<rect x={192} y={100} width={16} height={110} rx={8} fill={C.ink} transform={`rotate(${hour} 200 200)`} />
						<rect x={195} y={50} width={10} height={160} rx={5} fill={C.orange} transform={`rotate(${minute} 200 200)`} />
						<circle cx={200} cy={200} r={16} fill={C.ink} />
					</svg>
				) : (
					<Coin size={400} spin={flip} />
				)}
				{spinH >= 1 && !endCard ? (
					<div style={{position: 'absolute', left: 0, right: 0, top: 420, textAlign: 'center', fontFamily: MONO, fontWeight: 700, fontSize: 80, color: C.ink, scale: `${pop(frame, E0 + 70, {damping: 8})}`}}>18:00</div>
				) : null}
			</div>
			{/* 下班：合电脑、走向门 */}
			{frame >= E1 - 10 && frame < E2 + 20 ? (
				<Life inn="none" o={[960, 540]} out={E2 - 4} outType="irisOut">
					<div style={{position: 'absolute', left: 1500, top: 230, width: 300, height: 560, background: '#8A5A34', border: `10px solid ${C.ink}`, borderRadius: 14, opacity: pop(frame, E1 - 10)}}>
						<div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, #FFD27A, #F0763F)', opacity: lin(frame, E1 + 20, E1 + 34)}} />
						<div style={{position: 'absolute', right: 30, top: 270, width: 26, height: 26, borderRadius: 13, background: C.gold}} />
					</div>
					<div style={{position: 'absolute', left: 230, top: 760, width: 700, height: 30, background: '#C9A877', borderRadius: 10, boxShadow: '0 14px 0 #A9875A', opacity: pop(frame, E1 - 10)}} />
					<div style={{position: 'absolute', left: 430, top: 640}}>
						<Laptop px={13} open={1 - lid} glow={lid < 0.5} />
					</div>
					<div style={{position: 'absolute', left: 470 + walk * 16, top: 380 - Math.abs(Math.sin(walk * 0.4)) * 20, opacity: lin(frame, E1 - 10, E1)}}>
						<Cow px={14} mood="happy" />
					</div>
					{/* 一碗热乎面 */}
					<div style={{position: 'absolute', left: 660, top: 640, scale: `${pop(frame, E1 + 30, {damping: 8})}`, transformOrigin: '50% 100%'}}>
						{[0, 1, 2].map((i) => (
							<svg key={i} width={40} height={110} style={{position: 'absolute', left: 50 + i * 60, top: -110, opacity: 0.7}}>
								<path d={`M 20 110 Q ${6 + Math.sin(frame * 0.2 + i) * 12} 75 20 55 Q ${34 + Math.sin(frame * 0.2 + i) * 12} 30 20 0`} stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" />
							</svg>
						))}
						<div style={{width: 260, height: 130, background: C.red, borderRadius: '0 0 130px 130px', border: `8px solid ${C.ink}`, position: 'relative'}}>
							<div style={{position: 'absolute', left: 20, right: 20, top: 10, height: 26, background: '#FFE08A', borderRadius: 13}} />
						</div>
					</div>
				</Life>
			) : null}
			{/* 片尾提问卡 */}
			{endCard ? (
				<AbsoluteFill>
					<div style={{position: 'absolute', left: 260, top: 130, width: 1400, height: 640, borderRadius: 40, background: C.card, border: `5px solid ${C.ink}`, boxShadow: `16px 16px 0 ${C.ink}`, scale: `${pop(frame, E2, {damping: 12})}`}}>
						<div style={{position: 'absolute', left: 0, right: 0, top: 70, textAlign: 'center', fontFamily: SERIF, fontWeight: 900, fontSize: 92, color: C.ink}}>
							你这个月的 <span style={{color: C.goldD}}>Token</span>
							<br />
							还剩多少？
						</div>
						<div style={{position: 'absolute', left: 200, right: 200, top: 360, height: 50, borderRadius: 25, background: '#EFE9DF', overflow: 'hidden'}}>
							<div style={{height: '100%', width: `${50 + Math.sin(frame * 0.12) * 45}%`, background: `linear-gradient(90deg, ${C.green}, ${C.gold}, ${C.red})`}} />
						</div>
						<div style={{position: 'absolute', left: 0, right: 0, top: 350, textAlign: 'center', fontFamily: MONO, fontWeight: 700, fontSize: 44, color: C.ink}}>??%</div>
						<div style={{position: 'absolute', left: 420, right: 420, top: 470, height: 90, borderRadius: 45, border: `4px solid ${C.ink}`, display: 'flex', alignItems: 'center', padding: '0 34px', fontFamily: KUAI, fontSize: 44, color: C.muted}}>
							评论区晒一晒
							<span style={{marginLeft: 'auto', display: 'flex', gap: 8}}>
								{[0, 1, 2].map((i) => (
									<span key={i} style={{width: 14, height: 14, borderRadius: 7, background: C.orange, translate: `0 ${Math.sin(frame * 0.4 - i) * 8}px`}} />
								))}
							</span>
						</div>
					</div>
					<div style={{position: 'absolute', left: 140, top: 700, scale: `${pop(frame, E2 + 10)}`, rotate: `${Math.sin(frame * 0.25) * 8}deg`}}>
						<Cow px={12} mood="happy" />
					</div>
					<div style={{position: 'absolute', left: 1570, top: 680, scale: `${pop(frame, E2 + 16)}`, rotate: `${Math.sin(frame * 0.25 + 2) * 8}deg`}}>
						<Bot px={13} mood="happy" />
					</div>
					<div style={{position: 'absolute', left: 0, right: 0, top: 820, textAlign: 'center', fontFamily: SANS, fontWeight: 700, fontSize: 30, color: C.muted, opacity: lin(frame, E2 + 30, E2 + 44)}}>
						资料：新周刊、腾讯新闻（2026.11）· 配音为合成语音
					</div>
					<Confetti at={E2 + 4} x={960} y={420} n={90} />
				</AbsoluteFill>
			) : null}
			<Sfx name="whoosh" at={E0 + 4} vol={0.4} />
			<Sfx name="sparkle" at={E0 + 14} vol={0.4} />
			{Array.from({length: 9}, (_, i) => (
				<Sfx key={i} name="click" at={E0 + 24 + i * 5} vol={0.25} />
			))}
			<Sfx name="notify" at={E0 + 70} vol={0.5} />
			<Sfx name="click" at={E1 + 20} vol={0.6} />
			<Sfx name="pop" at={E1 + 30} vol={0.5} />
			<Sfx name="levelup" at={E2 + 2} vol={0.45} />
		</SceneShell>
	);
};
