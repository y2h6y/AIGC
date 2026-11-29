import React, {createContext, useContext} from 'react';

/**
 * 2D → 3D 分层 + 环绕镜头（知识库 agent-21 的正确用法）
 *
 * 平时 k = 0：所有图层贴在同一平面，画面和纯 2D 完全一致。
 * 环绕窗口内：k 0→1，场景按各层 z 值前后拉开成「立体纸雕」，
 * 镜头绕 Y 轴摆过去再摆回来、略微俯视并后退；窗口结束前 k 回到 0、镜头回正，
 * 无缝接回原来的 2D 构图，不影响前后转场。
 */
const DepthCtx = createContext(0);

export type Orbit = {at: number; dur?: number; yaw?: number; pitch?: number};

/** 只在窗口内非零；起止处数值和速度都为 0，保证衔接平滑 */
export const orbitState = (frame: number, orbits: Orbit[]) => {
	for (const o of orbits) {
		const dur = o.dur ?? 60;
		const t = frame - o.at;
		if (t < 0 || t > dur) continue;
		const q = t / dur;
		const s = Math.sin(Math.PI * q);
		// 分层：前 25% 拉开、后 25% 合拢（smoothstep）
		const ss = (x: number) => x * x * (3 - 2 * x);
		const k = q < 0.25 ? ss(q / 0.25) : q > 0.75 ? ss((1 - q) / 0.25) : 1;
		const yaw = (o.yaw ?? 26) * Math.sin(2 * Math.PI * q + 0.35) * s * s * 1.5;
		return {
			k,
			yaw,
			pitch: (o.pitch ?? 9) * s * s,
			scale: 1 - 0.1 * s * s,
		};
	}
	return {k: 0, yaw: 0, pitch: 0, scale: 1};
};

export const DepthProvider: React.FC<{k: number; children: React.ReactNode}> = ({k, children}) => (
	<DepthCtx.Provider value={k}>{children}</DepthCtx.Provider>
);

/** 深度图层：z>0 靠近镜头，z<0 远离。坐标系与场景一致（铺满 1920×1080）。 */
export const L: React.FC<{z: number; children: React.ReactNode}> = ({z, children}) => {
	const k = useContext(DepthCtx);
	return (
		<div
			style={{
				position: 'absolute',
				inset: 0,
				transformStyle: 'preserve-3d',
				transform: k ? `translateZ(${z * k * 1.5}px)` : undefined,
			}}
		>
			{children}
		</div>
	);
};
