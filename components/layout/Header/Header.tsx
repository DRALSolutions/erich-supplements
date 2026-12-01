"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { links, navItems, site } from "@/data/site";
import { Button } from "@/components/ui/Button/Button";
import { cx } from "@/lib/cx";
import styles from "./Header.module.css";

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  // Header ganha fundo ao rolar
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={cx(styles.header, scrolled && styles.scrolled)} id="topo">
      <a href="#topo" className={styles.logo} aria-label={`${site.name} - início`}>
        <Image src={site.logo} alt={site.name} width={140} height={60} priority />
      </a>

      <nav className={cx(styles.nav, menuOpen && styles.open)} id="nav" aria-label="Navegação principal">
        {navItems.map((item) => (
          <a key={item.href} href={item.href} onClick={() => setMenuOpen(false)}>
            {item.label}
          </a>
        ))}
      </nav>

      <Button href={links.catalog} external size="sm" className={styles.cta}>
        Catálogo <span aria-hidden="true">↗</span>
      </Button>

      <button
        className={styles.toggle}
        aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
        aria-expanded={menuOpen}
        aria-controls="nav"
        onClick={() => setMenuOpen((open) => !open)}
      >
        <span />
        <span />
      </button>
    </header>
  );
}
