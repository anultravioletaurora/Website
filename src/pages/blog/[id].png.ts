/**
 * The 1200x630 link preview card for each post, built alongside it at /blog/<id>.png.
 *
 * Matches public/og.png (see scripts/og-image.mjs), with the post's title in place of the intro.
 */
import type { APIContext } from 'astro'
import { SITE_NAME } from '@/config'
import { formatPostDate, getPosts, type Post } from '@/config/blog'
import {
	box,
	colors,
	escape,
	HEIGHT,
	measure,
	renderCard,
	WIDTH,
} from '../../../scripts/og-card.mjs'

const PHOTO_SIZE = 76
const TITLE_SIZE = 76
const TITLE_LINE_HEIGHT = 88
// Roughly how many characters of the title font fit across the card
const MAX_LINE_LENGTH = 24
const MAX_LINES = 3

export async function getStaticPaths() {
	const posts = await getPosts()
	return posts.map((post) => ({ params: { id: post.id }, props: { post } }))
}

// SVG text doesn't wrap, so break the title into lines by word, with an ellipsis if it runs past MAX_LINES
function wrap(text: string): string[] {
	const lines: string[] = []
	for (const word of text.split(/\s+/)) {
		const last = lines.at(-1)
		if (last !== undefined && `${last} ${word}`.length <= MAX_LINE_LENGTH)
			lines[lines.length - 1] = `${last} ${word}`
		else lines.push(word)
	}
	if (lines.length <= MAX_LINES) return lines
	return [...lines.slice(0, MAX_LINES - 1), `${lines[MAX_LINES - 1]}…`]
}

export async function GET({ props }: APIContext) {
	const { post } = props as { post: Post }
	const lines = wrap(post.data.title)
	const date = formatPostDate(post.data.date)
	const dateWidth = await measure(date, 28, 700)
	// Center the title in the white card, between the date and the bottom edge
	const titleTop =
		288 - ((lines.length - 1) * TITLE_LINE_HEIGHT) / 2 + TITLE_SIZE / 3
	const photo = { x: 70, y: HEIGHT - 60 - PHOTO_SIZE }
	const url = 'violetcaulfield.com/blog'
	const urlWidth = (await measure(url, 28, 700)) + 44
	const urlLeft = WIDTH - 77 - urlWidth

	const png = await renderCard(
		`
		${box({ x: 70, y: 84, width: WIDTH - 150, height: 360, fill: colors.background, radius: 24, shadow: 14 })}
		${box({ x: 110, y: 54, width: dateWidth + 44, height: 60, fill: colors.pop, radius: 10, border: 5, shadow: 0 })}
		<text x="131" y="94" font-size="28" font-weight="700">${date}</text>
		<text font-size="${TITLE_SIZE}" font-weight="800">
			${lines.map((line, i) => `<tspan x="110" y="${titleTop + i * TITLE_LINE_HEIGHT}">${escape(line)}</tspan>`).join('')}
		</text>
		${box({ ...photo, width: PHOTO_SIZE, height: PHOTO_SIZE, fill: colors.primary, border: 10, shadow: 7 })}
		<text x="${photo.x + PHOTO_SIZE + 32}" y="${photo.y + PHOTO_SIZE / 2 + 12}" font-size="36" font-weight="800">${escape(SITE_NAME)}</text>
		${box({ x: urlLeft, y: photo.y + 8, width: urlWidth, height: 60, fill: colors.primary, radius: 10, border: 5, shadow: 7 })}
		<text x="${urlLeft + 21}" y="${photo.y + 47}" font-size="28" font-weight="700" fill="${colors.background}">${url}</text>`,
		{ ...photo, size: PHOTO_SIZE, radius: 10 },
	)

	return new Response(new Uint8Array(png), {
		headers: { 'Content-Type': 'image/png' },
	})
}
