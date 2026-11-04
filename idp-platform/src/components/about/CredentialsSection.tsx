import type { ReactNode } from "react";
import { Award, BadgeCheck, Building2, Fingerprint, Globe, Landmark, ShieldCheck, ExternalLink } from "lucide-react";
import { safeUrl, type CredentialIcon, type CredentialsData } from "@/lib/credentials";

const ICONS: Record<CredentialIcon, ReactNode> = {
  building: <Building2 className="w-5 h-5" />,
  landmark: <Landmark className="w-5 h-5" />,
  fingerprint: <Fingerprint className="w-5 h-5" />,
  globe: <Globe className="w-5 h-5" />,
  shield: <ShieldCheck className="w-5 h-5" />,
  award: <Award className="w-5 h-5" />,
  badge: <BadgeCheck className="w-5 h-5" />,
};

function ExtLink({ href, children }: { href: string; children: ReactNode }) {
  const external = /^https?:/i.test(href);
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="inline-flex items-center gap-1 text-xs font-bold text-blue hover:underline"
    >
      {children}
      {external && <ExternalLink className="w-3 h-3" aria-hidden="true" />}
    </a>
  );
}

/** Server component. Link labels only show when a verification URL has been set in the admin. */
export function CredentialsSection({ data }: { data: CredentialsData }) {
  if (!data.enabled) return null;
  const corporate = data.corporate.filter((c) => c.title.trim());
  const institutional = data.institutional.filter((c) => c.name.trim());
  const accreditation = data.accreditation.filter((c) => c.name.trim());
  if (!corporate.length && !institutional.length && !accreditation.length) return null;

  return (
    <section className="py-20 px-4 bg-white border-t border-slate-200/50" aria-labelledby="credentials-heading">
      <div className="max-w-5xl mx-auto">
        <h2 id="credentials-heading" className="font-sora text-2xl sm:text-3xl font-black text-navy text-center mb-10">
          {data.heading}
        </h2>

        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-8">
          {corporate.length > 0 && (
            <div>
              <h3 className="font-sora text-sm font-black text-navy mb-5">{data.corporateTitle}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-6">
                {corporate.map((c, i) => {
                  const url = safeUrl(c.url);
                  return (
                    <div key={i} className="flex flex-col gap-1">
                      <span className="text-navy mb-1">{ICONS[c.icon]}</span>
                      <span className="font-sora text-sm font-black text-navy">{c.title}</span>
                      {c.subtitle && <span className="text-xs text-slate-500">{c.subtitle}</span>}
                      {url && c.linkLabel && <ExtLink href={url}>{c.linkLabel}</ExtLink>}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {institutional.length > 0 && (
            <div className="border-t border-slate-200 pt-8">
              <h3 className="font-sora text-sm font-black text-navy mb-5">{data.institutionalTitle}</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {institutional.map((c, i) => {
                  const url = safeUrl(c.url);
                  const inner = (
                    <>
                      <Award className="w-4 h-4 text-slate-500" aria-hidden="true" />
                      <span className="font-sora text-sm font-black text-navy">{c.name}</span>
                      {c.label && <span className="text-xs text-slate-500">{c.label}</span>}
                    </>
                  );
                  const cls =
                    "flex flex-col items-center gap-1.5 text-center border border-slate-200 rounded-xl px-3 py-4 bg-white";
                  return url ? (
                    <a
                      key={i}
                      href={url}
                      {...(/^https?:/i.test(url) ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      className={`${cls} hover:border-blue/50 hover:shadow-sm transition-all`}
                    >
                      {inner}
                    </a>
                  ) : (
                    <div key={i} className={cls}>
                      {inner}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {accreditation.length > 0 && (
            <div className="border-t border-slate-200 pt-8">
              <h3 className="font-sora text-sm font-black text-navy mb-5">{data.accreditationTitle}</h3>
              <div className="space-y-3">
                {accreditation.map((c, i) => {
                  const url = safeUrl(c.url);
                  return (
                    <div key={i} className="border border-slate-200 rounded-xl p-4 flex flex-col gap-1.5">
                      <div className="flex items-center gap-2 text-navy">
                        <BadgeCheck className="w-5 h-5" aria-hidden="true" />
                        <span className="font-sora text-sm font-black">{c.name}</span>
                      </div>
                      {c.description && <p className="text-xs text-slate-500 leading-relaxed">{c.description}</p>}
                      {url && <ExtLink href={url}>Verify accreditation</ExtLink>}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
