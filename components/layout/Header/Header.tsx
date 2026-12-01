"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { links, site } from "@/data/site";
import { cx } from "@/lib/cx";
import styles from "./Header.module.css";

/** Barra branca fina: logo · cidade · catálogo. */
export function Header() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={cx(styles.header, scrolled && styles.scrolled)} id="topo">
      <a href="#topo" className={styles.logo} aria-label={`${site.name} - início`}>
        <Image src="/images/logo-dark.webp" alt={site.name} width={140} height={60} priority />
      </a>
      <p className={styles.city}>Porciúncula — RJ</p>
      <a className={styles.cta} href={links.catalog} target="_blank" rel="noopener">
        Catálogo <span aria-hidden="true">↗</span>
      </a>
    </header>
  );
}
