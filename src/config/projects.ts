import { getCollection, type CollectionEntry } from 'astro:content'
import * as mdi from '@mdi/js'

export type Project = CollectionEntry<'projects'>

export async function getProjects(): Promise<Project[]> {
	const projects = await getCollection('projects')
	return projects.sort(
		(a, b) =>
			a.data.order - b.data.order ||
			b.data.started.getTime() - a.data.started.getTime(),
	)
}

// The schema checks the name exists, so this always finds an icon
export function getProjectIcon(project: Project): string {
	return mdi[project.data.icon as keyof typeof mdi]
}

export function formatProjectStart(date: Date): string {
	return date.toLocaleDateString('en-US', {
		year: 'numeric',
		month: 'long',
		timeZone: 'UTC',
	})
}
