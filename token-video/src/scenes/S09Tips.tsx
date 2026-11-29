import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {Life} from '../components/Motion';
import {Bot} from '../components/Pixel';
import {Heading, SceneShell, Sfx} from '../components/Ui';
import {at, lin, pop} from '../lib';
import {C, KUAI, MONO, SANS} from '../theme';

const ID = 'tips';
const CW = 520;
const CH = 600;
const CY = 250;

/** 卡片翻入（绕 Y 轴），当前卡高亮放大，其余变淡 */
const TipCard: React.FC<{k: number; on: number; next: number; title: string; children: React.ReactNode}> = ({k, on, next, title, children}) => {
	const frame = useCurrentFrame();
	if (frame < on) return null;
	const p = pop(frame, on, {damping: 13});
	const active = frame < next;
	const focus = active ? 1 : 0.0;
	return (
		<div
			style={{
				position: 'absolute',
				left: 120 + k * 580,
				top: CY,
				width: CW,
				height: CH,
				borderRadius: 30,
				background: C.card,
				border: `${active ? 5 : 3}px solid ${active ? C.gold : C.line}`,
				boxShadow: active ? '0 26px 60px rgba(60,45,25,.22)' : '0 10px 24px rgba(60,45,25,.10)',
				rotate: `y ${(1 - p) * 90}deg`,
				scale: `${0.94 + 0.08 * focus}`,
				opacity: active ? 1 : 0.62,
				overflow: 'hidden',
			}}
		>
			<div style={{height: 86, display: 'flex', alignItems: 'center', gap: 16, padding: '0 30px', borderBottom: `2px solid ${C.line}`}}>
				<div style={{width: 50, height: 50, borderRadius: 25, background: C.ink, color: C.gold, fontFamily: MONO, fontWeight: 700, fontSize: 28, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{k + 1}</div>
				<div style={{fontFamily: SANS, fontWeight: 900, fontSize: 38, color: C.ink}}>{title}</div>
			</div>
			<div style={{position: 'relative', height: CH - 86}}>{children}</div>
		</div>
	);
};

/** 09 省 Token 三招：每张卡里一个小剧场 */
export const S09Tips: React.FC = () => {
	const frame = useCurrentFrame();
	const P1 = at(ID, 1);
	const P2 = at(ID, 2);
	const P3 = at(ID, 3);
	const END = 99999;
	const strike = lin(frame, P1 + 30, P1 + 42);
	const clickAt = P2 + 40;
	const swept = lin(frame, clickAt + 2, clickAt + 16);
	const zapAt = P3 + 50;
	const {durationInFrames: D} = useVideoConfig();
	const OUT = D - 28;
	return (
		<SceneShell
			id={ID}
			shakes={[P1 + 42, zapAt]}
			punches={[P1, P2, P3]}
			doodles={[C.gold, C.green, C.orange]}
			shots={[
				{f: 0, x: 960, y: 220, z: 1.4},
				{f: P1, x: 390, y: 560, z: 1.4, r: -1},
				{f: P2, x: 970, y: 560, z: 1.4},
				{f: P3, x: 1550, y: 560, z: 1.4, r: 1},
				{f: D - 60, x: 960, y: 520, z: 1.0},
			]}
		>
			<Life inn="none" o={[960, 120]} out={OUT} outType="swipe" dir="up">
				<Heading at={at(ID, 0)} y={70} zh="省 Token 三招" en="three ways to save tokens" size={84} />
			</Life>
			{/* ① 说清楚 */}
			<Life inn="none" o={[380, 560]} out={OUT} outType="fall" dir="left">
			<TipCard k={0} on={P1} next={P2} title="一次说清楚">
				<div style={{position: 'absolute', left: 40, top: 40, padding: '18px 30px', background: '#EFE9DF', borderRadius: 22, fontFamily: SANS, fontWeight: 700, fontSize: 40, color: C.muted, rotate: `${strike >= 1 && frame < P1 + 56 ? Math.sin(frame * 2) * 3 : 0}deg`}}>
					帮我看看
					<div style={{position: 'absolute', left: 10, top: '50%', height: 8, width: `${strike * 95}%`, background: C.red, borderRadius: 4, rotate: '-6deg'}} />
				</div>
				{frame >= P1 + 42 ? <div style={{position: 'absolute', left: 300, top: 40, fontSize: 70, color: C.red, scale: `${pop(frame, P1 + 42, {damping: 7})}`}}>✗</div> : null}
				<div style={{position: 'absolute', left: 30, right: 30, top: 170, padding: '20px 26px', borderRadius: 20, border: `3px solid ${C.green}`, background: '#F1FBF5', translate: `0 ${(1 - pop(frame, P1 + 50)) * 260}px`, opacity: frame >= P1 + 50 ? 1 : 0}}>
					{[
						['目标', '改成给老板看的版本'],
						['材料', '附上原稿和数据'],
						['格式', '一页 PPT，三个要点'],
					].map(([a, b], i) => (
						<div key={a} style={{display: 'flex', gap: 14, alignItems: 'center', margin: '12px 0', fontFamily: SANS, fontSize: 30, opacity: lin(frame, P1 + 56 + i * 8, P1 + 62 + i * 8)}}>
							<span style={{color: C.green, fontWeight: 900, scale: `${pop(frame, P1 + 56 + i * 8, {damping: 7})}`}}>✓</span>
							<span style={{fontWeight: 900, color: C.ink}}>{a}</span>
							<span style={{color: C.muted}}>{b}</span>
						</div>
					))}
				</div>
			</TipCard>
			</Life>
			{/* ② 开新对话 */}
			<Life inn="none" o={[960, 560]} out={OUT + 3} outType="shrink" dir="left">
			<TipCard k={1} on={P2} next={P3} title="聊久了开新对话">
				{Array.from({length: 9}, (_, i) => (
					<div
						key={i}
						style={{
							position: 'absolute',
							left: i % 2 ? 150 : 40,
							top: 30 + i * 36,
							width: 300 - (i % 3) * 50,
							height: 22,
							borderRadius: 11,
							background: i % 2 ? '#F8D2BF' : '#DDE1FF',
							translate: `${swept * (i % 2 ? 700 : -700)}px ${swept * -80}px`,
							rotate: `${swept * (i % 2 ? 40 : -40)}deg`,
						}}
					/>
				))}
				<div style={{position: 'absolute', right: 30, top: 360, padding: '12px 22px', borderRadius: 16, background: C.blue, color: '#fff', fontFamily: SANS, fontWeight: 900, fontSize: 30, scale: `${frame >= clickAt && frame < clickAt + 6 ? 0.88 : 1}`}}>
					+ 新对话
				</div>
				{frame >= clickAt && frame < clickAt + 20 ? (
					<div style={{position: 'absolute', right: 70, top: 340, width: 100, height: 100, borderRadius: 50, border: `4px solid ${C.blue}`, scale: `${lin(frame, clickAt, clickAt + 20, 0.2, 2)}`, opacity: lin(frame, clickAt, clickAt + 20, 1, 0)}} />
				) : null}
				{/* 鼠标指针 */}
				<svg width={50} height={60} style={{position: 'absolute', left: lin(frame, P2 + 10, clickAt, 80, 400), top: lin(frame, P2 + 10, clickAt, 200, 395), scale: `${frame >= clickAt && frame < clickAt + 6 ? 0.85 : 1}`}}>
					<path d="M 4 4 L 4 46 L 16 36 L 26 56 L 34 52 L 24 32 L 40 32 Z" fill="#fff" stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
				</svg>
				{/* 小T 背着“旧账” */}
				<div style={{position: 'absolute', left: 40, top: 300, rotate: `${swept < 1 ? 10 : 0}deg`}}>
					<Bot px={8} mood={swept >= 1 ? 'happy' : 'tired'} />
				</div>
				<div
					style={{
						position: 'absolute',
						left: 150 + swept * 30,
						top: 330 + (swept >= 1 ? Math.min(130, (frame - clickAt - 16) ** 2 * 1.2) : 0),
						padding: '10px 14px',
						background: '#8A6A40',
						color: '#fff',
						fontFamily: KUAI,
						fontSize: 30,
						borderRadius: 12,
						rotate: `${swept * 50}deg`,
					}}
				>
					旧账
				</div>
			</TipCard>
			</Life>
			{/* ③ 小事小模型 */}
			<Life inn="none" o={[1540, 560]} out={OUT + 6} outType="fall" dir="right">
			<TipCard k={2} on={P3} next={END} title="小事用小模型">
				{/* 蚊子 */}
				<svg width={60} height={40} style={{position: 'absolute', left: 300 + Math.sin(frame * 0.3) * 40, top: 70 + Math.cos(frame * 0.45) * 20, opacity: frame >= zapAt + 6 ? 0 : 1}}>
					<ellipse cx={30} cy={24} rx={12} ry={7} fill={C.ink} />
					<ellipse cx={22} cy={12} rx={10 * Math.abs(Math.sin(frame * 1.7))} ry={6} fill="rgba(140,150,170,.6)" />
					<ellipse cx={38} cy={12} rx={10 * Math.abs(Math.sin(frame * 1.7))} ry={6} fill="rgba(140,150,170,.6)" />
				</svg>
				{frame >= zapAt ? <div style={{position: 'absolute', left: 290, top: 60, fontFamily: KUAI, fontSize: 52, color: C.red, scale: `${pop(frame, zapAt, {damping: 6})}`}}>啪！</div> : null}
				{/* 大炮机器人 */}
				<div style={{position: 'absolute', left: 30, top: 170, opacity: frame >= zapAt - 20 ? 0.35 : 1, filter: frame >= zapAt - 20 ? 'grayscale(1)' : 'none'}}>
					<Bot px={11} color="#7B5CF0" />
					<div style={{position: 'absolute', left: 150, top: 40, width: 150, height: 56, background: '#3A3D48', borderRadius: 12, rotate: '-28deg', transformOrigin: '0 50%'}} />
					<div style={{position: 'absolute', left: 20, top: 200, fontFamily: MONO, fontWeight: 700, fontSize: 30, color: C.red}}>大模型 ¥¥¥</div>
				</div>
				{/* 小模型 + 苍蝇拍 */}
				{frame >= zapAt - 20 ? (
					<div style={{position: 'absolute', left: 300, top: 260, scale: `${pop(frame, zapAt - 20)}`}}>
						<Bot px={7} color={C.green} mood={frame >= zapAt ? 'happy' : 'idle'} />
						<div style={{position: 'absolute', left: 90, top: -60, width: 12, height: 110, background: '#8A6A40', transformOrigin: '50% 100%', rotate: `${frame >= zapAt ? -10 : -70}deg`}}>
							<div style={{position: 'absolute', left: -30, top: -50, width: 72, height: 60, borderRadius: 10, background: 'repeating-linear-gradient(0deg, #3FB27F 0 6px, #A8E6C6 6px 12px)'}} />
						</div>
						<div style={{position: 'absolute', left: 0, top: 130, fontFamily: MONO, fontWeight: 700, fontSize: 30, color: C.green}}>小模型 ¥</div>
					</div>
				) : null}
			</TipCard>
			</Life>
			<Sfx name="pop" at={at(ID, 0)} vol={0.4} />
			<Sfx name="whoosh" at={P1} vol={0.4} />
			<Sfx name="error" at={P1 + 38} vol={0.4} />
			{[0, 1, 2].map((i) => (
				<Sfx key={i} name="pop" at={P1 + 56 + i * 8} vol={0.35} />
			))}
			<Sfx name="whoosh" at={P2} vol={0.4} />
			<Sfx name="click" at={clickAt} vol={0.7} />
			<Sfx name="whoosh" at={clickAt + 2} vol={0.5} />
			<Sfx name="boing" at={clickAt + 20} vol={0.35} />
			<Sfx name="whoosh" at={P3} vol={0.4} />
			<Sfx name="pop" at={zapAt - 20} vol={0.4} />
			<Sfx name="stamp" at={zapAt} vol={0.6} />
		</SceneShell>
	);
};
