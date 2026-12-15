import SocialIcon from "@/components/site/SocialIcon";
import { getContent } from "@/lib/api";
import { ArrowRight, ArrowUpRight, Award, FileText } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Links",
  description:
    "Canais profissionais, recursos, currículo, Kectil Program 2027 e acesso directo ao AI Project Lab de Manuel Luvuvamo.",
};

const PORTFOLIO_RESOURCES = [
  {
    label: "Portfólio completo",
    description: "Visão geral, projectos seleccionados, escrita e percurso.",
    href: "/",
  },
  {
    label: "Projectos",
    description: "Sistemas em produção, open source e experiências técnicas.",
    href: "/projectos",
  },
  {
    label: "Escrita e Artigos",
    description: "Notas técnicas e ensaios sobre Engenharia de Software.",
    href: "/escrita",
  },
  {
    label: "Sobre & Percurso",
    description: "Experiência profissional, formação e competências.",
    href: "/sobre",
  },
  {
    label: "Falar comigo",
    description: "Formulário de contacto para projectos e mentoria.",
    href: "/contacto",
  },
] as const;

export default async function LinksPage() {
  const { profile, socialLinks } = await getContent();

  const visibleSocials = [...socialLinks]
    .filter((link) => link.visible !== false)
    .sort((a, b) => (a.orderIndex ?? 99) - (b.orderIndex ?? 99));

  const avatarSrc = profile.avatarUrl || "/img/5.jpeg";

  return (
    <main className="shell py-10 sm:py-14">
      <div className="mx-auto max-w-md space-y-8">
        {/* -------------------------------------------------------- perfil --- */}
        <header className="animate-fade-up flex flex-col items-center text-center">
          <div className="h-20 w-20 overflow-hidden rounded-full border border-border bg-muted">
            {/* Endereço vindo da API/seed com origens variáveis. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={avatarSrc}
              alt={profile.fullName}
              className="h-full w-full object-cover"
            />
          </div>

          <h1 className="mt-4 text-2xl font-semibold tracking-tight">{profile.fullName}</h1>

          {profile.headline && (
            <p className="mt-1.5 text-sm font-medium text-muted-foreground">{profile.headline}</p>
          )}

          {profile.shortBio && (
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {profile.shortBio}
            </p>
          )}

          <a
            href="https://kectil.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground"
          >
            <Award size={13} className="shrink-0 text-accent" aria-hidden />
            <span>Kectil Program 2027 · Malmar Knowles Family Foundation</span>
            <ArrowUpRight size={12} className="shrink-0 text-subtle" aria-hidden />
          </a>
        </header>

        {/* -------------------------------------------- destaque principal --- */}
        <section aria-labelledby="destaque-lab">
          <p id="destaque-lab" className="eyebrow mb-2.5">
            Em destaque
          </p>
          <Link
            href="/ai-project-lab"
            className="group block rounded-lg border border-accent/50 bg-card p-4 transition-colors hover:border-accent hover:bg-muted/60"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-accent">
                  <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
                  AI Project Lab
                </span>
                <h2 className="text-base font-semibold tracking-tight text-foreground">
                  Transforma um problema real numa ideia de software
                </h2>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Desafios curados, prompts estruturados para ChatGPT ou Claude e criação do teu Mini
                  Project Brief.
                </p>
              </div>
              <ArrowRight
                size={18}
                className="mt-1 shrink-0 text-accent transition-transform group-hover:translate-x-0.5"
                aria-hidden
              />
            </div>
          </Link>
        </section>

        {/* ----------------------------------------- portfólio e currículo --- */}
        <section aria-labelledby="recursos-portfolio" className="space-y-2.5">
          <h2 id="recursos-portfolio" className="eyebrow">
            Portfólio e recursos
          </h2>

          <ul className="space-y-2">
            {PORTFOLIO_RESOURCES.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="group flex min-h-[52px] items-center justify-between gap-3 rounded-lg border border-border bg-card px-4 py-3 transition-colors hover:border-foreground/30 hover:bg-muted/50"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground">{item.label}</p>
                    <p className="truncate text-xs text-muted-foreground">{item.description}</p>
                  </div>
                  <ArrowRight
                    size={15}
                    className="shrink-0 text-subtle transition-transform group-hover:translate-x-0.5 group-hover:text-foreground"
                    aria-hidden
                  />
                </Link>
              </li>
            ))}

            {profile.resumePtUrl && (
              <li>
                <a
                  href={profile.resumePtUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex min-h-[52px] items-center justify-between gap-3 rounded-lg border border-border bg-card px-4 py-3 transition-colors hover:border-foreground/30 hover:bg-muted/50"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <FileText size={16} className="shrink-0 text-muted-foreground" aria-hidden />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground">Currículo (PDF · PT)</p>
                      <p className="truncate text-xs text-muted-foreground">
                        Analista e Programador de Sistemas
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight
                    size={15}
                    className="shrink-0 text-subtle transition-colors group-hover:text-foreground"
                    aria-hidden
                  />
                </a>
              </li>
            )}

            {profile.resumeEnUrl && (
              <li>
                <a
                  href={profile.resumeEnUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex min-h-[52px] items-center justify-between gap-3 rounded-lg border border-border bg-card px-4 py-3 transition-colors hover:border-foreground/30 hover:bg-muted/50"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <FileText size={16} className="shrink-0 text-muted-foreground" aria-hidden />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground">Resume (PDF · EN)</p>
                    </div>
                  </div>
                  <ArrowUpRight
                    size={15}
                    className="shrink-0 text-subtle transition-colors group-hover:text-foreground"
                    aria-hidden
                  />
                </a>
              </li>
            )}
          </ul>
        </section>

        {/* ------------------------------------------------ canais sociais --- */}
        {visibleSocials.length > 0 && (
          <section aria-labelledby="canais-sociais" className="space-y-2.5">
            <h2 id="canais-sociais" className="eyebrow">
              Canais profissionais
            </h2>

            <ul className="space-y-2">
              {visibleSocials.map((link) => {
                const isMail = link.url.startsWith("mailto:");
                return (
                  <li key={link.url}>
                    <a
                      href={link.url}
                      target={isMail ? undefined : "_blank"}
                      rel={isMail ? undefined : "noopener noreferrer"}
                      className="group flex min-h-[48px] items-center justify-between gap-3 rounded-lg border border-border bg-card px-4 py-2.5 transition-colors hover:border-foreground/30 hover:bg-muted/50"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="text-muted-foreground transition-colors group-hover:text-foreground">
                          <SocialIcon name={link.icon} size={16} />
                        </span>
                        <span className="text-sm font-medium text-foreground">{link.label}</span>
                      </div>

                      <div className="flex min-w-0 items-center gap-2">
                        {link.username && (
                          <span className="truncate font-mono text-xs text-subtle">
                            {link.username}
                          </span>
                        )}
                        <ArrowUpRight
                          size={14}
                          className="shrink-0 text-subtle transition-colors group-hover:text-foreground"
                          aria-hidden
                        />
                      </div>
                    </a>
                  </li>
                );
              })}
            </ul>
          </section>
        )}
      </div>
    </main>
  );
}
