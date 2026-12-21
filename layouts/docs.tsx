import type { HeadProps } from "./head";

import DefaultLayout from "./default";

/** Layout de la documentación larga (/docs): mismo marco que el resto del sitio. */
export default function DocsLayout({
  children,
  seo,
}: {
  children: React.ReactNode;
  seo?: HeadProps;
}) {
  return <DefaultLayout seo={seo}>{children}</DefaultLayout>;
}
