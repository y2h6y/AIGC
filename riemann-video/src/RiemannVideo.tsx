import {Audio} from '@remotion/media';
import {linearTiming, springTiming, TransitionSeries} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {slide} from '@remotion/transitions/slide';
import {wipe} from '@remotion/transitions/wipe';
import {AbsoluteFill, staticFile, Track, useVideoConfig} from 'remotion';
import {Flash, Grain} from './components/Fx';
import {S01Hook} from './scenes/S01Hook';
import {S02Title} from './scenes/S02Title';
import {S03Primes} from './scenes/S03Primes';
import {S04Staircase} from './scenes/S04Staircase';
import {S05Riemann} from './scenes/S05Riemann';
import {S06Zeros} from './scenes/S06Zeros';
import {S07Music} from './scenes/S07Music';
import {S08Stakes} from './scenes/S08Stakes';
import {S09Announce} from './scenes/S09Announce';
import {S10Scale} from './scenes/S10Scale';
import {S11Verify} from './scenes/S11Verify';
import {S12Twist} from './scenes/S12Twist';
import {S13Relay} from './scenes/S13Relay';
import {S14Ending} from './scenes/S14Ending';

/**
 * 《黎曼猜想，被 AI 证明了？》
 * 14 个镜头 · 7 种视觉世界 · 约 3 分钟。
 * 转场种类刻意轮换（闪白硬切 / 上滑 / 淡化 / 擦除），避免审美疲劳。
 */
export const RiemannVideo = () => {
	const {fps} = useVideoConfig();
	return (
		<AbsoluteFill style={{backgroundColor: '#07080B'}}>
			<TransitionSeries>
				<TransitionSeries.Sequence name="01 钩子：1740 万行代码" durationInFrames={12 * fps}>
					<S01Hook name="钩子" style={{backgroundColor: '#07080B'}} />
				</TransitionSeries.Sequence>
				<TransitionSeries.Overlay durationInFrames={14}>
					<Flash />
				</TransitionSeries.Overlay>
				<TransitionSeries.Sequence name="02 片名" durationInFrames={6 * fps}>
					<S02Title name="片名" style={{backgroundColor: '#060A16'}} />
				</TransitionSeries.Sequence>
				<TransitionSeries.Transition presentation={slide({direction: 'from-bottom'})} timing={springTiming({config: {damping: 200}, durationInFrames: 22})} />
				<TransitionSeries.Sequence name="03 素数" durationInFrames={13 * fps}>
					<S03Primes name="素数" style={{backgroundColor: '#F2EBDD'}} />
				</TransitionSeries.Sequence>
				<TransitionSeries.Transition presentation={fade()} timing={linearTiming({durationInFrames: 15})} />
				<TransitionSeries.Sequence name="04 素数阶梯" durationInFrames={12 * fps}>
					<S04Staircase name="素数阶梯" style={{backgroundColor: '#07080B'}} />
				</TransitionSeries.Sequence>
				<TransitionSeries.Transition presentation={fade()} timing={linearTiming({durationInFrames: 20})} />
				<TransitionSeries.Sequence name="05 1859 手稿" durationInFrames={13 * fps}>
					<S05Riemann name="1859 手稿" style={{backgroundColor: '#E7DAC0'}} />
				</TransitionSeries.Sequence>
				<TransitionSeries.Transition presentation={fade()} timing={linearTiming({durationInFrames: 25})} />
				<TransitionSeries.Sequence name="06 零点与临界线" durationInFrames={16 * fps}>
					<S06Zeros name="零点与临界线" style={{backgroundColor: '#060A16'}} />
				</TransitionSeries.Sequence>
				<TransitionSeries.Sequence name="07 素数的音乐" durationInFrames={18 * fps}>
					<S07Music name="素数的音乐" style={{backgroundColor: '#07080B'}} />
				</TransitionSeries.Sequence>
				<TransitionSeries.Transition presentation={fade()} timing={linearTiming({durationInFrames: 20})} />
				<TransitionSeries.Sequence name="08 有多重要" durationInFrames={14 * fps}>
					<S08Stakes name="有多重要" style={{backgroundColor: '#07080B'}} />
				</TransitionSeries.Sequence>
				<TransitionSeries.Overlay durationInFrames={12}>
					<Flash color="#E8784A" />
				</TransitionSeries.Overlay>
				<TransitionSeries.Sequence name="09 宣布" durationInFrames={11 * fps}>
					<S09Announce name="宣布" style={{backgroundColor: '#0A0B10'}} />
				</TransitionSeries.Sequence>
				<TransitionSeries.Transition presentation={wipe({direction: 'from-right'})} timing={linearTiming({durationInFrames: 18})} />
				<TransitionSeries.Sequence name="10 有多长" durationInFrames={16 * fps}>
					<S10Scale name="有多长" style={{backgroundColor: '#F1EFEA'}} />
				</TransitionSeries.Sequence>
				<TransitionSeries.Transition presentation={slide({direction: 'from-bottom'})} timing={springTiming({config: {damping: 200}, durationInFrames: 20})} />
				<TransitionSeries.Sequence name="11 机器核验" durationInFrames={13 * fps}>
					<S11Verify name="机器核验" style={{backgroundColor: '#07080B'}} />
				</TransitionSeries.Sequence>
				<TransitionSeries.Transition presentation={wipe({direction: 'from-left'})} timing={linearTiming({durationInFrames: 18})} />
				<TransitionSeries.Sequence name="12 反转：940 页" durationInFrames={13 * fps}>
					<S12Twist name="反转" style={{backgroundColor: '#0A0B0F'}} />
				</TransitionSeries.Sequence>
				<TransitionSeries.Transition presentation={fade()} timing={linearTiming({durationInFrames: 20})} />
				<TransitionSeries.Sequence name="13 接力" durationInFrames={16 * fps}>
					<S13Relay name="接力" style={{backgroundColor: '#0B0A0F'}} />
				</TransitionSeries.Sequence>
				<TransitionSeries.Transition presentation={fade()} timing={linearTiming({durationInFrames: 30})} />
				<TransitionSeries.Sequence name="14 结尾" durationInFrames={14 * fps}>
					<S14Ending name="结尾" style={{backgroundColor: '#05070F'}} />
				</TransitionSeries.Sequence>
			</TransitionSeries>
			<Grain />
			<Track name="音乐">
				<Audio name="配乐" src={staticFile('soundtrack.wav')} />
			</Track>
		</AbsoluteFill>
	);
};
