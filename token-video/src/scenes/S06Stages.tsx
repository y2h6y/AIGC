import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {Life} from '../components/Motion';
import {L} from '../components/Depth';
import {Cow, Laptop} from '../components/Pixel';
import {Card, Confetti, SceneShell, Sfx, Tag} from '../components/Ui';
import {at, lin, pop} from '../lib';
import {C, KUAI, MONO, PIXEL, SANS, SERIF} from '../theme';

const ID = 'stages';
const DESK_Y = 700;

/** 掉落物：从天而降 + 落地挤压 */
const Drop: React.FC<{at: number; x: number; y: number; children: React.ReactNode; from?: number}> = ({at: a, x, y, children, from = -700}) => {
	const frame = useCurrentFrame();
	if (frame < a) return null;
	const t = frame - a;
	const fall = Math.min(1, (t / 10) ** 2);
	const land = t - 10;
	const sq = land >= 0 ? 1 + 0.28 * Math.sin(Math.min(1, land / 8) * Math.PI) * Math.exp(-land / 8) : 1;
	return (
		<div style={{position: 'absolute', left: x, top: y + (1 - fall) * from, scale: `${sq} ${1 / sq}`, transformOrigin: '50% 100%'}}>{children}</div>
	);
};

/** 06 自费三部曲：RPG 升级条 + 咖啡/显示器椅子/金色 Token 卡依次砸到桌上 */
export const S06Stages: React.FC = () => {
	const frame = useCurrentFrame();
	const A0 = at(ID, 0);
	const A1 = at(ID, 1, 0.2);
	const A2 = at(ID, 2, 0.2);
	const A3 = at(ID, 3, 0.1);
	const lv = frame >= A3 ? 3 : frame >= A2 ? 2 : frame >= A1 ? 1 : 0;
	const xp = lin(frame, A1, A1 + 14, 0, 0.33) + lin(frame, A2, A2 + 14, 0, 0.33) + lin(frame, A3, A3 + 20, 0, 0.42);
	const rays = frame >= A3 ? lin(frame, A3, A3 + 20) : 0;
	const {durationInFrames: D} = useVideoConfig();
	const OUT = D - 26;
	return (
		<SceneShell id={ID} punches={[A1 + 10, A2 + 10, A3 + 22]} shakes={[A2 + 10]} orbit={[{at: A3 + 18, dur: 76, yaw: 32, pitch: 10}]}
			doodles={[C.gold, C.orange, C.green, C.blue]}
			shots={[
				{f: 0, x: 960, y: 420, z: 1.14},
				{f: A1, x: 560, y: 560, z: 1.32, r: -1},
				{f: A2, x: 1340, y: 500, z: 1.26, r: 1},
				{f: A3, x: 960, y: 460, z: 1.0},
				{f: A3 + 96, x: 960, y: 500, z: 1.06},
			]}
		>
			{/* 等级卡 + 标题（远处的 HUD） */}
			<L z={-110}>
			<Life inn="none" o={[960, 180]} out={OUT} outType="swipe" dir="up">
			<Card at={A0} x={120} y={90} w={560} from="left">
				<div style={{padding: '22px 30px'}}>
					<div style={{display: 'flex', alignItems: 'baseline', gap: 16}}>
						<span style={{fontFamily: SANS, fontWeight: 900, fontSize: 40, color: C.ink}}>打工人</span>
						<span style={{fontFamily: PIXEL, fontSize: 28, color: C.orange, scale: `${1 + 0.3 * Math.max(0, 1 - (frame - [A0, A1, A2, A3][lv]) / 10)}`}}>LV.{lv}</span>
					</div>
					<div style={{marginTop: 14, height: 22, borderRadius: 11, background: '#EFE9DF', overflow: 'hidden'}}>
						<div style={{height: '100%', width: `${Math.min(1.08, xp) * 100}%`, background: `linear-gradient(90deg, ${C.green}, ${C.gold})`}} />
					</div>
					<div style={{fontFamily: MONO, fontSize: 20, color: C.muted, marginTop: 8}}>自费额度 EXP {Math.round(xp * 100)}%</div>
				</div>
			</Card>
			<div style={{position: 'absolute', right: 140, top: 100, textAlign: 'right'}}>
				<div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 80, color: C.ink, scale: `${pop(frame, A0)}`}}>自费三部曲</div>
				<div style={{fontFamily: KUAI, fontSize: 44, color: C.orange, opacity: lin(frame, A0 + 8, A0 + 18)}}>
					{['', '① 咖啡续命', '② 装备升级', '③ 给 AI 加油'][lv]}
				</div>
			</div>
						</Life>
			</L>
			{/* Lv3 光芒（最远） */}
			<L z={-320}>
			<Life inn="none" o={[960, 430]} out={OUT} outType="dissolve">
			{rays > 0 ? (
				<svg width={1200} height={1200} style={{position: 'absolute', left: 360, top: -170, opacity: rays * 0.9, rotate: `${frame * 0.8}deg`}}>
					{Array.from({length: 16}, (_, i) => (
						<path key={i} d={`M 600 600 L ${600 + 700 * Math.cos((i / 16) * 2 * Math.PI)} ${600 + 700 * Math.sin((i / 16) * 2 * Math.PI)} L ${600 + 700 * Math.cos(((i + 0.45) / 16) * 2 * Math.PI)} ${600 + 700 * Math.sin(((i + 0.45) / 16) * 2 * Math.PI)} Z`} fill={C.gold} opacity={0.22} />
					))}
				</svg>
			) : null}
						</Life>
			</L>
			{/* 椅子（在牛马身后） */}
			<L z={-90}>
			<Life inn="none" o={[910, 600]} out={OUT + 3} outType="fall" dir="left">
			{frame >= A2 ? (
				<div style={{position: 'absolute', left: 760 - (1 - pop(frame, A2 + 6, {damping: 12})) * 900, top: 370}}>
					<div style={{width: 300, height: 330, background: '#3A3D48', borderRadius: '60px 60px 20px 20px', border: '8px solid #26282F'}} />
					<div style={{position: 'absolute', left: 130, top: 330, width: 40, height: 90, background: '#26282F'}} />
				</div>
			) : null}
						</Life>
			</L>
			{/* 牛马 */}
			<L z={-20}>
			<Life inn="none" o={[910, 560]} out={OUT + 2} outType="shrink">
			<div style={{position: 'absolute', left: 790, top: 330}}>
				<Cow px={15} mood={lv === 3 ? 'sparkle' : lv >= 1 ? 'happy' : 'normal'} />
			</div>
						</Life>
			</L>
			{/* 桌子 + 电脑 */}
			<L z={60}>
			<Life inn="none" o={[960, 720]} out={OUT + 4} outType="fold">
			<div style={{position: 'absolute', left: 380, top: DESK_Y, width: 1160, height: 34, background: '#C9A877', borderRadius: 10, boxShadow: '0 16px 0 #A9875A'}} />
			<div style={{position: 'absolute', left: 430, top: DESK_Y + 50, width: 30, height: 140, background: '#A9875A'}} />
			<div style={{position: 'absolute', left: 1460, top: DESK_Y + 50, width: 30, height: 140, background: '#A9875A'}} />
			<div style={{position: 'absolute', left: 820, top: DESK_Y - 132}}>
				<Laptop px={14} />
			</div>
						</Life>
			</L>
			{/* ① 咖啡 */}
			<L z={160}>
			<Life inn="none" o={[560, 560]} out={OUT} outType="toss" dir="left">
			<Drop at={A1} x={500} y={DESK_Y - 170}>
				<div style={{position: 'relative', width: 130, height: 170}}>
					{[0, 1, 2].map((i) => (
						<svg key={i} width={30} height={90} style={{position: 'absolute', left: 22 + i * 32, top: -84, opacity: 0.6}}>
							<path d={`M 15 90 Q ${5 + Math.sin(frame * 0.2 + i) * 10} 60 15 45 Q ${25 + Math.sin(frame * 0.2 + i) * 10} 25 15 0`} stroke="#BFB6A8" strokeWidth={6} fill="none" strokeLinecap="round" />
						</svg>
					))}
					<div style={{position: 'absolute', left: 0, top: 0, width: 130, height: 170, background: '#FFFFFF', border: `6px solid ${C.ink}`, borderRadius: '10px 10px 30px 30px'}} />
					<div style={{position: 'absolute', left: 0, top: 50, width: 130, height: 46, background: C.orange}} />
				</div>
			</Drop>
			<Tag at={A1 + 12} x={440} y={DESK_Y - 290} text="¥30/天" />
						</Life>
			</L>
			{/* ② 显示器 */}
			<L z={110}>
			<Life inn="none" o={[1340, 500]} out={OUT + 1} outType="toss" dir="right">
			<Drop at={A2} x={1180} y={DESK_Y - 330}>
				<div style={{width: 330, height: 220, background: '#22242C', border: '10px solid #3A3D48', borderRadius: 14, overflow: 'hidden'}}>
					<div style={{position: 'absolute', left: 14, top: 14, right: 14, bottom: 14, background: `linear-gradient(135deg, ${C.blue}, #8A5CF6)`, opacity: 0.85}} />
				</div>
				<div style={{position: 'absolute', left: 145, top: 220, width: 40, height: 80, background: '#3A3D48'}} />
				<div style={{position: 'absolute', left: 95, top: 296, width: 140, height: 16, background: '#3A3D48', borderRadius: 8}} />
			</Drop>
			<Tag at={A2 + 14} x={1450} y={DESK_Y - 400} text="¥3,999" color={C.blue} />
						</Life>
			</L>
			{/* ③ 金色 Token 卡 */}
			<L z={230}>
			<Life inn="none" o={[960, 270]} out={OUT + 2} outType="suck" to={[960, -300]}>
			{frame >= A3 ? (
				<div
					style={{
						position: 'absolute',
						left: 760,
						top: 150 + (1 - pop(frame, A3, {damping: 9})) * -500,
						width: 400,
						height: 240,
						borderRadius: 26,
						background: `linear-gradient(135deg, #FFE08A, ${C.gold} 45%, ${C.goldD})`,
						border: `5px solid ${C.ink}`,
						boxShadow: '0 20px 60px rgba(244,183,49,.6)',
						rotate: `${Math.sin(frame * 0.15) * 4}deg`,
					}}
				>
					<div style={{position: 'absolute', left: 30, top: 26, fontFamily: PIXEL, fontSize: 26, color: C.ink}}>TOKEN</div>
					<div style={{position: 'absolute', left: 30, top: 90, width: 70, height: 52, borderRadius: 10, background: '#E7C36A', border: `3px solid ${C.goldD}`}} />
					<div style={{position: 'absolute', left: 30, bottom: 24, fontFamily: MONO, fontWeight: 700, fontSize: 30, color: C.ink}}>**** **** 2026</div>
					<div style={{position: 'absolute', left: -60 + ((frame - A3) * 18) % 600, top: 0, width: 60, height: '100%', background: 'linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,.7), rgba(255,255,255,0))', rotate: '20deg'}} />
				</div>
			) : null}
						</Life>
			</L>
			<L z={330}>
			<Life inn="none" o={[960, 470]} out={OUT - 2} outType="tvOff">
			{frame >= A3 + 14 ? (
				<div style={{position: 'absolute', left: 0, right: 0, top: 420, textAlign: 'center', fontFamily: PIXEL, fontSize: 70, color: C.orange, textShadow: `6px 6px 0 ${C.ink}`, scale: `${pop(frame, A3 + 14, {damping: 7})}`, opacity: Math.floor((frame - A3) / 5) % 2 ? 1 : 0.75}}>
					LEVEL UP!
				</div>
			) : null}
			<Confetti at={A3 + 16} x={960} y={300} n={70} />
						</Life>
			</L>
			<Sfx name="pop" at={A0} vol={0.4} />
			<Sfx name="stamp" at={A1 + 10} vol={0.4} />
			<Sfx name="coin" at={A1 + 14} vol={0.4} />
			<Sfx name="whoosh" at={A2 + 2} vol={0.4} />
			<Sfx name="stamp" at={A2 + 10} vol={0.6} />
			<Sfx name="sparkle" at={A3} vol={0.5} />
			<Sfx name="levelup" at={A3 + 14} vol={0.55} />
		</SceneShell>
	);
};
