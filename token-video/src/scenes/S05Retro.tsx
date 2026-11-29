import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {Life} from '../components/Motion';
import {SceneShell, Sfx} from '../components/Ui';
import {at, lin, pop, rand, scene} from '../lib';
import {KUAI, PIXEL} from '../theme';

const ID = 'retro';
// GameBoy 四色
const G0 = '#0F380F';
const G1 = '#306230';
const G2 = '#8BAC0F';
const G3 = '#9BBC0F';

const Bg: React.FC = () => {
	const frame = useCurrentFrame();
	return (
		<AbsoluteFill style={{background: G3}}>
			<AbsoluteFill style={{background: `repeating-linear-gradient(0deg, rgba(15,56,15,.08) 0 3px, rgba(0,0,0,0) 3px 6px)`, translate: `0 ${(frame * 0.6) % 6}px`}} />
			{Array.from({length: 40}, (_, i) => (
				<div key={i} style={{position: 'absolute', left: rand(i, 1) * 1920, top: ((rand(i, 2) * 1080 + frame * (1 + rand(i, 3) * 2)) % 1180) - 50, width: 12, height: 12, background: G2}} />
			))}
		</AbsoluteFill>
	);
};

/** 05 回到 2012：像素诺基亚 + 贪吃蛇吃掉流量 + 200M 进度条见底 */
export const S05Retro: React.FC = () => {
	const frame = useCurrentFrame();
	const L0 = at(ID, 0, 0);
	const EMPTY = L0 + Math.round(scene(ID).lines[0].dur * 0.9);
	const {durationInFrames: D} = useVideoConfig();
	const OUT = D - 26;
	const T2 = at(ID, 0, 2.2);
	const drain = lin(frame, L0 + 10, EMPTY, 200, 3, (t) => t);
	const empty = frame >= EMPTY;
	const phoneIn = pop(frame, 2, {damping: 10});
	// 贪吃蛇：沿屏幕内网格绕圈
	const cell = 22;
	const cols = 14;
	const rows = 7;
	const perim = (cols + rows) * 2 - 4;
	const head = Math.floor(frame / 2);
	const len = 6 + Math.floor((200 - drain) / 20);
	const pos = (k: number) => {
		const s = ((k % perim) + perim) % perim;
		if (s < cols) return [s, 0];
		if (s < cols + rows - 1) return [cols - 1, s - cols + 1];
		if (s < cols * 2 + rows - 2) return [cols - 1 - (s - cols - rows + 2), rows - 1];
		return [0, rows - 1 - (s - cols * 2 - rows + 3)];
	};
	return (
		<SceneShell
			id={ID}
			bg={<Bg />}
			fill={G3}
			shakes={empty ? [EMPTY] : []}
			doodles={[G0, G1, G2]}
			shots={[
				{f: 0, x: 520, y: 330, z: 1.36, r: -1.5},
				{f: 40, x: 500, y: 450, z: 1.18},
				{f: L0 + 50, x: 1340, y: 500, z: 1.12},
				{f: EMPTY - 30, x: 1340, y: 330, z: 1.48},
				{f: EMPTY + 10, x: 1200, y: 420, z: 1.24, r: 1.5},
			]}
		>
			{/* 年份翻牌 */}
			<Life inn="none" o={[440, 290]} out={OUT} outType="tvOff">
			<div style={{position: 'absolute', left: 140, top: 210, fontFamily: PIXEL, fontSize: 150, color: G0, letterSpacing: 8}}>
				{'2012'.split('').map((d, i) => {
					const p = lin(frame, 4 + i * 4, 14 + i * 4, 0, 1);
					return (
						<span key={i} style={{display: 'inline-block', rotate: `x ${(1 - p) * 90}deg`, opacity: p}}>
							{d}
						</span>
					);
				})}
			</div>
			</Life>
			<Life at={20} inn="slide" dir="left" o={[400, 460]} out={OUT + 2} outType="swipe">
				<div style={{position: 'absolute', left: 150, top: 420, fontFamily: KUAI, fontSize: 64, color: G1}}>
					每月流量：<span style={{color: G0}}>200M</span>
				</div>
			</Life>
			<Life at={T2} inn="slide" dir="left" o={[400, 545]} out={OUT + 4} outType="swipe">
				<div style={{position: 'absolute', left: 150, top: 520, fontFamily: KUAI, fontSize: 46, color: G1}}>
					看图先想想，视频不敢点
				</div>
			</Life>
			{/* 像素手机 */}
			<Life inn="none" o={[1340, 500]} out={OUT + 1} outType="tvOff">
			<div style={{position: 'absolute', left: 1080, top: 90, width: 520, height: 820, scale: `${phoneIn}`, rotate: `${Math.sin(frame * 0.08) * 2}deg`}}>
				<div style={{position: 'absolute', inset: 0, background: G1, border: `12px solid ${G0}`, borderRadius: 60, boxShadow: `20px 20px 0 ${G0}`}} />
				<div style={{position: 'absolute', left: 40, top: 60, width: 440, height: 330, background: G3, border: `10px solid ${G0}`}}>
					{/* 状态栏：信号 + 2G */}
					<div style={{position: 'absolute', left: 12, top: 8, display: 'flex', alignItems: 'flex-end', gap: 4}}>
						{[1, 2, 3, 4].map((b) => (
							<div key={b} style={{width: 8, height: b * 7, background: b <= 1 + (Math.floor(frame / 10) % 3) ? G0 : G2}} />
						))}
						<span style={{fontFamily: PIXEL, fontSize: 18, color: G0, marginLeft: 8}}>E</span>
					</div>
					<div style={{position: 'absolute', right: 12, top: 10, fontFamily: PIXEL, fontSize: 14, color: G0}}>12:00</div>
					{/* 贪吃蛇 */}
					<div style={{position: 'absolute', left: 20, top: 50, width: cols * cell, height: rows * cell}}>
						{Array.from({length: len}, (_, k) => {
							const [x, y] = pos(head - k);
							return <div key={k} style={{position: 'absolute', left: x * cell, top: y * cell, width: cell - 2, height: cell - 2, background: k ? G1 : G0}} />;
						})}
						{(() => {
							const [x, y] = pos(head + 6);
							return (
								<div style={{position: 'absolute', left: x * cell - 4, top: y * cell - 2, fontFamily: PIXEL, fontSize: 14, color: G0}}>MB</div>
							);
						})()}
					</div>
					{/* 流量条 */}
					<div style={{position: 'absolute', left: 20, bottom: 20, right: 20}}>
						<div style={{fontFamily: PIXEL, fontSize: 16, color: G0, marginBottom: 8}}>DATA {Math.round(drain)}M</div>
						<div style={{height: 26, border: `4px solid ${G0}`, background: G3}}>
							<div style={{height: '100%', width: `${(drain / 200) * 100}%`, background: drain < 30 ? (Math.floor(frame / 4) % 2 ? G0 : G2) : G0}} />
						</div>
					</div>
				</div>
				{/* 键盘 */}
				{Array.from({length: 12}, (_, i) => (
					<div
						key={i}
						style={{
							position: 'absolute',
							left: 80 + (i % 3) * 130,
							top: 440 + Math.floor(i / 3) * 86,
							width: 100,
							height: 56,
							background: G2,
							border: `6px solid ${G0}`,
							borderRadius: 14,
							translate: `0 ${Math.floor(frame / 6 + i * 5) % 11 === 0 ? 6 : 0}px`,
						}}
					/>
				))}
				{empty ? (
					<div style={{position: 'absolute', left: -60, top: 160, background: G0, color: G3, fontFamily: KUAI, fontSize: 60, padding: '10px 26px', rotate: '-8deg', scale: `${pop(frame, EMPTY, {damping: 7})}`}}>
						流量用尽！
					</div>
				) : null}
			</div>
			</Life>
			<Sfx name="retro" at={2} vol={0.5} />
			{Array.from({length: 8}, (_, i) => (
				<Sfx key={i} name="chomp" at={L0 + 12 + i * 15} vol={0.18} />
			))}
			<Sfx name="error" at={EMPTY} vol={0.45} />
		</SceneShell>
	);
};
