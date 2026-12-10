import type { IdObra } from './tipos';

const RE_OBRA = /^\/obras\/([^/]+)\/$/;
const RE_EXT = /\.[a-z0-9]+$/i;
const PARAMS_ESP = ['debug', 'quarto', 'splash', 'vazio', 'futuras', 'medir', 'gate'];

const BASE_BRUTA = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');
export const BASE_URL = BASE_BRUTA ? `${BASE_BRUTA}/` : '/';

export function comBase(caminho: string): string {
	return `${BASE_URL}${caminho.replace(/^\/+/, '')}`;
}

export function semBase(pathname: string): string {
	const s = (pathname || '/').replace(/\/+/g, '/');
	if (!BASE_BRUTA) return s;
	if (s === BASE_BRUTA || s === `${BASE_BRUTA}/`) return '/';
	if (s.startsWith(`${BASE_BRUTA}/`)) return s.slice(BASE_BRUTA.length);
	return s;
}

export const obterMain = (): HTMLElement | null =>
	document.getElementById('wr-conteudo') ?? document.querySelector<HTMLElement>('main');

export const limparOpacidade = (el: HTMLElement | null): void => {
	if (!el) return;
	el.style.removeProperty('opacity');
	if (!el.getAttribute('style')) el.removeAttribute('style');
};

export function normalizarCaminho(pathname: string): string {
	if (!pathname) return '/';
	const s = semBase(pathname);
	if (s === '/' || s === '/index.html') return '/';
	return s.endsWith('.html') || s.endsWith('/') ? s : `${s}/`;
}

export const ehRotaQuarto = (pathname: string): boolean => normalizarCaminho(pathname) === '/';

export function extrairSlugObra(pathname: string): string | null {
	const m = RE_OBRA.exec(normalizarCaminho(pathname));
	if (!m) return null;
	try {
		return decodeURIComponent(m[1]);
	} catch {
		return m[1];
	}
}

export const urlParaObra = (id: IdObra): string => comBase(`/obras/${encodeURIComponent(id)}/`);

export const mesmaOrigem = (url: URL): boolean => url.origin === location.origin;

export const ehEstadoInternoQuarto = (state: unknown): boolean =>
	Boolean(state && typeof state === 'object' && (state as { wr?: unknown }).wr != null);

export function ehCaminhoForaDoRoteador(pathname: string): boolean {
	const bruto = (pathname || '/').replace(/\/+/g, '/');
	if (BASE_BRUTA && bruto !== BASE_BRUTA && !bruto.startsWith(`${BASE_BRUTA}/`)) return true;
	const s = normalizarCaminho(pathname);
	if (s.startsWith('/prototipo-t1/') || s.startsWith('/simples/')) return true;
	return !s.endsWith('.html') && RE_EXT.test(s.replace(/\/$/, ''));
}

export function assinaturaModoEspecial(search: string): string {
	if (!search) return '';
	const p = new URLSearchParams(search);
	return PARAMS_ESP.filter((k) => p.has(k))
		.map((k) => `${k}=${p.get(k) ?? ''}`)
		.join('&');
}

export const prefereMovimentoReduzido = (): boolean =>
	Boolean(matchMedia?.('(prefers-reduced-motion: reduce)').matches);
