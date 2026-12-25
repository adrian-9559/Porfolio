"use client";
import Seo from "@/components/Seo";
import DefaultLayout from "@/layouts/default";
import { useT } from "@/hooks/useT";
import { siteConfig } from "@/config/site";

const TEXT = {
  es: {
    title: "Privacidad",
    updated: "Última actualización: diciembre de 2026",
    sections: [
      {
        heading: "Responsable",
        body: `Esta web es el portfolio personal de Adrián Escribano Pérez. Para cualquier cuestión sobre tus datos puedes escribir a ${siteConfig.contact.email}.`,
      },
      {
        heading: "Formulario de contacto",
        body: "Si usas el formulario de contacto, recogemos tu nombre, tu correo electrónico, el asunto y el mensaje que escribes. La finalidad es únicamente responderte. El mensaje se envía a través del backend de esta web al correo del titular. No usamos estos datos para publicidad ni los cedemos a terceros.",
      },
      {
        heading: "Analítica de visitas (solo con tu consentimiento)",
        body: "Solo si aceptas la analítica en el banner de cookies empezamos a registrar visitas. Guardamos un identificador aleatorio de visitante y de sesión en el almacenamiento local de tu navegador, junto con la página visitada, su título, la página de referencia si existe, tu user-agent, el ancho de pantalla, tu idioma y la duración aproximada de la visita. La finalidad es obtener estadísticas agregadas de visitas (por ejemplo, qué páginas se leen más) para mejorar la web. No hacemos perfilado publicitario.",
      },
      {
        heading: "Preferencias y cuenta",
        body: "El idioma y el tema (claro/oscuro) que eliges se guardan en tu navegador para recordarlos. Si además creas una cuenta en la web, tratamos tu nombre y tu correo electrónico para gestionar el acceso a tu panel. Las visitas anónimas no requieren cuenta.",
      },
      {
        heading: "Borrado de tus datos",
        body: `Puedes pedir el borrado de los mensajes del formulario o de tu cuenta escribiendo a ${siteConfig.contact.email} desde la dirección asociada. Los datos de analítica se vinculan a un identificador aleatorio de tu navegador: puedes impedir su registro rechazando la analítica en el banner o borrando el almacenamiento local de esta web.`,
      },
      {
        heading: "Conservación",
        body: "Conservamos los mensajes del formulario el tiempo necesario para responderte y, en su caso, mantener la conversación. Puedes pedir su borrado en cualquier momento con un correo a la dirección anterior.",
      },
    ],
  },
  en: {
    title: "Privacy",
    updated: "Last updated: December 2026",
    sections: [
      {
        heading: "Controller",
        body: `This website is the personal portfolio of Adrián Escribano Pérez. For any question about your data, write to ${siteConfig.contact.email}.`,
      },
      {
        heading: "Contact form",
        body: "If you use the contact form, we collect your name, your email address, the subject and the message you write. The sole purpose is to reply to you. The message is sent through this website's backend to the owner's mailbox. We do not use this data for advertising or share it with third parties.",
      },
      {
        heading: "Visit analytics (only with your consent)",
        body: "Only if you accept analytics in the cookie banner do we start recording visits. We store a random visitor and session identifier in your browser's local storage, together with the page visited, its title, the referrer if any, your user-agent, screen width, your language and the approximate visit duration. The purpose is aggregate visit statistics (for example, which pages are read most) to improve the website. We do not build advertising profiles.",
      },
      {
        heading: "Preferences and account",
        body: "The language and theme (light/dark) you choose are stored in your browser so they are remembered. If you also create an account on the website, we process your name and email address to manage access to your dashboard. Anonymous visits require no account.",
      },
      {
        heading: "Deleting your data",
        body: `You can request deletion of contact-form messages or of your account by writing to ${siteConfig.contact.email} from the associated address. Analytics data is tied to a random identifier in your browser: you can stop its recording by rejecting analytics in the banner or by clearing this website's local storage.`,
      },
      {
        heading: "Retention",
        body: "We keep contact-form messages for as long as needed to reply to you and, where applicable, to continue the conversation. You may request their deletion at any time by emailing the address above.",
      },
    ],
  },
} as const;

export default function PrivacyPage() {
  const { locale } = useT();
  const text = TEXT[locale];

  return (
    <DefaultLayout>
      <Seo
        description={
          locale === "en"
            ? "Privacy policy of Adrián Escribano's portfolio: contact form, visit analytics and data deletion."
            : "Política de privacidad del portfolio de Adrián Escribano: formulario de contacto, analítica de visitas y borrado de datos."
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
