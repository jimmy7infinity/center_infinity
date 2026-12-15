import type { Project } from './projects'

/**
 * Projects kept in the repo but not shown on the site. This module is not
 * imported by the app bundle — edit here when a hidden case study returns.
 */
export const vaultProjects: readonly Project[] = [
  {
    index: '05',
    name: 'Dynasty',
    tagline: 'A persistent world with economic consequence',
    description:
      'A continuous-map game of gathering, building, and long-horizon networks. Play mutates the world; the economy is meant to emerge from desire, scarcity, and interdependence, not a token bolted onto a map. Browser world prototype plus an Unreal 5.8 demonstrator.',
    audience: 'Players who want consequence, not a tile empire.',
    role: 'Solo: design corpus, simulation kernel, world prototype',
    highlights: [
      'Continuous map, not a tile grid',
      'Play as the protocol interface',
      'Browser world + Unreal demonstrator',
    ],
    categories: ['Game', 'World'],
    stack: ['TypeScript', 'Three.js', 'WebGPU', 'Unreal 5.8'],
    status: 'beta',
    image: '/projects/dynasty.jpg',
    hidden: true,
  },
  {
    index: '06',
    name: 'Studio Eternity',
    tagline: 'Local-first AI media, capability first',
    description:
      'An operator console for image, video, and audio on Apple Silicon. You pick a capability (upscale, generate, edit), not a model brand or a ComfyUI graph. The platform owns the queue, the catalog, and the job; SeedVR2 and ComfyUI stay behind the glass.',
    audience: 'Operators who want 4K output without living in a node graph.',
    role: 'Solo: platform, catalog, console',
    highlights: [
      'Capability-first, not ComfyUI-first',
      'Queue, jobs, health, benchmarks',
      'Swap backends without a UI rewrite',
    ],
    categories: ['AI', 'Media'],
    stack: ['FastAPI', 'React', 'MongoDB', 'ComfyUI', 'SeedVR2'],
    status: 'beta',
    href: 'https://studioeternity.up.railway.app/?utm_source=centerinfinity',
    image: '/projects/studio-eternity-home.jpg',
    imageWide: '/projects/studio-eternity-home-wide.jpg',
    media: [
      {
        kind: 'image',
        src: '/projects/studio-eternity-poster.jpg',
        alt: 'A road through the hills, held in a dark frame',
      },
    ],
    hidden: true,
  },
]