export type SiteConfig = typeof siteConfig;

export const siteConfig = {
  name: "Adrián Escribano | Full Stack Developer",
  description:
    "Portfolio personal de Adrián Escribano Pérez — Desarrollador Full Stack especializado en React, Next.js, Node.js y TypeScript. Proyectos, blog y herramientas.",
  url: "https://adrianescribano.vercel.app",
  locale: "es_ES",
  twitterHandle: "@adrian_9559",
  navItems: [
    {
      key: "nav.home",
      label: "Inicio",
      href: "/",
    },
    {
      key: "nav.projects",
      label: "Proyectos",
      href: "/projects",
    },
    {
      key: "nav.publications",
      label: "Publicaciones",
      href: "/publicaciones",
    },
    {
      key: "nav.docs",
      label: "Documentación",
      href: "/docs",
    },
    {
      key: "nav.tools",
      label: "Herramientas",
      href: "/tools",
    },
    {
      key: "nav.contact",
      label: "Contacto",
      href: "/contact",
    },
  ],
  navMenuItems: [
    {
      key: "nav.home",
      label: "Inicio",
      href: "/",
    },
    {
      key: "nav.projects",
      label: "Proyectos",
      href: "/projects",
    },
    {
      key: "nav.publications",
      label: "Publicaciones",
      href: "/publicaciones",
    },
    {
      key: "nav.docs",
      label: "Documentación",
      href: "/docs",
    },
    {
      key: "nav.tools",
      label: "Herramientas",
      href: "/tools",
    },
    {
      key: "nav.contact",
      label: "Contacto",
      href: "/contact",
    },
  ],
  links: {
    github: "https://github.com/adrian-9559/",
    linkedin: "https://www.linkedin.com/in/adrian-escribano-perez/",
    instagram: "https://instagram.com/adrian_9559",
    maps: "https://maps.app.goo.gl/hgc8t5ktpxL6onhX6",
  },
  contact: {
    email: "adrian.escribano.perez@gmail.com",
  },
};
