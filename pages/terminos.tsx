"use client";
import Seo from "@/components/Seo";
import DefaultLayout from "@/layouts/default";
import { useT } from "@/hooks/useT";
import { siteConfig } from "@/config/site";

const TEXT = {
  es: {
    title: "Términos",
    updated: "Última actualización: diciembre de 2026",
    sections: [
      {
        heading: "Objeto",
        body: "Esta web es el portfolio personal de Adrián Escribano Pérez. Presenta proyectos, publicaciones técnicas y trayectoria, y permite ponerse en contacto a través del formulario o por correo. Los contenidos son informativos: no constituyen una oferta contractual, asesoramiento profesional ni compromiso de disponibilidad para un proyecto concreto.",
      },
      {
        heading: "Propiedad intelectual",
        body: "Los textos, diseños y contenidos propios de esta web pertenecen a su titular, salvo indicación contraria. Las marcas y nombres de terceros mencionados (lenguajes, frameworks, empresas o centros de formación) se citan a título descriptivo y pertenecen a sus respectivos titulares. Los proyectos enlazados se rigen por las condiciones de sus propios repositorios.",
      },
      {
        heading: "Enlaces externos",
        body: "La web enlaza a servicios de terceros (por ejemplo, GitHub, LinkedIn o las webs de los proyectos). No somos responsables de los contenidos ni de las políticas de privacidad de esos sitios; se recomienda consultarlas en cada caso.",
      },
      {
        heading: "Uso aceptable",
        body: "Al usar el formulario de contacto te comprometes a escribir mensajes lícitos y relacionados con el motivo del formulario. Nos reservamos el derecho de ignorar mensajes abusivos o automatizados.",
      },
      {
        heading: "Contacto",
        body: `Para cualquier cuestión sobre estos términos escribe a ${siteConfig.contact.email}.`,
      },
    ],
  },
  en: {
    title: "Terms",
    updated: "Last updated: December 2026",
    sections: [
      {
        heading: "Purpose",
        body: "This website is the personal portfolio of Adrián Escribano Pérez. It presents projects, technical publications and career background, and allows getting in touch through the form or by email. The contents are informative: they are not a contractual offer, professional advice or a commitment of availability for a specific project.",
      },
      {
        heading: "Intellectual property",
        body: "Texts, designs and original contents of this website belong to its owner, unless otherwise stated. Third-party trademarks and names mentioned (languages, frameworks, companies or training centres) are cited descriptively and belong to their respective owners. Linked projects are governed by the terms of their own repositories.",
      },
      {
        heading: "External links",
        body: "The website links to third-party services (for example GitHub, LinkedIn or project websites). We are not responsible for the contents or privacy policies of those sites; please check them in each case.",
      },
      {
        heading: "Acceptable use",
        body: "When using the contact form you agree to write lawful messages related to the form's purpose. We reserve the right to ignore abusive or automated messages.",
      },
      {
        heading: "Contact",
        body: `For any question about these terms write to ${siteConfig.contact.email}.`,
      },
    ],
  },
} as const;

export default function TermsPage() {
  const { locale } = useT();
  const text = TEXT[locale];

  return (
    <DefaultLayout>
      <Seo
        description={
          locale === "en"
            ? "Terms of use of Adrián Escribano's portfolio website."
            : "Términos de uso de la web del portfolio de Adrián Escribano."
        }
        title={text.title}
      />
      <div className="max-w-3xl mx-auto space-y-8 py-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-black text-[var(--text-primary)]">
            {text.title}
          </h1>
          <p className="mt-2 text-sm text-[var(--text-muted)]">
            {text.updated}
          </p>
        </div>
        {text.sections.map((section) => (
          <section key={section.heading}>
            <h2 className="text-lg font-bold text-[var(--text-primary)] mb-2">
              {section.heading}
            </h2>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              {section.body}
            </p>
          </section>
        ))}
      </div>
    </DefaultLayout>
  );
}
