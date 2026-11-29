import {AbsoluteFill, Interactive, interpolate, Track, useCurrentFrame, useVideoConfig} from 'remotion';
import {Sub} from '../components/Sub';
import {rand} from '../data/math';
import {C, CLAMP, EASE_IN_OUT, EASE_OUT, MONO} from '../theme';

const LEAN = [
	'theorem riemannZeta_zero_re {s : ℂ} (hs : riemannZeta s = 0)',
	'    (hnt : ¬ ∃ n : ℕ, s = -2 * (n + 1)) : s.re = 1 / 2 := by',
	'  have h₁ := xi_functional_eq s',
	'  obtain ⟨t, ht⟩ := critical_strip_mem hs hnt',
	'  rw [completedZeta_eq, Complex.ext_iff] at h₁',
	'  refine le_antisymm ?_ ?_',
	'  · exact zero_free_region_upper ht h₁.1',
	'  · simpa using zero_free_region_lower ht h₁.2',
	'lemma explicit_formula (x : ℝ) (hx : 2 ≤ x) :',
	'    ψ x = x - ∑\' ρ in zetaZeros, x ^ ρ / ρ - log (2 * π) := by',
	'  simp only [chebyshevPsi, vonMangoldt_sum]',
	'  nlinarith [Real.log_pos one_lt_two, sq_nonneg (x - 1)]',
	'  exact tsum_congr fun ρ => by ring_nf',
	'instance : Fact (1 < (2 : ℝ)) := ⟨one_lt_two⟩',
	'lemma mellin_kernel_bound (σ : ℝ) (hσ : 1/2 < σ) :',
	'  ‖mellin (fun t => t ^ (σ - 1)) s‖ ≤ C * ‖s‖⁻¹ := by',
	'  calc _ ≤ ∫ t in Ioi 1, ‖t ^ (σ - 1)‖ := norm_integral_le _',
	'    _ = (σ - 1)⁻¹ := integral_rpow_Ioi hσ',
	'  positivity',
	'def LambdaHat (f : ℕ → ℂ) : ℂ → ℂ := fun s => ∑\' n, f n / n ^ s',
	'theorem GRH (χ : DirichletCharacter ℂ N) (hχ : χ.IsPrimitive) :',
	'    ∀ s, LFunction χ s = 0 → 0 < s.re → s.re < 1 → s.re = 1/2',
	'  intro s hs h0 h1; exact grh_core χ hχ hs ⟨h0, h1⟩',
	'#check @RiemannHypothesis -- 17,400,000 lines',
];

const CodeWall = () => {
	const frame = useCurrentFrame();
	// 先加速、后急刹（frame 0→180）
	const travel = interpolate(frame, [0, 180], [0, 9000], {...CLAMP, easing: EASE_IN_OUT});
	const dim = interpolate(frame, [176, 196], [1, 0.12], CLAMP);
	const blur = interpolate(frame, [176, 200], [0, 6], CLAMP);
	const orange = interpolate(frame, [268, 280], [0, 1], CLAMP);
	const lines = [];
	const lineH = 34;
	const first = Math.floor(travel / lineH) - 2;
	for (let i = first; i < first + 36; i++) {
		const src = LEAN[((i % LEAN.length) + LEAN.length) % LEAN.length];
		const hot = rand(i, 3) > 0.86;
		lines.push(
			<div
				key={i}
				style={{
					position: 'absolute',
					top: i * lineH - travel,
					left: 160 + rand(i, 1) * 40,
					whiteSpace: 'pre',
					color: hot ? C.ai : orange > 0 ? `rgba(232,120,74,${0.35 + 0.4 * orange})` : 'rgba(200,210,225,0.55)',
				}}
			>
				<span style={{color: 'rgba(140,150,165,.35)', marginRight: 28}}>{String(((i * 7919) % 17400000) + 1).padStart(8, ' ')}</span>
				{src}
			</div>,
		);
	}
	return (
		<AbsoluteFill style={{fontFamily: MONO, fontSize: 24, opacity: dim, filter: `blur(${blur}px)`}}>
			{lines}
			<AbsoluteFill
				style={{
					background: 'linear-gradient(180deg, #07080B 0%, rgba(7,8,11,0) 22%, rgba(7,8,11,0) 70%, #07080B 100%)',
				}}
			/>
		</AbsoluteFill>
	);
};

const Counter = () => {
	const frame = useCurrentFrame();
	const n = Math.round(interpolate(frame, [10, 175], [0, 17400000], {...CLAMP, easing: EASE_IN_OUT}));
	const files = Math.round(interpolate(frame, [10, 175], [0, 175187], {...CLAMP, easing: EASE_IN_OUT}));
	return (
		<div
			style={{
				position: 'absolute',
				right: 120,
				top: 110,
				textAlign: 'right',
				fontFamily: MONO,
				opacity: interpolate(frame, [0, 12, 180, 200], [0, 1, 1, 0], CLAMP),
			}}
		>
			<div style={{fontSize: 22, letterSpacing: 6, color: C.muted}}>LINES OF PROOF</div>
			<div style={{fontSize: 96, fontWeight: 700, color: C.white, fontVariantNumeric: 'tabular-nums'}}>{n.toLocaleString('en-US')}</div>
			<div style={{fontSize: 22, letterSpacing: 4, color: C.muted, marginTop: 10}}>
				FILES <span style={{color: C.ai, fontVariantNumeric: 'tabular-nums'}}>{files.toLocaleString('en-US')}</span> · ARCHIVES <span style={{color: C.ai}}>14</span>
			</div>
		</div>
	);
};

const Cursor = () => {
	const frame = useCurrentFrame();
	return (
		<div
			style={{
				position: 'absolute',
				left: 0,
				right: 0,
				top: 600,
				textAlign: 'center',
				fontFamily: MONO,
				fontSize: 30,
				color: C.ai,
				opacity: interpolate(frame, [270, 284], [0, 1], CLAMP) * (Math.floor(frame / 15) % 2 ? 1 : 0.25),
				scale: interpolate(frame, [270, 300], [0.9, 1], {...CLAMP, easing: EASE_OUT}),
			}}
		>
			&gt; co-author: claude▍
		</div>
	);
};

const HookInner = () => {
	const {fps} = useVideoConfig();
	return (
		<>
			<CodeWall />
			<Counter />
			<Cursor />
			<Track name="字幕">
				<Sub name="字幕 1" durationInFrames={2.8 * fps}>
					11月20日，网上出现了 *14 个压缩包*。
				</Sub>
				<Sub name="字幕 2" from={2.9 * fps} durationInFrames={3 * fps}>
					解压之后，是 *1740 万行*代码。
				</Sub>
				<Sub
					name="中心大字 1"
					from={6 * fps}
					durationInFrames={3 * fps}
					style={{bottom: 'auto', top: 430, fontSize: 84, fontWeight: 900, letterSpacing: 4}}
				>
					它证明了一个 *167 年*没人解开的问题
				</Sub>
				<Sub
					name="中心大字 2"
					from={9 * fps}
					durationInFrames={3 * fps}
					style={{bottom: 'auto', top: 430, fontSize: 84, fontWeight: 900, letterSpacing: 4}}
				>
					而写下它的，~不完全是人类~
				</Sub>
			</Track>
		</>
	);
};

export const S01Hook = Interactive.create({
	Component: HookInner,
	layout: 'absolute-fill',
	schema: {...Interactive.backgroundSchema},
});
