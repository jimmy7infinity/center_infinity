import { projects, type Project } from '../content/projects'

/** Stable key from the project name, so card actions survive catalog reordering. */
export function projectSlug(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '')
}

/**
 * No-signup demo for the three products a recruiter can open cold.
 * Keyed by slug, never by catalog position.
 */
const DEMO_BY_SLUG: Record<string, string> = {
  boost: 'https://boost360.up.railway.app',
  dispose: 'https://dispose.up.railway.app/explore',
  lookinglocal: 'https://lookinglocal.up.railway.app/search',
}

export function demoHref(project: Project) {
  return DEMO_BY_SLUG[projectSlug(project.name)]
}

export function projectBySlug(slug: string) {
  const key = slug.toLowerCase().replace(/[^a-z0-9]+/g, '')
  return projects.findIndex((project) => projectSlug(project.name) === key)
}
