import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'TaskForge — Project Management',
    short_name: 'TaskForge',
    description: 'Plan projects, assign tasks, and keep your team aligned.',
    start_url: '/',
    display: 'standalone',
    background_color: '#112226',
    theme_color: '#112226',
    icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }],
  };
}
