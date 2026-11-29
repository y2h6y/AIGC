import type React from 'react';
import {interpolate, Interactive, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, CLAMP, EASE_OUT, SERIF} from '../theme';

/**
 * 字幕：逐字淡入，`*关键词*` 高亮为金色（AI 相关可用 `~词~` 高亮为橙色）。
 * 位置/字号通过 style 覆盖，默认在底部居中。
 */
const SubInner = ({
	children,
	style,
	accent = C.gold,
}: {
	readonly children: string;
	readonly style?: React.CSSProperties;
	readonly accent?: string;
}) => {
	const frame = useCurrentFrame();
	const {durationInFrames} = useVideoConfig();

	const chars: {ch: string; color: string | null}[] = [];
	let mode: string | null = null;
	for (const ch of children) {
		if (ch === '*') {
			mode = mode === 'gold' ? null : 'gold';
			continue;
		}
		if (ch === '~') {
			mode = mode === 'ai' ? null : 'ai';
			continue;
		}
		chars.push({ch, color: mode === 'gold' ? accent : mode === 'ai' ? C.ai : null});
	}

	const out = interpolate(frame, [durationInFrames - 8, durationInFrames], [1, 0], CLAMP);

	return (
		<div
			style={{
				position: 'absolute',
				left: 0,
				right: 0,
				bottom: 96,
				textAlign: 'center',
				fontFamily: SERIF,
				fontWeight: 700,
				fontSize: 46,
				letterSpacing: 2,
				color: C.white,
				textShadow: '0 2px 18px rgba(0,0,0,.65)',
				padding: '0 160px',
				...style,
				opacity: out,
			}}
		>
			{chars.map((c, i) =>
				c.ch === '\n' ? (
					<br key={i} />
				) : (
				<span
					key={i}
					style={{
						display: 'inline-block',
						whiteSpace: 'pre',
						color: c.color ?? undefined,
						opacity: interpolate(frame, [i * 1.1, i * 1.1 + 9], [0, 1], CLAMP),
						translate: `0 ${interpolate(frame, [i * 1.1, i * 1.1 + 12], [14, 0], {...CLAMP, easing: EASE_OUT})}px`,
						filter: `blur(${interpolate(frame, [i * 1.1, i * 1.1 + 9], [6, 0], CLAMP)}px)`,
					}}
				>
					{c.ch}
				</span>
				),
			)}
		</div>
	);
};

export const Sub = Interactive.create({
	Component: SubInner,
	layout: 'none',
	schema: {
		...Interactive.textSchema,
		children: {type: 'string', default: '', description: '字幕文字（*金色* ~橙色~）'},
		accent: {type: 'color', default: '#E9C37B', description: '*高亮*颜色'},
	},
});
