import { Cookie, ExternalLink, Mail } from "lucide-react";
import LegalHeader from "../components/LegalHeader.jsx";
import { TRACKING_ENABLED } from "../marketing/config.js";
import "./PrivacyPage.css";
import "./CookiePolicyPage.css";

const contacts = ["planteldeduvidas@gmail.com", "plantelduvidas@gmail.com"];

export default function CookiePolicyPage() {
  return (
    <div className="privacy-page cookie-page">
      <LegalHeader />
      <main className="privacy-main">
        <div className="privacy-hero">
          <span><Cookie size={17} /> PREFERÊNCIAS E ARMAZENAMENTO</span>
          <h1>Política de Cookies</h1>
          <p>Entenda quais informações o navegador pode guardar ao acessar a homepage do Plantel de Dúvidas e como você pode controlá-las.</p>
          <small>Última atualização: 12 de dezembro de 2026</small>
        </div>

        <div className="privacy-layout">
          <nav className="privacy-index" aria-label="Nesta política">
            <strong>Nesta política</strong>
            <a href="#conceito">O que são cookies</a><a href="#uso-atual">Uso atual</a>
            <a href="#preferencias">Preferências salvas</a><a href="#terceiros">Terceiros</a>
            <a href="#controle">Como controlar</a><a href="#contato">Contato</a>
          </nav>

          <article className="privacy-content">
            <section id="conceito"><h2>1. O que são cookies e tecnologias semelhantes</h2><p>Cookies são pequenos arquivos armazenados pelo navegador durante o acesso a um site. Tecnologias semelhantes, como o armazenamento local, também podem guardar preferências no dispositivo, mas não são enviadas automaticamente ao servidor em cada requisição.</p></section>

            <section id="uso-atual"><h2>2. O que a homepage utiliza atualmente</h2>{TRACKING_ENABLED
              ? <p>O site guarda suas preferências de interface e de cookies. A análise de audiência pelo Google Analytics e a mensuração publicitária pelo Meta Pixel dependem de autorizações separadas e opcionais.</p>
              : <p>O site guarda apenas suas preferências de interface. Não utilizamos cookies de análise de navegação nem de mensuração publicitária. Se isso mudar, esta política será atualizada e sua autorização será solicitada antes de qualquer coleta.</p>}</section>

            <section id="preferencias"><h2>3. Preferências armazenadas</h2><div className="cookie-table" role="table" aria-label="Preferências armazenadas pelo site">
              <div className="cookie-table-head" role="row"><span role="columnheader">Chave</span><span role="columnheader">Finalidade</span><span role="columnheader">Duração</span></div>
              <div role="row"><code role="cell">theme</code><span role="cell">Lembrar o tema claro ou escuro.</span><span role="cell">Até ser removida</span></div>
              <div role="row"><code role="cell">plantel-language</code><span role="cell">Lembrar o idioma escolhido.</span><span role="cell">Até ser removida</span></div>
              <div role="row"><code role="cell">plantel-font-size</code><span role="cell">Lembrar o tamanho de leitura selecionado.</span><span role="cell">Até ser removida</span></div>
              {TRACKING_ENABLED && <>
              <div role="row"><code role="cell">plantel-marketing-consent-v1</code><span role="cell">Lembrar as escolhas de análise e mensuração.</span><span role="cell">180 dias</span></div>
              <div role="row"><span role="cell">Atribuição de campanha</span><span role="cell">Manter códigos aprovados de campanha entre páginas após a autorização correspondente.</span><span role="cell">Sessão da aba</span></div>
              <div role="row"><code role="cell">_ga e _ga_VZG2T659LJ</code><span role="cell">Distinguir visitas e sessões no Google Analytics após autorização.</span><span role="cell">Até 180 dias</span></div>
              <div role="row"><code role="cell">_fbp e _fbc</code><span role="cell">Cookies que a Meta pode usar para mensuração quando autorizada, conforme a configuração do Pixel.</span><span role="cell">Conforme configuração da Meta</span></div>
              </>}
            </div></section>

            <section id="terceiros"><h2>4. Sites e serviços de terceiros</h2><p>Ao seguir links para WhatsApp, Instagram, YouTube, Discord, Telegram, parceiros, plataformas de pagamento ou Plantel Listas, você passa a utilizar serviços independentes. Esses sites podem empregar cookies próprios conforme suas respectivas políticas.</p><p>O Plantel de Dúvidas não controla os cookies definidos após a saída da nossa homepage.</p></section>

            <section id="controle"><h2>5. Como controlar ou apagar</h2><p>{TRACKING_ENABLED && "Use “Preferências de cookies” para alterar ou revogar sua escolha a qualquer momento. "}Você {TRACKING_ENABLED && "também "}pode apagar as preferências do Plantel pelas configurações de privacidade, dados de sites ou armazenamento local do seu navegador. Ao removê-las, o site voltará às configurações padrão e poderá solicitar que você escolha novamente idioma, tema ou tamanho do texto.</p><p>O bloqueio do armazenamento local não impede o acesso ao conteúdo principal, mas algumas preferências podem deixar de persistir entre visitas.</p></section>

            <section id="mudancas"><h2>6. Novas tecnologias e alterações</h2><p>Publicaremos aqui as mudanças no uso de cookies e solicitaremos uma nova escolha quando as finalidades mudarem.</p><a className="privacy-reference" href="/privacidade">Consulte também a Política de Privacidade <ExternalLink size={15} /></a></section>

            <section id="contato" className="privacy-contact"><h2>7. Fale conosco</h2><p>Para dúvidas relacionadas a cookies, armazenamento local ou privacidade, utilize um dos canais abaixo:</p>{contacts.map(email => <a key={email} href={`mailto:${email}?subject=Política%20de%20Cookies%20-%20Plantel`}><Mail size={16} />{email}</a>)}</section>
          </article>
        </div>
      </main>
    </div>
  );
}
