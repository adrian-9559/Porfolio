// Logos oficiales (devicon) de cada ruta de aprendizaje, servidos en local
// desde public/images/logos/<slug>.svg para no depender de CDN en runtime.
export function guideLogo(slug: string): string {
  return `/images/logos/${slug}.svg`;
}
