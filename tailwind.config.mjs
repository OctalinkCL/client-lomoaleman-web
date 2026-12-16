import defaultTheme from 'tailwindcss/defaultTheme';

/** @type {import('tailwindcss').Config} */
export default {
	content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
	theme: {
		extend: {
			fontFamily: {
				sans: ['"Instrument Sans Variable"', ...defaultTheme.fontFamily.sans], // texto
				mono: ['"IBM Plex Mono"', ...defaultTheme.fontFamily.mono], // precios, direcciones, etiquetas
				display: ['"Big Shoulders Display Variable"', ...defaultTheme.fontFamily.sans], // titulares, en mayúsculas
				accent: ['"Germania One"', ...defaultTheme.fontFamily.serif], // frases de 1-2 palabras
			},
			colors: {
				// Paleta del rediseño "Oktoberfest moderno"
				senf: '#F2A900', // mostaza: protagonista, botones y bandas
				kohle: {
					DEFAULT: '#1A1310', // carbón: fondos oscuros y texto
					suave: '#2A211C',
					linea: '#4A3D33',
				},
				creme: {
					DEFAULT: '#F3E9D6', // papel: fondo claro principal
					claro: '#FBF5EA',
					oscuro: '#E8DCC4',
					linea: '#C9B79A',
				},
				arena: { DEFAULT: '#D9CBB3', oscura: '#B8A58C' }, // texto sobre carbón
				cafe: '#6B5A48', // texto secundario sobre crema
				rot: '#B42A18', // rojo: precios, stickers y ofertas
				tanne: '#2E4630', // verde: solo detalles
			},
		},
	},
	plugins: [],
}
