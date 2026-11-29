import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {Life} from '../components/Motion';
import {Cow} from '../components/Pixel';
import {SceneShell, Sfx} from '../components/Ui';
import {at, lin, pop} from '../lib';
import {C, KUAI, MONO, SANS, SERIF} from '../theme';

const ID = 'anx';

/** 竖向 Token 电量条 */
const Meter: React.FC<{v: number; x: number; y: number; warn?: boolean}> = ({v, x, y, warn}) => {
	const frame = useCurrentFrame();
	const col = v < 0.15 ? C.red : v < 0.5 ? C.gold : C.green;
	return (
		<div style={{position: 'absolute', left: x, top: y}}>
			<div style={{position: 'absolute', left: 50, top: -24, width: 60, height: 26, background: C.ink, borderRadius: '8px 8px 0 0'}} />
			<div style={{width: 160, height: 380, border: `8px solid ${C.ink}`, borderRadius: 22, background: '#fff', position: 'relative', overflow: 'hidden'}}>
				<div style={{position: 'absolute', left: 8, right: 8, bottom: 8, height: `calc(${v * 100}% - 16px)`, minHeight: 4, borderRadius: 10, background: col, opacity: warn && v < 0.15 ? (Math.floor(frame / 4) % 2 ? 1 : 0.35) : 1}} />
				<div style={{position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', fontFamily: MONO, fontWeight: 700, fontSize: 44, color: C.ink}}>{Math.round(v * 100)}%</div>
			</div>
		</div>
	);
};

/** 08 两种焦虑：左边额度狂掉，右边放假前用不完、举牌送人 */
export const S08Anx: React.FC = () => {
	const frame = useCurrentFrame();
	const L0 = at(ID, 0);
	const L1 = at(ID, 1);
	const drain = lin(frame, L0 + 10, L0 + 70, 1, 0.03, (t) => t * t);
	const rightOn = lin(frame, L1 - 8, L1 + 6);
	const split = lin(frame, 0, 16);
	const walk = frame - L1;
	const {durationInFrames: D} = useVideoConfig();
	const OUT = D - 26;
	return (
		<SceneShell
			id={ID}
			shakes={[L0 + 70]}
			punches={[L1]}
			doodles={[C.red, C.blue, C.gold]}
			shots={[
				{f: 0, x: 480, y: 520, z: 1.26, r: -1},
				{f: L0 + 66, x: 470, y: 620, z: 1.34},
				{f: L1, x: 1440, y: 520, z: 1.26, r: 1},
				{f: L1 + 40, x: 1440, y: 580, z: 1.2},
				{f: D - 56, x: 960, y: 540, z: 1.0},
			]}
		>
			<div style={{position: 'absolute', left: 0, top: 0, width: 960, height: 1080, background: 'rgba(229,72,77,.10)'}} />
			<div style={{position: 'absolute', left: 960, top: 0, width: 960, height: 1080, background: `rgba(84,104,242,${0.04 + 0.08 * rightOn})`}} />
			<div style={{position: 'absolute', left: 956, top: 0, width: 8, height: 1080 * split, background: C.ink}} />
			{/* 左 */}
			<Life inn="none" o={[480, 540]} out={OUT} outType="swipe" dir="left">
			<div style={{position: 'absolute', left: 0, width: 960, top: 80, textAlign: 'center', fontFamily: SERIF, fontWeight: 900, fontSize: 72, color: C.red, scale: `${pop(frame, L0)}`}}>
				焦虑 A：用太快
			</div>
			<Life at={4} inn="unfold" o={[280, 300]}>
				<Meter v={drain} x={200} y={300} warn />
			</Life>
			<Life at={9} inn="drop" o={[580, 600]}>
				<div style={{position: 'absolute', left: 470, top: 330}}>
					<Cow px={14} mood={drain < 0.2 ? 'shock' : 'sad'} sweat />
				</div>
			</Life>
			{drain < 0.2 ? (
				<div style={{position: 'absolute', left: 330, top: 770, background: C.red, color: '#fff', fontFamily: KUAI, fontSize: 50, padding: '8px 26px', borderRadius: 14, rotate: `${Math.sin(frame * 1.3) * 4}deg`, scale: `${pop(frame, L0 + 62, {damping: 7})}`}}>
					额度告急！！
				</div>
			) : null}
			</Life>
			{/* 右 */}
			<Life inn="none" o={[1440, 540]} out={OUT + 2} outType="swipe" dir="right">
			<div style={{opacity: 0.35 + 0.65 * rightOn}}>
				<div style={{position: 'absolute', left: 960, width: 960, top: 80, textAlign: 'center', fontFamily: SERIF, fontWeight: 900, fontSize: 72, color: C.blue, scale: `${frame >= L1 ? pop(frame, L1) : 1}`}}>
					焦虑 B：用不完
				</div>
				{/* 日历 */}
				<Life at={L1 - 6} inn="swing" o={[1060, 260]}>
				<div style={{position: 'absolute', left: 1060, top: 260, width: 230, height: 250, borderRadius: 20, background: '#fff', border: `6px solid ${C.ink}`, overflow: 'hidden'}}>
					<div style={{height: 64, background: C.red, color: '#fff', fontFamily: SANS, fontWeight: 900, fontSize: 30, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>明天</div>
					<div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 84, color: C.ink, textAlign: 'center', marginTop: 20, rotate: `x ${frame >= L1 ? lin(frame, L1, L1 + 12, 90, 0) : 0}deg`}}>放假</div>
				</div>
				</Life>
				<Life at={L1 + 2} inn="rise" o={[1190, 780]}>
					<Meter v={0.8} x={1110} y={590} />
				</Life>
				{/* 举牌的牛马，左右踱步 */}
				<Life at={L1 + 6} inn="slide" dir="right" o={[1500, 600]}>
				<div style={{position: 'absolute', left: 1400 + Math.sin(Math.max(0, walk) * 0.08) * 60, top: 470 + Math.abs(Math.sin(Math.max(0, walk) * 0.3)) * -14}}>
					<div style={{position: 'absolute', left: -40, top: -170, width: 300, padding: '14px 10px', background: C.gold, border: `5px solid ${C.ink}`, borderRadius: 12, textAlign: 'center', fontFamily: KUAI, fontSize: 38, color: C.ink, rotate: `${Math.sin(frame * 0.2) * 5}deg`}}>
						Token 送人
						<br />
						要不要？
					</div>
					<div style={{position: 'absolute', left: 100, top: -20, width: 10, height: 60, background: '#8A6A40'}} />
					<Cow px={12} mood="happy" />
				</div>
				</Life>
				{/* 同事摆手 */}
				{[0, 1].map((i) =>
					frame >= L1 + 20 + i * 8 ? (
						<div key={i} style={{position: 'absolute', left: 1690, top: 560 + i * 120, background: '#fff', border: `4px solid ${C.ink}`, borderRadius: 18, padding: '6px 16px', fontFamily: KUAI, fontSize: 34, scale: `${pop(frame, L1 + 20 + i * 8)}`}}>
							{i ? '我也有剩…' : '不用不用'}
						</div>
					) : null,
				)}
			</div>
			</Life>
			<Sfx name="pop" at={L0} vol={0.4} />
			{Array.from({length: 8}, (_, i) => (
				<Sfx key={i} name="click" at={L0 + 12 + i * 7} vol={0.25} />
			))}
			<Sfx name="error" at={L0 + 62} vol={0.5} />
			<Sfx name="pop" at={L1} vol={0.4} />
			<Sfx name="notify" at={L1 + 20} vol={0.3} />
			<Sfx name="notify" at={L1 + 28} vol={0.3} />
		</SceneShell>
	);
};
