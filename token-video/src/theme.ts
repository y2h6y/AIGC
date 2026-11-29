import {loadFont as loadSerif} from '@remotion/google-fonts/NotoSerifSC';
import {loadFont as loadSans} from '@remotion/google-fonts/NotoSansSC';
import {loadFont as loadKuai} from '@remotion/google-fonts/ZCOOLKuaiLe';
import {loadFont as loadPixel} from '@remotion/google-fonts/PressStart2P';
import {loadFont as loadMono} from '@remotion/google-fonts/JetBrainsMono';
import {loadFont as loadGara} from '@remotion/google-fonts/EBGaramond';

export const SERIF = loadSerif('normal', {weights: ['700', '900'], subsets: ['chinese-simplified', 'latin']}).fontFamily;
export const SANS = loadSans('normal', {weights: ['400', '700', '900'], subsets: ['chinese-simplified', 'latin']}).fontFamily;
export const KUAI = loadKuai('normal', {weights: ['400'], subsets: ['chinese-simplified', 'latin']}).fontFamily;
export const PIXEL = loadPixel('normal', {weights: ['400'], subsets: ['latin']}).fontFamily;
export const MONO = loadMono('normal', {weights: ['400', '700'], subsets: ['latin']}).fontFamily;
export const GARA = loadGara('italic', {weights: ['400'], subsets: ['latin']}).fontFamily;

/** 奶油纸 + 积木配色。金色 = Token，蓝色 = AI，橙色 = 打工人 */
export const C = {
	paper: '#F2EEE7',
	card: '#FFFDF8',
	ink: '#1F2026',
	muted: '#8D8A84',
	line: '#E3DDD2',
	gold: '#F4B731',
	goldD: '#C98A12',
	blue: '#5468F2',
	blueD: '#3546C8',
	orange: '#F0763F',
	red: '#E5484D',
	green: '#3FB27F',
	cyan: '#7FF3FF',
};
