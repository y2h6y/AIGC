import zeros from './zetaZeros.json';

/** ζ 函数前 300 个非平凡零点的虚部（mpmath.zetazero 计算） */
export const ZETA_ZEROS: number[] = zeros;

const LIMIT = 10000;
const sieve = new Uint8Array(LIMIT + 1).fill(1);
sieve[0] = 0;
sieve[1] = 0;
for (let i = 2; i * i <= LIMIT; i++) {
	if (sieve[i]) {
		for (let j = i * i; j <= LIMIT; j += i) sieve[j] = 0;
	}
}
export const PRIMES: number[] = [];
for (let i = 2; i <= LIMIT; i++) if (sieve[i]) PRIMES.push(i);
export const isPrime = (n: number) => n >= 0 && n <= LIMIT && sieve[n] === 1;

/** 素数计数函数 π(x) */
export const primePi = (x: number) => {
	let lo = 0;
	let hi = PRIMES.length;
	while (lo < hi) {
		const mid = (lo + hi) >> 1;
		if (PRIMES[mid] <= x) lo = mid + 1;
		else hi = mid;
	}
	return lo;
};

/** 对数积分 Li(x) = ∫₂ˣ dt/ln t（梯形法，预计算到 10000） */
const LI = new Float64Array(LIMIT + 1);
for (let t = 3; t <= LIMIT; t++) LI[t] = LI[t - 1] + 0.5 * (1 / Math.log(t - 1) + 1 / Math.log(t));
export const li = (x: number) => {
	if (x <= 2) return 0;
	const i = Math.floor(x);
	const f = x - i;
	return LI[i] + f * (1 / Math.log(Math.max(x, 2.0001)));
};

/** 切比雪夫函数 ψ(x) = Σ_{p^k ≤ x} ln p（真实阶梯） */
export const psiTrue = (x: number) => {
	let s = 0;
	for (const p of PRIMES) {
		if (p > x) break;
		let pk = p;
		while (pk <= x) {
			s += Math.log(p);
			pk *= p;
		}
	}
	return s;
};

/**
 * 显式公式：ψ(x) ≈ x − Σ_ρ x^ρ/ρ − ln 2π − ½ ln(1 − x⁻²)，
 * 只取前 n 对零点（ρ = ½ ± iγ）。n 可为小数，最后一个零点按比例淡入。
 */
export const psiApprox = (x: number, n: number) => {
	const lx = Math.log(x);
	const sx = Math.sqrt(x);
	let s = x - Math.log(2 * Math.PI) - 0.5 * Math.log(1 - 1 / (x * x));
	const full = Math.floor(n);
	for (let k = 0; k < Math.min(Math.ceil(n), ZETA_ZEROS.length); k++) {
		const g = ZETA_ZEROS[k];
		const th = g * lx;
		const term = (2 * sx * (0.5 * Math.cos(th) + g * Math.sin(th))) / (0.25 + g * g);
		s -= k < full ? term : term * (n - full);
	}
	return s;
};

/** 单个零点对应的“波”（用于展示） */
export const zeroWave = (x: number, k: number) => {
	const g = ZETA_ZEROS[k];
	const th = g * Math.log(x);
	return -(2 * Math.sqrt(x) * (0.5 * Math.cos(th) + g * Math.sin(th))) / (0.25 + g * g);
};

/** 确定性伪随机 */
export const rand = (i: number, k = 0) => {
	const x = Math.sin((i + 1) * 12.9898 + (k + 1) * 78.233) * 43758.5453;
	return x - Math.floor(x);
};
