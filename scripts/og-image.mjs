/**
 * Generates every image derived from the profile photo (src/assets/avatar.jpg, a square crop):
 * - public/avatar.webp, the circular photo in the header and on the home page (the circle is CSS)
 * - public/favicon.png, a circular favicon with a transparent background
 * - public/apple-touch-icon.png, the icon iOS uses when the site is added to the home screen (iOS rounds it)
 * - public/og.png, the 1200x630 card shown when a page is shared on social media
 *
 * Run with `bun run og-image` after replacing the photo. sharp drops the photo's metadata (EXIF, GPS) on output.
 */
import { writeFile } from 'node:fs/promises'
import sharp from 'sharp'
import { box, colors, HEIGHT, measure, renderCard, WIDTH } from './og-card.mjs'

const PHOTO = 'src/assets/avatar.jpg'

const circleMask = (size) =>
	Buffer.from(
		`<svg width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}" /></svg>`,
	)

async function circularPhoto(size) {
	return sharp(PHOTO)
		.resize(size, size)
		.composite([{ input: circleMask(size), blend: 'dest-in' }])
		.png()
		.toBuffer()
}

// 2x the largest display size (160px in the hero)
await sharp(PHOTO)
	.resize(320, 320)
	.webp({ quality: 82 })
	.toFile('public/avatar.webp')

await sharp(await circularPhoto(64))
	.png({ compressionLevel: 9 })
	.toFile('public/favicon.png')

await sharp(PHOTO)
	.resize(180, 180)
	.png({ compressionLevel: 9 })
	.toFile('public/apple-touch-icon.png')

const PHOTO_SIZE = 320
const photo = { x: WIDTH - 90 - PHOTO_SIZE, y: (HEIGHT - PHOTO_SIZE) / 2 }
const NAME_SIZE = 108
const firstNameWidth = await measure('Violet', NAME_SIZE, 800)
const urlWidth = await measure('violetcaulfield.com', 30, 700)

const card = await renderCard(
	`
	<text x="80" y="112" font-size="40" font-weight="600">Hi, I'm</text>
	${box({ x: 80, y: 140, width: firstNameWidth + 48, height: 128, fill: colors.primary })}
	<text x="103" y="242" font-size="${NAME_SIZE}" font-weight="800" fill="${colors.background}">Violet</text>
	<text x="76" y="384" font-size="${NAME_SIZE}" font-weight="800">Caulfield</text>
	<text x="80" y="456" font-size="34" font-weight="600">Software engineer</text>
	${box({ x: 80, y: 506, width: urlWidth + 48, height: 60, fill: colors.pop, radius: 10, border: 5, shadow: 7 })}
	<text x="103" y="546" font-size="30" font-weight="700">violetcaulfield.com</text>
	${box({ ...photo, width: PHOTO_SIZE, height: PHOTO_SIZE, fill: colors.primary, radius: 24, border: 14, shadow: 16 })}`,
	{ ...photo, size: PHOTO_SIZE, radius: 20 },
)
await writeFile('public/og.png', card)
