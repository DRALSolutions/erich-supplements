import { Fragment } from "react";
import { brands } from "@/data/site";
import styles from "./BrandsMarquee.module.css";

/** Faixa verde com as marcas rolando. A lista é repetida 2x para o loop ficar contínuo. */
export function BrandsMarquee() {
  return (
    <div className={styles.marquee} aria-label="Marcas disponíveis">
      <div className={styles.track}>
        {[false, true].map((isCopy) =>
          brands.map((brand) => (
            <Fragment key={`${brand}-${isCopy}`}>
              <span aria-hidden={isCopy || undefined}>{brand}</span>
              <i>✦</i>
            </Fragment>
          )),
        )}
      </div>
    </div>
  );
}
