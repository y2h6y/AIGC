import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {Life} from '../components/Motion';
import {Cow, Laptop} from '../components/Pixel';
import {L} from '../components/Depth';
import {Card, Roll, SceneShell, Sfx, Stamp} from '../components/Ui';
import {at, lin, pop} from '../lib';
import {C, MONO, SANS} from '../theme';

const ID = 'hook';

/** 01 钩子：领导消息 → 牛马震惊 → Token 用量爆表 → 盖章「超额」 */
export const S01Hook: React.FC = () => {
	const frame = useCurrentFrame();
	const NOTI = 6;
	const SHOCK = at(ID, 0, 0.25);
	const USAGE = at(ID, 1, 0);
	const STAMP = at(ID, 1, 1.9);
	const mood = frame >= STAMP + 4 ? 'dizzy' : frame >= SHOCK ? 'shock' : 'happy';
	const usage = lin(frame, USAGE + 4, USAGE + 44, 0, 1284000, (t) => t);
	const bar = lin(frame, USAGE + 4, USAGE + 44, 0, 1.38, (t) => t);
	const {durationInFrames: D} = useVideoConfig();
	const OUT = D - 26;
	return (
		<SceneShell id={ID} shakes={[STAMP]}
			punches={[SHOCK, STAMP]}
			orbit={[{at: STAMP + 10, dur: 64, yaw: 30, pitch: 9}]}
			doodles={[C.gold, C.orange, C.blue, C.green]}
			shots={[
				{f: 0, x: 470, y: 470, z: 1.34},
				{f: NOTI + 10, x: 1300, y: 320, z: 1.22},
				{f: SHOCK + 4, x: 480, y: 430, z: 1.4, r: -1.6},
				{f: USAGE, x: 1020, y: 500, z: 1.06, r: 0.6},
				{f: USAGE + 30, x: 1330, y: 600, z: 1.22},
				{f: STAMP + 10, x: 960, y: 540, z: 1.0},
				{f: STAMP + 74, x: 900, y: 520, z: 1.06},
			]}
		>
			{/* 牛马（后） */}
			<L z={-60}>
				<Life at={0} inn="drop" o={[480, 760]} out={OUT} outType="toss" dir="left">
					<div style={{position: 'absolute', left: 190, top: 210, scale: `${frame >= STAMP ? 1 - lin(frame, STAMP, STAMP + 10, 0, 0.06) : 1}`}}>
						<Cow px={24} mood={mood} sweat={frame >= SHOCK} />
					</div>
				</Life>
			</L>
			{/* 电脑 + 桌面（前） */}
			<L z={70}>
				<Life at={3} inn="rise" o={[470, 770]} out={OUT + 3} outType="fall" dir="left">
					<div style={{position: 'absolute', left: 190, top: 210, scale: `${frame >= STAMP ? 1 - lin(frame, STAMP, STAMP + 10, 0, 0.06) : 1}`}}>
						<div style={{position: 'absolute', left: 40, top: 330}}>
							<Laptop px={22} />
						</div>
					</div>
					<div style={{position: 'absolute', left: 110, top: 750, width: 720, height: 30, background: '#C9A877', borderRadius: 8, boxShadow: '0 14px 0 #A9875A'}} />
				</Life>
			</L>
			{/* 领导消息（最远的卡片） */}
			<L z={-140}>
			<Life inn="none" o={[1360, 250]} out={OUT + 1} outType="swipe" dir="up">
			<Card at={NOTI} x={960} y={170} w={800} from="top" tilt={-2}>
				<div style={{display: 'flex', alignItems: 'center', gap: 22, padding: '26px 30px'}}>
					<div style={{width: 84, height: 84, borderRadius: 42, background: C.ink, color: '#fff', fontFamily: SANS, fontWeight: 900, fontSize: 40, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
						领
					</div>
					<div style={{flex: 1}}>
						<div style={{fontFamily: SANS, fontSize: 26, color: C.muted}}>领导 · 刚刚</div>
						<div style={{fontFamily: SANS, fontWeight: 700, fontSize: 40, color: C.ink, marginTop: 4, height: 56}}>
							{frame < NOTI + 16
								? [0, 1, 2].map((i) => (
										<span key={i} style={{display: 'inline-block', width: 14, height: 14, borderRadius: 7, background: C.muted, marginRight: 10, translate: `0 ${Math.sin(frame * 0.5 - i) * 6}px`}} />
									))
								: '下午来我办公室一趟。'}
						</div>
					</div>
					<div style={{width: 36, height: 36, borderRadius: 18, background: C.red, color: '#fff', fontFamily: MONO, fontWeight: 700, fontSize: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', scale: `${1 + 0.15 * Math.sin(frame * 0.4)}`}}>
						1
					</div>
				</div>
			</Card>
			</Life>
			</L>
			{/* Token 用量卡（中） */}
			<L z={90}>
			<Life inn="none" o={[1360, 615]} out={OUT + 4} outType="tvOff">
			<Card at={USAGE} x={960} y={450} w={800} h={330} from="right" tilt={1.5}>
				<div style={{padding: '30px 36px'}}>
					<div style={{fontFamily: SANS, fontSize: 28, color: C.muted, letterSpacing: 4}}>本月 TOKEN 用量</div>
					<div style={{marginTop: 14}}>
						<Roll value={usage} size={96} color={bar > 1 ? C.red : C.ink} />
					</div>
					<div style={{marginTop: 26, height: 26, borderRadius: 13, background: '#EFE9DF', position: 'relative', overflow: 'visible'}}>
						<div
							style={{
								position: 'absolute',
								left: 0,
								top: 0,
								bottom: 0,
								width: `${bar * 100}%`,
								borderRadius: 13,
								background: bar > 1 ? `repeating-linear-gradient(45deg, ${C.red} 0 18px, #FF7A7E 18px 36px)` : C.gold,
								backgroundPosition: `${frame * 4}px 0`,
							}}
						/>
						<div style={{position: 'absolute', left: '100%', top: -14, width: 4, height: 54, background: C.ink}} />
						<div style={{position: 'absolute', left: 'calc(100% - 64px)', top: 34, fontFamily: MONO, fontSize: 20, color: C.muted}}>额度</div>
					</div>
				</div>
			</Card>
			</Life>
			</L>
			{/* 印章（最靠前） */}
			<L z={260}>
				<Life inn="none" o={[1560, 660]} out={OUT} outType="toss" dir="right">
					<Stamp at={STAMP} x={1420} y={600} text="超额" size={84} />
				</Life>
			</L>
			{/* 打字声 */}
			{[0, 3, 7, 10].map((i) => (
				<Sfx key={i} name="type" at={i} vol={0.4} />
			))}
			<Sfx name="notify" at={NOTI + 2} />
			<Sfx name="boing" at={SHOCK} />
			<Sfx name="whoosh" at={USAGE} vol={0.5} />
			{Array.from({length: 10}, (_, i) => (
				<Sfx key={`c${i}`} name="click" at={USAGE + 6 + i * 4} vol={0.25} />
			))}
			<Sfx name="error" at={USAGE + 34} vol={0.4} />
			<Sfx name="stamp" at={STAMP} vol={0.8} />
			{/* 震惊感叹号 */}
			<L z={160}>
				<Life at={SHOCK} inn="stretch" o={[680, 260]} out={STAMP - 14} outType="toss" dir="right">
					<div style={{position: 'absolute', left: 640, top: 130, fontFamily: SANS, fontWeight: 900, fontSize: 150, color: C.red, scale: `${pop(frame, SHOCK, {damping: 7})}`, rotate: '12deg'}}>!</div>
				</Life>
			</L>
		</SceneShell>
	);
};
