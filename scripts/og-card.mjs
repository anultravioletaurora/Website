/**
 * Shared pieces of the 1200x630 link preview images: public/og.png (scripts/og-image.mjs) and the per-post cards
 * (src/pages/blog/[id].png.ts). They use the light theme's colors from src/styles/global.css.
 *
 * Needs Node rather than Bun, which doesn't pass the font settings below on to sharp.
 */
import { resolve } from 'node:path'
import sharp from 'sharp'

// sharp reads these the first time it draws text. Without them it falls back to whichever fonts are installed
process.env.PANGOCAIRO_BACKEND = 'fontconfig'
process.env.FONTCONFIG_FILE = resolve('design/fonts/fonts.conf')

const PHOTO = 'src/assets/avatar.jpg'

export const WIDTH = 1200
export const HEIGHT = 630

export const colors = {
	ink: '#0c0622',
	background: '#ffffff',
	tint: '#ebddff',
	primary: '#4b0fd6',
	pop: '#f76ea9',
}

/** @param {string} text */
export const escape = (text) =>
	text
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')

/**
 * An outlined box on a hard shadow, like the cards and buttons on the site
 * @param {{ x: number, y: number, width: number, height: number, fill: string, radius?: number, border?: number, shadow?: number }} options
 */
export function box({
	x,
	y,
	width,
	height,
	fill,
	radius = 14,
	border = 6,
	shadow = 10,
}) {
	const rect = `width="${width}" height="${height}" rx="${radius}" stroke="${colors.ink}" stroke-width="${border}"`
	return `
		<rect x="${x + shadow}" y="${y + shadow}" ${rect} fill="${colors.ink}" />
		<rect x="${x}" y="${y}" ${rect} fill="${fill}" />`
}

/**
 * How wide some text will be drawn, for sizing the box around it
 * @param {string} text
 * @param {number} size
 * @param {number} weight
 */
export async function measure(text, size, weight) {
	const { info } = await sharp(
		Buffer.from(
			`<svg width="2400" height="${size * 2}" xmlns="http://www.w3.org/2000/svg"><text x="${size}" y="${size * 1.4}" font-family="Allo" font-size="${size}" font-weight="${weight}">${escape(text)}</text></svg>`,
		),
	)
		.trim()
		.toBuffer({ resolveWithObject: true })
	return info.width
}

/**
 * Draws the card, with the photo over its box
 * @param {string} content
 * @param {{ x: number, y: number, size: number, radius: number }} photo
 */
export async function renderCard(content, { x, y, size, radius }) {
	const corners = Buffer.from(
		`<svg width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${radius}" /></svg>`,
	)
	const photo = await sharp(PHOTO)
		.resize(size, size)
		.composite([{ input: corners, blend: 'dest-in' }])
		.png()
		.toBuffer()
	const card = Buffer.from(`
<svg width="${WIDTH}" height="${HEIGHT}" xmlns="http://www.w3.org/2000/svg">
	<rect width="100%" height="100%" fill="${colors.tint}" />
	<g font-family="Allo" fill="${colors.ink}">${content}</g>
</svg>`)
	return sharp(card)
		.composite([{ input: photo, left: x, top: y }])
		.png({ compressionLevel: 9 })
		.toBuffer()
}
