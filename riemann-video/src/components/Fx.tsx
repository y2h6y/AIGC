import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {CLAMP} from '../theme';

/** 全片胶片颗粒 + 暗角，统一质感 */
export const Grain = () => {
	const frame = useCurrentFrame();
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			<svg width="100%" height="100%" style={{position: 'absolute', inset: 0, opacity: 0.07, mixBlendMode: 'overlay'}}>
				<filter id="grain">
					<feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={Math.floor(frame / 2) % 50} stitchTiles="stitch" />
					<feColorMatrix type="saturate" values="0" />
				</filter>
				<rect width="100%" height="100%" filter="url(#grain)" />
			</svg>
			<AbsoluteFill
				style={{
					background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,.45) 100%)',
				}}
			/>
		</AbsoluteFill>
	);
};

/** 硬切点上的一次闪白 */
export const Flash = ({color = '#fff'}: {readonly color?: string}) => {
	const frame = useCurrentFrame();
	const {durationInFrames} = useVideoConfig();
	return (
		<AbsoluteFill
			style={{
				backgroundColor: color,
				opacity: interpolate(frame, [0, durationInFrames * 0.35, durationInFrames], [0, 0.85, 0], CLAMP),
			}}
		/>
	);
};

/** 星空背景（确定性随机） */
export const Stars = ({count = 160, seed = 1, opacity = 1}: {readonly count?: number; readonly seed?: number; readonly opacity?: number}) => {
	const frame = useCurrentFrame();
	const {width, height} = useVideoConfig();
	const stars = [];
	for (let i = 0; i < count; i++) {
		const r = (k: number) => {
			const x = Math.sin((i + 1) * 12.9898 * (k + 1) + seed * 78.233) * 43758.5453;
			return x - Math.floor(x);
		};
		const tw = 0.45 + 0.55 * Math.abs(Math.sin(frame / (20 + r(3) * 40) + r(4) * 6));
		stars.push(
			<circle key={i} cx={r(0) * width} cy={r(1) * height} r={0.6 + r(2) * 1.6} fill="#fff" opacity={tw * (0.2 + r(5) * 0.6) * opacity} />,
		);
	}
	return (
		<svg width={width} height={height} style={{position: 'absolute', inset: 0}}>
			{stars}
		</svg>
	);
};
