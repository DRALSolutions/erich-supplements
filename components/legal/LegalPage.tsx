import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { legalUpdatedAt, links, site } from "@/data/site";
import { Footer } from "@/components/layout/Footer/Footer";
import styles from "./LegalPage.module.css";

const pages = [
  { href: links.privacy, label: "Privacidade" },
  { href: links.terms, label: "Termos de uso" },
  { href: links.returns, label: "Trocas e devoluções" },
];

/** Molde das páginas legais: cabeçalho simples, título grande, seções numeradas e o rodapé da loja. */
export function LegalPage({
  title,
  intro,
  current,
  children,
}: {
  title: string;
  intro: ReactNode;
  current: string;
  children: ReactNode;
}) {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Link href="/" className={styles.logo} aria-label={`${site.name} - início`}>
          <Image src="/images/logo-dark.webp" alt={site.name} width={140} height={60} priority />
        </Link>
        <Link href="/" className={styles.back}>
          Voltar ao site <span aria-hidden="true">↗</span>
        </Link>
      </header>

      {/* computador: título e resumo presos à esquerda, seções à direita */}
      <main className={styles.main}>
        <div className={styles.aside}>
          <nav className={styles.tabs} aria-label="Páginas legais">
            {pages.map((p) => (
              <Link key={p.href} href={p.href} aria-current={p.href === current ? "page" : undefined}>
                {p.label}
              </Link>
            ))}
          </nav>

          <h1 className={styles.title}>{title}</h1>
          <p className={styles.updated}>Atualizado em {legalUpdatedAt}</p>
          <div className={styles.intro}>{intro}</div>
        </div>

        <div className={styles.body}>{children}</div>
      </main>

      <Footer />
    </div>
  );
}

/** Uma seção numerada (o número vem do CSS, na ordem em que aparecem). */
export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className={styles.section}>
      <h2>{title}</h2>
      <div className={styles.text}>{children}</div>
    </section>
  );
}
