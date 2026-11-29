import {loadFont as loadSerif} from '@remotion/google-fonts/NotoSerifSC';
import {loadFont as loadMono} from '@remotion/google-fonts/JetBrainsMono';
import {loadFont as loadGaramond} from '@remotion/google-fonts/EBGaramond';
import {Easing} from 'remotion';

export const SERIF = loadSerif('normal', {
	weights: ['400', '700', '900'],
	subsets: ['chinese-simplified', 'latin'],
}).fontFamily;

export const MONO = loadMono('normal', {
	weights: ['400', '700'],
	subsets: ['latin'],
}).fontFamily;

export const GARAMOND = loadGaramond('italic', {
	weights: ['400'],
	subsets: ['latin'],
}).fontFamily;

/** 全片色板：金色 = 人类数学，橙色 = AI / Claude */
export const C = {
	ink: '#07080B',
	night: '#060A16',
	paper: '#F2EBDD',
	paperInk: '#2B241B',
	gold: '#E9C37B',
	goldDeep: '#B07F2C',
	ai: '#E8784A',
	white: '#F4F1EA',
	muted: '#8A8F99',
	green: '#7BD88F',
	red: '#FF5D5D',
};

export const EASE_OUT = Easing.bezier(0.16, 1, 0.3, 1);
export const EASE_IN_OUT = Easing.bezier(0.65, 0, 0.35, 1);
export const CLAMP = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
