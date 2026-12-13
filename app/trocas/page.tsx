import type { Metadata } from "next";
import { links, site } from "@/data/site";
import { LegalPage, LegalSection } from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: `Trocas e Devoluções | ${site.name}`,
  description: `Condições, prazos e direito de arrependimento nas compras da ${site.name}.`,
};

export default function ReturnsPage() {
  const { street, city } = site.address;
  return (
    <LegalPage
      title="Trocas e Devoluções"
      current={links.returns}
      intro={
        <p>
          Quer trocar ou devolver um produto? Veja abaixo os prazos e as condições, que seguem o Código de Defesa do
          Consumidor (Lei nº 8.078/1990). Em qualquer caso, comece falando com a gente pelo{" "}
          <a href={links.whatsapp} target="_blank" rel="noopener">
            WhatsApp
          </a>
          .
        </p>
      }
    >
      <LegalSection title="Direito de arrependimento (7 dias)">
        <p>
          Nas compras feitas <strong>fora da loja física</strong> (pedido pelo WhatsApp com entrega), você pode desistir
          em até <strong>7 dias corridos a partir do recebimento</strong>, sem precisar explicar o motivo (art. 49 do
          CDC).
        </p>
        <ul>
          <li>Devolvemos o valor pago integralmente, incluindo a taxa de entrega.</li>
          <li>O reembolso é feito pelo mesmo meio de pagamento ou por outro combinado com você.</li>
          <li>Devolva o produto com o que veio junto (embalagem, brindes e nota fiscal).</li>
        </ul>
      </LegalSection>

      <LegalSection title="Produto com defeito, avariado ou vencido">
        <p>
          Suplementos são produtos não duráveis. Você tem <strong>30 dias</strong> para reclamar de um problema
          aparente, contados do recebimento, ou da descoberta, se for um problema que não dava para ver na hora (art. 26
          do CDC). Exemplos: lacre rompido, embalagem danificada, produto vencido ou diferente do pedido.
        </p>
        <p>
          Confirmado o problema, você escolhe entre a <strong>troca</strong> por um produto igual, a{" "}
          <strong>devolução do dinheiro</strong> ou o <strong>abatimento</strong> no preço (art. 18 do CDC). Nesses casos
          o custo de transporte é da loja.
        </p>
        <p>Dica: confira a validade e o lacre assim que receber ou retirar o produto.</p>
      </LegalSection>

      <LegalSection title="Troca por gosto ou sabor">
        <p>
          Nas compras feitas na loja física, a lei não garante troca por gosto, sabor ou tamanho. Mesmo assim, fale com a
          gente: avaliamos caso a caso, desde que o produto esteja <strong>lacrado, sem uso e dentro da validade</strong>,
          com a nota fiscal.
        </p>
      </LegalSection>

      <LegalSection title="Como pedir">
        <ul>
          <li>
            Chame no{" "}
            <a href={links.whatsapp} target="_blank" rel="noopener">
              WhatsApp
            </a>{" "}
            com o nome de quem comprou, a data e os produtos.
          </li>
          <li>Em caso de defeito, mande fotos do produto, do lacre e da etiqueta de validade.</li>
          <li>
            A devolução pode ser feita na loja ({street}, {city}) ou com retirada combinada na região.
          </li>
        </ul>
      </LegalSection>
    </LegalPage>
  );
}
