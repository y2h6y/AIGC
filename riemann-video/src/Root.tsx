import {Composition, Folder} from 'remotion';
import {RiemannVideo} from './RiemannVideo';
import {S01Hook} from './scenes/S01Hook';
import {S02Title} from './scenes/S02Title';
import {S06Zeros} from './scenes/S06Zeros';
import {S07Music} from './scenes/S07Music';
import {S10Scale} from './scenes/S10Scale';

export const RemotionRoot: React.FC = () => {
	return (
		<>
			<Composition id="RiemannAI" component={RiemannVideo} durationInFrames={5402} fps={30} width={1920} height={1080} />
			<Folder name="Scenes">
				<Composition id="Hook" component={S01Hook} durationInFrames={360} fps={30} width={1920} height={1080} defaultProps={{style: {backgroundColor: '#07080B'}}} />
				<Composition id="Title" component={S02Title} durationInFrames={180} fps={30} width={1920} height={1080} defaultProps={{style: {backgroundColor: '#060A16'}}} />
				<Composition id="Zeros" component={S06Zeros} durationInFrames={480} fps={30} width={1920} height={1080} defaultProps={{style: {backgroundColor: '#060A16'}}} />
				<Composition id="PrimeMusic" component={S07Music} durationInFrames={540} fps={30} width={1920} height={1080} defaultProps={{style: {backgroundColor: '#07080B'}}} />
				<Composition id="Scale" component={S10Scale} durationInFrames={480} fps={30} width={1920} height={1080} defaultProps={{style: {backgroundColor: '#F1EFEA'}}} />
			</Folder>
		</>
	);
};
