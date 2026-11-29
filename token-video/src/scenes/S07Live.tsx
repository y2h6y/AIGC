import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {Life} from '../components/Motion';
import {L} from '../components/Depth';
import {Coin, Cow} from '../components/Pixel';
import {Confetti, Roll, SceneShell, Sfx} from '../components/Ui';
import {at, fmt, lin, pop, rand} from '../lib';
import {C, KUAI, MONO, PIXEL, SANS} from '../theme';

const ID = 'live';
const DANMU = ['3、2、1 上链接！', '囤 Token 比囤口红香', '已抢到 ✓', '老板：我自费上班了', '给 AI 加满油', '抢到了！！', '口红可以等，额度不能等', '年终总结有救了', '0.01 元？？', '手慢无'];
const PX = 700;
const PW = 520;

const Bg: React.FC = () => (
	<AbsoluteFill style={{background: 'linear-gradient(135deg, #2A1240 0%, #5A1A4E 55%, #8C2A4A 100%)'}}>
		<AbsoluteFill style={{background: 'radial-gradient(circle at 50% 50%, rgba(255,120,180,.25), rgba(0,0,0,0) 60%)'}} />
	</AbsoluteFill>
);

/** 07 双十一直播间：口红翻面变 Token、弹幕满屏、半小时卖出十万份 */
export const S07Live: React.FC = () => {
	const frame = useCurrentFrame();
	const FLIP = at(ID, 0, 2.9);
	const L1 = at(ID, 1, 0);
	const {durationInFrames: D} = useVideoConfig();
	const OUT = D - 26;
	const flipP = lin(frame, FLIP, FLIP + 14, 0, 1);
	const showToken = flipP >= 0.5;
	const mins = lin(frame, L1, L1 + 40, 0, 30, (t) => t);
	const sold = lin(frame, L1, L1 + 40, 0, 100000, (t) => t);
	return (
		<SceneShell id={ID} bg={<Bg />} punches={[FLIP, L1 + 40]} shakes={[L1 + 40]} orbit={[{at: L1 + 44, dur: 56, yaw: 24, pitch: 7}]}
			fill="#4A1848"
			doodles={[C.gold, '#FF7AB6', '#FFFFFF']}
			shots={[
				{f: 0, x: 960, y: 500, z: 1.14},
				{f: FLIP - 6, x: 960, y: 800, z: 1.36, r: -1},
				{f: L1, x: 1100, y: 480, z: 1.05},
				{f: L1 + 22, x: 1500, y: 420, z: 1.28, r: 1},
				{f: L1 + 44, x: 960, y: 540, z: 1.0},
				{f: L1 + 110, x: 960, y: 520, z: 1.05},
			]}
		>
			{/* 弹幕：满屏横飞 */}
			{DANMU.map((d, i) => {
				const speed = 7 + rand(i, 1) * 6;
				const x = 1960 - ((frame - i * 9) * speed) % 2600;
				return (
					<L key={i} z={150 + (i % 3) * 110}>
					<div style={{position: 'absolute', left: x, top: 70 + (i % 7) * 120, fontFamily: KUAI, fontSize: 40 + (i % 3) * 8, color: i % 4 === 0 ? C.gold : '#fff', opacity: 0.85, whiteSpace: 'nowrap', textShadow: '0 3px 8px rgba(0,0,0,.4)'}}>
						{d}
					</div>
					</L>
				);
			})}
			{/* 左：双十一大字 */}
			<L z={120}>
			<Life inn="none" o={[300, 520]} out={OUT} outType="swipe" dir="left">
			<div style={{position: 'absolute', left: 110, top: 300}}>
				<div style={{fontFamily: PIXEL, fontSize: 96, color: '#fff', textShadow: `8px 8px 0 ${C.red}`, scale: `${pop(frame, 4)}`}}>11.11</div>
				<div style={{fontFamily: KUAI, fontSize: 64, color: C.gold, marginTop: 30, opacity: lin(frame, 12, 22)}}>今年抢的是……</div>
			</div>
						</Life>
			</L>
			{/* 手机直播间 */}
			<L z={-30}>
			<Life inn="none" o={[960, 500]} out={OUT + 2} outType="tvOff">
			<div style={{position: 'absolute', left: PX, top: 70, width: PW, height: 860, borderRadius: 60, background: '#111', padding: 14, scale: `${pop(frame, 0, {damping: 12})}`, boxShadow: '0 40px 80px rgba(0,0,0,.45)'}}>
				<div style={{position: 'relative', width: '100%', height: '100%', borderRadius: 48, overflow: 'hidden', background: 'linear-gradient(180deg, #FFD9E4, #FFF0E6)'}}>
					<div style={{position: 'absolute', left: 20, top: 26, display: 'flex', gap: 10, alignItems: 'center'}}>
						<div style={{background: C.red, color: '#fff', fontFamily: SANS, fontWeight: 900, fontSize: 22, padding: '4px 12px', borderRadius: 8}}>● LIVE</div>
						<div style={{background: 'rgba(0,0,0,.35)', color: '#fff', fontFamily: MONO, fontSize: 20, padding: '4px 12px', borderRadius: 8}}>{fmt(lin(frame, 0, 200, 31200, 58600, (t) => t))} 人在看</div>
					</div>
					{/* 主播：戴耳麦的牛马 */}
					<div style={{position: 'absolute', left: 110, top: 120}}>
						<Cow px={18} mood={showToken ? 'sparkle' : 'happy'} />
						<div style={{position: 'absolute', left: -10, top: 60, width: 310, height: 140, border: `10px solid ${C.ink}`, borderBottom: 'none', borderRadius: '150px 150px 0 0'}} />
						<div style={{position: 'absolute', left: 250, top: 160, width: 70, height: 16, background: C.ink, borderRadius: 8, rotate: '20deg'}} />
					</div>
					{/* 商品卡：口红翻面变 Token */}
					<div style={{position: 'absolute', left: 24, right: 24, bottom: 30, height: 210, borderRadius: 24, background: '#fff', boxShadow: '0 10px 30px rgba(0,0,0,.15)', display: 'flex', alignItems: 'center', padding: '0 22px', gap: 22}}>
						<div style={{width: 150, height: 150, borderRadius: 18, background: '#FFF3F0', display: 'flex', alignItems: 'center', justifyContent: 'center', scale: `${Math.abs(Math.cos(flipP * Math.PI))} 1`}}>
							{showToken ? (
								<Coin size={120} spin={0} />
							) : (
								<svg width={70} height={130}>
									<rect x={15} y={60} width={40} height={66} rx={6} fill="#C9A15A" />
									<path d="M 20 60 L 20 22 L 50 6 L 50 60 Z" fill={C.red} />
								</svg>
							)}
						</div>
						<div>
							<div style={{fontFamily: SANS, fontWeight: 900, fontSize: 34, color: C.ink}}>{showToken ? 'AI 办公月卡' : '经典口红'}</div>
							<div style={{fontFamily: SANS, fontSize: 22, color: C.muted, marginTop: 4}}>{showToken ? '内含海量 Token' : '#正红色'}</div>
							<div style={{fontFamily: MONO, fontWeight: 700, fontSize: 46, color: C.red, marginTop: 6}}>{showToken ? '¥0.01' : '¥299'}</div>
						</div>
					</div>
					{/* 点赞爱心 */}
					{Array.from({length: 18}, (_, i) => {
						const t = (frame + i * 13) % 70;
						return (
							<div key={i} style={{position: 'absolute', left: 400 + Math.sin(t * 0.15 + i) * 30, top: 600 - t * 7, fontSize: 34 + (i % 3) * 8, opacity: 1 - t / 70, color: [C.red, '#FF7AB6', C.gold][i % 3]}}>
								♥
							</div>
						);
					})}
				</div>
			</div>
						</Life>
			</L>
			{/* 右：计时 + 销量 */}
			<L z={60}>
			<Life inn="none" o={[1500, 420]} out={OUT} outType="toss" dir="right">
			{frame >= L1 ? (
				<div style={{position: 'absolute', left: 1300, top: 270, scale: `${pop(frame, L1)}`}}>
					<div style={{fontFamily: MONO, fontSize: 30, color: 'rgba(255,255,255,.7)', letterSpacing: 4}}>开卖后</div>
					<div style={{fontFamily: MONO, fontWeight: 700, fontSize: 92, color: '#fff'}}>{String(Math.floor(mins)).padStart(2, '0')}:{String(Math.floor((mins % 1) * 60)).padStart(2, '0')}</div>
					<div style={{fontFamily: MONO, fontSize: 30, color: 'rgba(255,255,255,.7)', letterSpacing: 4, marginTop: 30}}>已售（份）</div>
					<Roll value={sold} size={110} color={C.gold} />
				</div>
			) : null}
						</Life>
			</L>
			<L z={260}>
				<Confetti at={L1 + 40} x={1500} y={500} n={80} />
			</L>
			<Sfx name="pop" at={4} vol={0.4} />
			<Sfx name="whoosh" at={FLIP} vol={0.45} />
			<Sfx name="sparkle" at={FLIP + 7} vol={0.5} />
			{Array.from({length: 12}, (_, i) => (
				<Sfx key={i} name="coin" at={L1 + 2 + i * 3.3} vol={0.2} />
			))}
			<Sfx name="cash" at={L1 + 40} vol={0.7} />
		</SceneShell>
	);
};
