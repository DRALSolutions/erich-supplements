import type { Metadata } from "next";
import Link from "next/link";
import { companyLine, links, site } from "@/data/site";
import { LegalPage, LegalSection } from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: `Termos de Uso | ${site.name}`,
  description: `Regras de uso do site da ${site.name} e condições dos pedidos feitos pelo catálogo.`,
};

export default function TermsPage() {
  const { street, city } = site.address;
  return (
    <LegalPage
      title="Termos de Uso"
      current={links.terms}
      intro={
        <p>
          Ao usar este site você concorda com as regras abaixo. Elas valem para a navegação e para os pedidos feitos a
          partir do catálogo, que são finalizados com a loja pelo WhatsApp.
        </p>
      }
    >
      <LegalSection title="Sobre o site">
        <p>
          O site é mantido pela <strong>{companyLine()}</strong>. Ele funciona como vitrine: mostra os produtos,
          preços e promoções da loja e ajuda você a montar a sacola. O site não recebe pagamentos nem guarda dados de
          cartão.
        </p>
      </LegalSection>

      <LegalSection title="Preços, estoque e promoções">
        <ul>
          <li>Preços e estoque são atualizados pela loja e podem mudar sem aviso prévio.</li>
          <li>A disponibilidade é confirmada na conversa antes de fechar o pedido.</li>
          <li>Promoções valem no período informado no próprio produto e enquanto durar o estoque.</li>
          <li>
            Dependendo da promoção, o preço promocional vale <strong>só para algumas formas de pagamento</strong>. Quais são
            elas e o valor final são informados no WhatsApp, antes de você confirmar o pedido.
          </li>
          <li>
            Se houver um erro evidente de preço ou de informação, avisamos antes de confirmar o pedido. A compra só segue
            com o preço e a informação corretos, se você concordar.
          </li>
          <li>As fotos são ilustrativas; vale a descrição e o rótulo do produto.</li>
        </ul>
      </LegalSection>

      <LegalSection title="Como funciona o pedido">
        <p>
          A sacola abre o WhatsApp com a lista de produtos. O pedido só fica fechado quando a loja confirma na
          conversa os itens, o valor total, a forma de pagamento e a retirada ou entrega.
        </p>
        <ul>
          <li>
            <strong>Retirada:</strong> na loja, em {street}, {city}, nos horários informados no rodapé.
          </li>
          <li>
            <strong>Entrega:</strong> na região, com prazo e taxa informados antes da confirmação.
          </li>
          <li>
            <strong>Pagamento:</strong> combinado na conversa, nas formas aceitas pela loja.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="Sobre os suplementos">
        <p>
          Suplementos não substituem uma alimentação equilibrada nem tratamento médico. Siga as orientações do rótulo e,
          principalmente se estiver grávida, amamentando, for menor de idade ou tiver alguma condição de saúde, consulte
          um nutricionista ou médico antes de usar. As informações nutricionais e de uso são do fabricante.
        </p>
      </LegalSection>

      <LegalSection title="Uso do conteúdo">
        <p>
          Marca, logotipo, fotos e textos do site pertencem à {site.name} ou aos seus donos (como as marcas dos
          fabricantes) e não podem ser copiados para uso comercial sem autorização. Não use o site de forma que
          prejudique o funcionamento dele ou outras pessoas.
        </p>
      </LegalSection>

      <LegalSection title="Trocas, devoluções e privacidade">
        <p>
          As regras de troca, devolução e arrependimento estão na{" "}
          <Link href={links.returns}>Política de Trocas e Devoluções</Link>. O uso dos seus dados está na{" "}
          <Link href={links.privacy}>Política de Privacidade</Link>.
        </p>
      </LegalSection>

      <LegalSection title="Lei aplicável">
        <p>
          Estes termos seguem a lei brasileira, em especial o Código de Defesa do Consumidor. Fica eleito o foro do
          domicílio do consumidor. Dúvidas:{" "}
          <a href={links.whatsapp} target="_blank" rel="noopener">
            WhatsApp da loja
          </a>
          .
        </p>
      </LegalSection>
    </LegalPage>
  );
}
