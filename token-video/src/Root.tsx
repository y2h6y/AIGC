import {Composition} from 'remotion';
import {TOTAL} from './lib';
import {TokenVideo} from './TokenVideo';

export const RemotionRoot: React.FC = () => {
	return <Composition id="TokenAnxiety" component={TokenVideo} durationInFrames={TOTAL} fps={30} width={1920} height={1080} />;
};
