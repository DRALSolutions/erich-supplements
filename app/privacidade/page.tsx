import type { Metadata } from "next";
import { companyLine, links, privacyChannel, site } from "@/data/site";
import { LegalPage, LegalSection } from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: `Política de Privacidade | ${site.name}`,
  description: `Quais dados pessoais a ${site.name} coleta, como usa, guarda e compartilha, e como exercer seus direitos (LGPD).`,
};

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Política de Privacidade"
      current={links.privacy}
      intro={
        <p>
          Este site é a vitrine da {site.name}: não tem cadastro, login nem formulários, e não usa cookies de
          publicidade ou de estatística. Aqui explicamos, em linguagem simples, quais dados pessoais passam por nós,
          para quê e quais são os seus direitos pela Lei Geral de Proteção de Dados (Lei nº 13.709/2018).
        </p>
      }
    >
      <LegalSection title="Quem cuida dos seus dados">
        <p>
          A controladora dos dados é a <strong>{companyLine()}</strong>. Dúvidas e pedidos sobre dados pessoais:{" "}
          <a href={privacyChannel.href} target="_blank" rel="noopener">
            {privacyChannel.label}
          </a>
          .
        </p>
      </LegalSection>

      <LegalSection title="Quais dados passam por nós">
        <ul>
          <li>
            <strong>Sacola do catálogo:</strong> os produtos que você adiciona ficam guardados só no seu navegador
            (armazenamento local). Eles não chegam até nós enquanto você não envia o pedido. Para apagar, esvazie a
            sacola ou limpe os dados do site no navegador.
          </li>
          <li>
            <strong>Pedido e conversa no WhatsApp:</strong> ao enviar a sacola, o WhatsApp abre com a lista de produtos,
            a forma de entrega e o que você preencheu na sacola: nome (opcional) e, se pedir entrega, o endereço. O site
            não guarda esses dados: eles só chegam até nós quando você envia a mensagem, junto com o seu número de
            telefone.
          </li>
          <li>
            <strong>Localização (opcional):</strong> se você tocar em “Adicionar minha localização”, o navegador pede a
            sua permissão e o ponto no mapa entra na mensagem como um link do Google Maps. Serve só para a entrega e dá
            para tirar antes de enviar.
          </li>
          <li>
            <strong>Dados técnicos de acesso:</strong> como qualquer site, a empresa de hospedagem registra dados
            técnicos das visitas (endereço IP, tipo de navegador, página acessada, data e hora) para manter o site
            seguro e funcionando.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="Para que usamos">
        <ul>
          <li>Responder suas dúvidas e confirmar disponibilidade, preço e forma de pagamento.</li>
          <li>Separar o pedido, combinar a retirada na loja ou fazer a entrega.</li>
          <li>Emitir nota fiscal e cumprir obrigações legais, fiscais e de defesa do consumidor.</li>
          <li>Atender trocas, devoluções e reclamações.</li>
        </ul>
        <p>Não usamos seus dados para publicidade de terceiros e não vendemos dados pessoais.</p>
      </LegalSection>

      <LegalSection title="Com quem compartilhamos">
        <p>Só com quem é necessário para atender você:</p>
        <ul>
          <li>
            <strong>WhatsApp (Meta):</strong> as conversas passam pelo aplicativo, que tem política de privacidade
            própria.
          </li>
          <li>
            <strong>Hospedagem do site</strong> e os serviços que guardam as fotos dos produtos (Cloudinary e Google),
            que recebem os dados técnicos de acesso quando a página carrega.
          </li>
          <li>
            <strong>Entregador</strong>, com nome, telefone, endereço e localização (se informada), quando você escolhe entrega.
          </li>
          <li>
            <strong>Contabilidade e órgãos públicos</strong>, quando a lei exige (por exemplo, dados da nota fiscal).
          </li>
        </ul>
        <p>
          Links para Instagram e Google Maps levam a serviços de terceiros, com políticas próprias.
        </p>
      </LegalSection>

      <LegalSection title="Por quanto tempo guardamos">
        <p>
          As conversas ficam no WhatsApp da loja pelo tempo necessário para o atendimento, a entrega e eventuais
          trocas. Documentos fiscais são guardados pelo prazo exigido pela legislação tributária. Depois disso, os dados
          são apagados quando você pedir ou quando não forem mais necessários.
        </p>
      </LegalSection>

      <LegalSection title="Seus direitos">
        <p>Pela LGPD (art. 18), você pode pedir a qualquer momento:</p>
        <ul>
          <li>confirmação de que tratamos seus dados e acesso a eles;</li>
          <li>correção de dados incompletos, errados ou desatualizados;</li>
          <li>anonimização, bloqueio ou eliminação de dados desnecessários;</li>
          <li>portabilidade e informações sobre com quem compartilhamos;</li>
          <li>eliminação dos dados tratados com o seu consentimento e revogação desse consentimento.</li>
        </ul>
        <p>
          <strong>Canal de privacidade:</strong>{" "}
          <a href={privacyChannel.href} target="_blank" rel="noopener">
            {privacyChannel.label}
          </a>
          . Respondemos em até 15 dias. Se não ficar satisfeito, você também pode procurar a Autoridade Nacional de
          Proteção de Dados (ANPD).
        </p>
      </LegalSection>

      <LegalSection title="Mudanças nesta política">
        <p>
          Se a forma de tratar dados mudar (por exemplo, se o site passar a ter cadastro ou estatísticas de visitas),
          esta página será atualizada e a data no topo mudará.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
