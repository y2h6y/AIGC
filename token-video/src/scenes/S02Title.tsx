import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {Life} from '../components/Motion';
import {Coin, Cow} from '../components/Pixel';
import {SceneShell, Sfx} from '../components/Ui';
import {lin, pop, rand} from '../lib';
import {C, GARA, SANS, SERIF} from '../theme';

const ID = 'title';
const FLOOR = 840;

/** 一枚会弹跳的硬币（确定性物理：重力 + 反弹衰减） */
const FallingCoin: React.FC<{i: number}> = ({i}) => {
	const frame = useCurrentFrame();
	const t0 = rand(i, 1) * 50;
	const t = (frame - t0) / 30;
	if (t < 0) return null;
	const x0 = 80 + rand(i, 2) * 1760;
	const vx = (rand(i, 3) - 0.5) * 160;
	const g = 2600;
	const size = 44 + rand(i, 4) * 40;
	// 解析式反弹：每次落地速度 ×0.45
	let y = -120;
	let v = 0;
	let tt = t;
	let h = FLOOR - size - y;
	let first = Math.sqrt((2 * h) / g);
	if (tt < first) y = -120 + 0.5 * g * tt * tt;
	else {
		tt -= first;
		v = g * first * 0.45;
		y = FLOOR - size;
		while (v > 60) {
			const dur = (2 * v) / g;
			if (tt < dur) {
				y = FLOOR - size - (v * tt - 0.5 * g * tt * tt);
				break;
			}
			tt -= dur;
			v *= 0.45;
		}
		h = 0;
		first = 0;
	}
	return <Coin size={size} spin={frame * (6 + rand(i, 5) * 10)} style={{position: 'absolute', left: x0 + vx * t, top: y}} />;
};

/** 02 片名：字母掉落挤压回弹 + 硬币雨 + 牛马掏空钱包（飞出飞蛾） */
export const S02Title: React.FC = () => {
	const frame = useCurrentFrame();
	const word = ['T', 'o', 'k', 'e', 'n', ' ', '焦', '虑'];
	const MOTH = 46;
	const {durationInFrames: D} = useVideoConfig();
	const OUT = D - 26;
	return (
		<SceneShell
			id={ID}
			punches={[22]}
			doodles={[C.gold, C.orange, C.goldD]}
			shots={[
				{f: 0, x: 960, y: 330, z: 1.28, r: -1.2},
				{f: 30, x: 960, y: 420, z: 1.04, r: 0.4},
				{f: 60, x: 1080, y: 520, z: 1.1, drift: 0.02},
			]}
		>
			{Array.from({length: 26}, (_, i) => (
				<FallingCoin key={i} i={i} />
			))}
			<Life inn="none" o={[960, 420]} out={OUT} outType="suck" to={[1580, 980]}>
			<div style={{position: 'absolute', left: 0, right: 0, top: 200, textAlign: 'center'}}>
				<div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 210, color: C.ink, letterSpacing: 6, lineHeight: 1}}>
					{word.map((ch, i) => {
						const a = 4 + i * 3;
						const p = pop(frame, a, {damping: 8, stiffness: 200});
						const squash = frame >= a ? 1 + Math.sin(Math.min(1, (frame - a) / 10) * Math.PI) * 0.25 * Math.exp(-(frame - a) / 10) : 1;
						return (
							<span
								key={i}
								style={{
									display: 'inline-block',
									width: ch === ' ' ? 60 : undefined,
									color: i >= 6 ? C.orange : C.ink,
									translate: `0 ${(1 - p) * -700}px`,
									scale: `${squash} ${1 / squash}`,
									transformOrigin: '50% 100%',
								}}
							>
								{ch}
							</span>
						);
					})}
				</div>
				{/* 金色笔刷下划线 */}
				<svg width={1100} height={60} style={{marginTop: 10}}>
					<path d="M 20 36 C 260 14, 620 50, 1080 22" stroke={C.gold} strokeWidth={22} fill="none" strokeLinecap="round" strokeDasharray={1200} strokeDashoffset={1200 * (1 - lin(frame, 26, 46))} />
				</svg>
				<div style={{fontFamily: GARA, fontSize: 46, color: C.goldD, opacity: lin(frame, 34, 48), marginTop: -6}}>token anxiety</div>
				<div style={{fontFamily: SANS, fontWeight: 700, fontSize: 40, color: C.ink, opacity: lin(frame, 40, 54), marginTop: 10, letterSpacing: 6}}>
					打工人的第三次「自费上班」
				</div>
			</div>
			</Life>
			{/* 牛马从右下探出，翻出空钱包 */}
			<Life inn="none" o={[1640, 900]} out={OUT + 6} outType="fall" dir="right">
			<div style={{position: 'absolute', left: 1530, top: 1080 - 380 * pop(frame, 30, {damping: 10})}}>
				<Cow px={14} mood={frame > MOTH + 10 ? 'sad' : 'normal'} body={false} />
				<div style={{position: 'absolute', left: -70, top: 150, width: 120, height: 84, background: '#7A4A2A', borderRadius: 12, rotate: '-14deg', border: '4px solid #4E2E18'}}>
					<div style={{position: 'absolute', left: 10, right: 10, bottom: -26, height: 30, background: '#E9DCC6', borderRadius: '0 0 10px 10px', border: '3px solid #B9A88C'}} />
				</div>
				{frame > MOTH
					? (() => {
							const t = frame - MOTH;
							const wing = Math.abs(Math.sin(t * 0.8));
							return (
								<svg width={70} height={50} style={{position: 'absolute', left: -60 - t * 6 + Math.sin(t * 0.3) * 20, top: 120 - t * 7}}>
									<ellipse cx={20} cy={25} rx={18 * wing + 3} ry={14} fill="#B8AE9C" />
									<ellipse cx={50} cy={25} rx={18 * wing + 3} ry={14} fill="#B8AE9C" />
									<rect x={32} y={12} width={6} height={28} rx={3} fill="#6B6355" />
								</svg>
							);
						})()
					: null}
			</div>
			</Life>
			{[0, 1, 2, 3, 4, 6, 7].map((i) => (
				<Sfx key={i} name="pop" at={4 + i * 3 + 6} vol={0.35} />
			))}
			{[10, 18, 27, 33, 41].map((t, i) => (
				<Sfx key={`c${i}`} name="coin" at={t} vol={0.25} />
			))}
			<Sfx name="boing" at={MOTH} vol={0.35} />
			<Sfx name="whoosh" at={OUT} vol={0.3} />
		</SceneShell>
	);
};
