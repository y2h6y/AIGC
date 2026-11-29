import type {TransitionPresentation, TransitionPresentationComponentProps} from '@remotion/transitions';
import React from 'react';
import {AbsoluteFill, interpolate} from 'remotion';

type P = Record<string, never>;

/** 甩镜：横向快速平移 + 运动模糊 */
const Whip: React.FC<TransitionPresentationComponentProps<P>> = ({children, presentationDirection, presentationProgress: p}) => {
	const blur = Math.sin(Math.PI * p) * 26;
	const x = presentationDirection === 'exiting' ? -p * 100 : (1 - p) * 100;
	return <AbsoluteFill style={{translate: `${x}% 0`, filter: `blur(${blur}px)`}}>{children}</AbsoluteFill>;
};
export const whip = (): TransitionPresentation<P> => ({component: Whip, props: {}});

/** 冲进去：旧画面放大冲出，新画面从小弹回 */
const Zoom: React.FC<TransitionPresentationComponentProps<P>> = ({children, presentationDirection, presentationProgress: p}) => {
	if (presentationDirection === 'exiting')
		return <AbsoluteFill style={{scale: `${1 + p * 1.6}`, opacity: 1 - p, filter: `blur(${p * 12}px)`}}>{children}</AbsoluteFill>;
	return <AbsoluteFill style={{scale: `${interpolate(p, [0, 1], [0.6, 1])}`, opacity: p}}>{children}</AbsoluteFill>;
};
export const zoom = (): TransitionPresentation<P> => ({component: Zoom, props: {}});

/** 圆形遮罩：从中心扩开 */
const Iris: React.FC<TransitionPresentationComponentProps<P>> = ({children, presentationDirection, presentationProgress: p}) => {
	if (presentationDirection === 'exiting') return <AbsoluteFill>{children}</AbsoluteFill>;
	return <AbsoluteFill style={{clipPath: `circle(${p * 120}% at 50% 50%)`}}>{children}</AbsoluteFill>;
};
export const iris = (): TransitionPresentation<P> => ({component: Iris, props: {}});

/** 卡片翻页：新画面从下方带旋转顶上来 */
const Flip: React.FC<TransitionPresentationComponentProps<P>> = ({children, presentationDirection, presentationProgress: p}) => {
	if (presentationDirection === 'exiting')
		return <AbsoluteFill style={{translate: `0 ${-p * 30}%`, rotate: `${-p * 6}deg`, opacity: 1 - p * 0.6}}>{children}</AbsoluteFill>;
	return (
		<AbsoluteFill style={{translate: `0 ${(1 - p) * 110}%`, rotate: `${(1 - p) * 8}deg`, boxShadow: '0 -30px 60px rgba(0,0,0,.25)'}}>{children}</AbsoluteFill>
	);
};
export const flip = (): TransitionPresentation<P> => ({component: Flip, props: {}});
