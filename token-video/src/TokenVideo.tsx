import {Audio} from '@remotion/media';
import {linearTiming, TransitionSeries} from '@remotion/transitions';
import React from 'react';
import {AbsoluteFill, interpolate, staticFile, useVideoConfig} from 'remotion';
import {Sfx} from './components/Ui';
import {scene, TOTAL, TRANS} from './lib';
import {S01Hook} from './scenes/S01Hook';
import {S02Title} from './scenes/S02Title';
import {S03What} from './scenes/S03What';
import {S04Snow} from './scenes/S04Snow';
import {S05Retro} from './scenes/S05Retro';
import {S06Stages} from './scenes/S06Stages';
import {S07Live} from './scenes/S07Live';
import {S08Anx} from './scenes/S08Anx';
import {S09Tips} from './scenes/S09Tips';
import {S10End} from './scenes/S10End';
import {flip, iris, whip, zoom} from './transitions';

const t = linearTiming({durationInFrames: TRANS});

/**
 * 《Token 焦虑》—— 积木小人风格 AI 科普短片
 * 场景时长由配音时长自动计算（src/lib.ts），转场轮换：冲进去 / 甩镜 / 翻页 / 圆形遮罩。
 */
export const TokenVideo: React.FC = () => {
	const {durationInFrames} = useVideoConfig();
	return (
		<AbsoluteFill style={{backgroundColor: '#F2EEE7'}}>
			<TransitionSeries>
				<TransitionSeries.Sequence name="01 钩子" durationInFrames={scene('hook').dur}>
					<S01Hook />
				</TransitionSeries.Sequence>
				<TransitionSeries.Transition presentation={zoom()} timing={t} />
				<TransitionSeries.Sequence name="02 片名" durationInFrames={scene('title').dur}>
					<S02Title />
				</TransitionSeries.Sequence>
				<TransitionSeries.Transition presentation={whip()} timing={t} />
				<TransitionSeries.Sequence name="03 Token 是什么" durationInFrames={scene('what').dur}>
					<S03What />
				</TransitionSeries.Sequence>
				<TransitionSeries.Transition presentation={flip()} timing={t} />
				<TransitionSeries.Sequence name="04 越聊越贵" durationInFrames={scene('snow').dur}>
					<S04Snow />
				</TransitionSeries.Sequence>
				<TransitionSeries.Transition presentation={iris()} timing={t} />
				<TransitionSeries.Sequence name="05 2012 流量" durationInFrames={scene('retro').dur}>
					<S05Retro />
				</TransitionSeries.Sequence>
				<TransitionSeries.Transition presentation={iris()} timing={t} />
				<TransitionSeries.Sequence name="06 自费三部曲" durationInFrames={scene('stages').dur}>
					<S06Stages />
				</TransitionSeries.Sequence>
				<TransitionSeries.Transition presentation={whip()} timing={t} />
				<TransitionSeries.Sequence name="07 直播间" durationInFrames={scene('live').dur}>
					<S07Live />
				</TransitionSeries.Sequence>
				<TransitionSeries.Transition presentation={zoom()} timing={t} />
				<TransitionSeries.Sequence name="08 两种焦虑" durationInFrames={scene('anx').dur}>
					<S08Anx />
				</TransitionSeries.Sequence>
				<TransitionSeries.Transition presentation={flip()} timing={t} />
				<TransitionSeries.Sequence name="09 省钱三招" durationInFrames={scene('tips').dur}>
					<S09Tips />
				</TransitionSeries.Sequence>
				<TransitionSeries.Transition presentation={whip()} timing={t} />
				<TransitionSeries.Sequence name="10 结尾" durationInFrames={scene('end').dur}>
					<S10End />
				</TransitionSeries.Sequence>
			</TransitionSeries>
			{/* 每个转场点一声 whoosh */}
			{[1, 2, 3, 4, 5, 6, 7, 8, 9].map((k) => {
				const ids = ['hook', 'title', 'what', 'snow', 'retro', 'stages', 'live', 'anx', 'tips'];
				const cut = ids.slice(0, k).reduce((a, id) => a + scene(id).dur, 0) - TRANS * k;
				return <Sfx key={k} name="whoosh" at={cut} vol={0.24} />;
			})}
			<Audio
				name="8-bit 配乐"
				src={staticFile('bgm.wav')}
				durationInFrames={TOTAL}
				volume={(f) => interpolate(f, [0, 20, durationInFrames - 60, durationInFrames], [0, 0.14, 0.14, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}
			/>
		</AbsoluteFill>
	);
};
