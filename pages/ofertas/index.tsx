"use client";
import { useEffect, useState } from "react";

import Seo from "@/components/Seo";
import DefaultLayout from "@/layouts/default";
import { useT } from "@/hooks/useT";
import { fetchPublicOffers, type PublicJobOffer } from "@/lib/empleo";

const thCls =
  "px-4 py-3 text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]";

export default function OfertasPage() {
  const { t } = useT();
  const [offers, setOffers] = useState<PublicJobOffer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let alive = true;

    fetchPublicOffers()
      .then((data) => {
        if (alive) setOffers(data);
      })
      .catch(() => {
        if (alive) setError(true);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });

    return () => {
      alive = false;
    };
  }, []);

  return (
    <DefaultLayout>
      <Seo
        noindex
        description={t("empleo.publicSubtitle")}
        title={t("empleo.publicTitle")}
      />
      <div className="mx-auto w-full max-w-6xl px-4 py-10 md:py-14">
        <span className="ds-badge ds-badge-accent">
          {t("empleo.publicBadge")}
        </span>
        <h1
          className="mt-2 text-2xl font-black text-[var(--text-primary)] md:text-3xl"
          style={{ letterSpacing: "-0.03em" }}
        >
          {t("empleo.publicTitle")}
        </h1>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">
          {t("empleo.publicSubtitle")}
        </p>

        {loading ? (
          <p
            aria-busy="true"
            className="ds-card mt-8 p-6 text-center text-sm text-[var(--text-secondary)]"
          >
            …
          </p>
        ) : error ? (
          <p className="ds-card mt-8 p-6 text-center text-sm text-[var(--text-secondary)]">
            {t("empleo.errorLoad")}
          </p>
        ) : offers.length === 0 ? (
          <p className="ds-card mt-8 p-6 text-center text-sm text-[var(--text-secondary)]">
            {t("empleo.emptyList")}
          </p>
        ) : (
          <div className="ds-card mt-8 overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border-default)]">
                  <th className={thCls} scope="col">
                    {t("empleo.fieldCompany")}
                  </th>
                  <th className={thCls} scope="col">
                    {t("empleo.fieldTitle")}
                  </th>
                  <th className={thCls} scope="col">
                    {t("empleo.fieldUrl")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {offers.map((o) => {
                  const url =
                    o.url && /^https?:\/\//i.test(o.url) ? o.url : null;

                  return (
                    <tr
                      key={o.id}
                      className="border-b border-[var(--border-default)] transition-colors last:border-0 hover:bg-[var(--bg-surface)]"
                    >
                      <td className="px-4 py-3 font-semibold text-[var(--text-primary)] [overflow-wrap:anywhere]">
                        {o.company}
                      </td>
                      <td className="px-4 py-3 text-[var(--text-secondary)] [overflow-wrap:anywhere]">
                        {o.title}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        {url ? (
                          <a
                            aria-label={`${t("empleo.viewOffer")}: ${o.title} — ${o.company}`}
                            className="font-semibold text-[var(--accent)] hover:underline"
                            href={url}
                            rel="noopener noreferrer"
                            target="_blank"
                          >
                            {t("empleo.viewOffer")} ↗
                          </a>
                        ) : (
                          <span className="text-[var(--text-muted)]">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DefaultLayout>
  );
}
