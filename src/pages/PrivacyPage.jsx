import { ExternalLink, Mail, ShieldCheck } from "lucide-react";
import "./PrivacyPage.css";
import LegalHeader from "../components/LegalHeader.jsx";
import { TRACKING_ENABLED } from "../marketing/config.js";

const contacts = ["planteldeduvidas@gmail.com", "plantelduvidas@gmail.com"];

export default function PrivacyPage() {
  return (
    <div className="privacy-page">
      <LegalHeader />

      <main className="privacy-main">
        <div className="privacy-hero">
          <span><ShieldCheck size={17} /> PRIVACIDADE E TRANSPARÊNCIA</span>
          <h1>Política de Privacidade</h1>
          <p>Este documento explica como a homepage do Plantel de Dúvidas trata informações pessoais e como você pode exercer seus direitos.</p>
          <small>Última atualização: 12 de dezembro de 2026</small>
        </div>

        <div className="privacy-layout">
          <nav className="privacy-index" aria-label="Nesta política">
            <strong>Nesta política</strong>
            <a href="#responsavel">Responsável</a><a href="#dados">Dados tratados</a>
            <a href="#finalidades">Finalidades</a><a href="#compartilhamento">Compartilhamento</a>
            <a href="#direitos">Seus direitos</a><a href="#contato">Contato</a>
          </nav>

          <article className="privacy-content">
            <section id="responsavel"><h2>1. Quem é responsável</h2><p>O Plantel de Dúvidas é responsável pelo tratamento de dados pessoais realizado nesta homepage. Esta política se aplica ao site principal e não substitui as políticas próprias de plataformas externas acessadas por nossos links. Solicitações sobre dados pessoais podem ser enviadas pelos canais indicados em <a href="#contato">Fale conosco</a>.</p></section>

            <section id="dados"><h2>2. Quais dados podem ser tratados</h2><p>A homepage não exige cadastro. Podemos tratar dados que você fornece voluntariamente ao entrar em contato, como nome, endereço de e-mail, telefone e o conteúdo da mensagem.</p><p>O provedor de hospedagem também pode registrar informações técnicas necessárias à segurança e ao funcionamento do site, como endereço IP, navegador, dispositivo, páginas acessadas, data e horário.</p></section>

            <section id="finalidades"><h2>3. Para que usamos esses dados</h2><ul><li>Responder dúvidas, solicitações e propostas de parceria.</li><li>Manter o site disponível, estável e protegido contra abusos.</li><li>Cumprir obrigações legais e resguardar direitos quando necessário.</li>{TRACKING_ENABLED && <li>Medir o uso do site e o interesse em comunidades, parceiros e serviços, conforme suas preferências.</li>}</ul><p>O tratamento ocorre conforme a finalidade aplicável, com base no consentimento, na execução de procedimentos solicitados pelo titular, no cumprimento de obrigação legal ou no legítimo interesse, sempre observando os direitos previstos na LGPD.</p>{TRACKING_ENABLED && <p>A análise de navegação (Google Analytics) e a mensuração publicitária (Meta Pixel) dependem exclusivamente do seu consentimento, solicitado separadamente para cada uma. Sem sua escolha, ou se você recusar, essas ferramentas não são carregadas. Recusar ou revogar não impede o acesso ao conteúdo do site.</p>}</section>

            <section id="cookies"><h2>4. Cookies e armazenamento local</h2>{TRACKING_ENABLED ? <p>O site usa armazenamento local para guardar preferências. Se você autorizar a análise de audiência, o Google Analytics mede o uso das páginas. Se você autorizar a mensuração publicitária, o Meta Pixel mede interações relacionadas a campanhas. As opções são independentes e podem ser alteradas em “Preferências de cookies”. Consulte a <a href="/politica-de-cookies">Política de Cookies</a>.</p>
              : <p>O site usa armazenamento local para guardar preferências de interface. No momento, o site não utiliza ferramentas de análise de navegação nem de mensuração publicitária, como Google Analytics ou Meta Pixel. Se passarmos a utilizá-las, esta política será atualizada e sua autorização será solicitada antes de qualquer coleta. Consulte a <a href="/politica-de-cookies">Política de Cookies</a>.</p>}</section>

            <section id="compartilhamento"><h2>5. Compartilhamento e links externos</h2><p>Não comercializamos dados pessoais. Informações podem ser processadas por fornecedores necessários à hospedagem, segurança e comunicação, limitadas ao serviço prestado, ou compartilhadas quando houver obrigação legal.</p>{TRACKING_ENABLED && <p>Com a autorização correspondente, Google e Meta podem receber informações técnicas, como identificadores do navegador, endereço IP, página pública e interações. Cliques são registrados por categorias e códigos do site.</p>}<p>Links para WhatsApp, Instagram, YouTube, Discord, Telegram, plataformas de pagamento, parceiros e Plantel Listas levam a serviços independentes, sujeitos às respectivas políticas de privacidade.</p>{TRACKING_ENABLED && <p>Google e Meta atuam globalmente e podem tratar as informações recebidas fora do Brasil, conforme suas próprias políticas: <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Política de Privacidade do Google</a> e <a href="https://www.facebook.com/privacy/policy" target="_blank" rel="noopener noreferrer">Política de Privacidade da Meta</a>. Essa transferência internacional ocorre somente para a categoria que você autorizar.</p>}</section>

            <section id="retencao"><h2>6. Segurança e retenção</h2><p>Adotamos medidas técnicas e organizacionais razoáveis para reduzir riscos de acesso não autorizado, perda ou divulgação indevida. Os dados são mantidos somente pelo tempo necessário às finalidades informadas, ao cumprimento de obrigações legais ou ao exercício regular de direitos.</p>{TRACKING_ENABLED && <p>No Google Analytics, os dados de eventos associados a identificadores do navegador são mantidos por dois meses. Sua escolha de preferências e os cookies de análise duram até 180 dias. Dados recebidos pela Meta seguem os prazos definidos por ela. A revogação interrompe novas coletas, mas não apaga automaticamente dados já recebidos pelos fornecedores.</p>}</section>

            <section id="direitos"><h2>7. Seus direitos</h2><p>Nos termos da LGPD, você pode solicitar confirmação do tratamento, acesso, correção, anonimização, bloqueio ou eliminação de dados inadequados, portabilidade quando aplicável, informações sobre compartilhamento, revogação do consentimento e revisão de decisões automatizadas.</p><p>{TRACKING_ENABLED && "Você pode revogar a análise e a mensuração a qualquer momento em “Preferências de cookies”. "}{TRACKING_ENABLED ? "Os demais pedidos" : "Os pedidos"} podem ser enviados pelos canais de <a href="#contato">Fale conosco</a>.</p><p>Antes de atender ao pedido, poderemos solicitar informações para confirmar a identidade do titular e proteger seus dados.</p><a className="privacy-reference" href="https://www.gov.br/anpd/pt-br/assuntos/titular-de-dados/direito-dos-titulares" target="_blank" rel="noopener noreferrer">Conheça os direitos do titular na ANPD <ExternalLink size={15} /></a></section>

            <section id="menores"><h2>8. Crianças e adolescentes</h2><p>Conteúdos educacionais podem interessar a estudantes menores de idade. O tratamento de dados de crianças e adolescentes observa o seu melhor interesse, nos termos do art. 14 da LGPD e do Enunciado CD/ANPD nº 1/2023. Não solicitamos deliberadamente dados além do necessário e orientamos que contatos e decisões envolvendo serviços externos sejam acompanhados pelo responsável legal quando aplicável.</p>{TRACKING_ENABLED && <p>A análise de navegação e a mensuração publicitária são opcionais e permanecem desativadas até que uma escolha seja feita. O site não solicita a idade do visitante. Para crianças de até 12 anos incompletos, essa escolha deve ser feita por um dos pais ou pelo responsável legal. Pais e responsáveis podem revogá-la em “Preferências de cookies” no dispositivo utilizado e solicitar informações pelos canais de <a href="#contato">Fale conosco</a>.</p>}</section>

            <section id="alteracoes"><h2>9. Alterações desta política</h2><p>Esta política poderá ser atualizada para refletir mudanças no site, em serviços utilizados ou na legislação. A versão vigente será publicada nesta página com a data da última atualização.</p></section>

            <section id="contato" className="privacy-contact"><h2>10. Fale conosco</h2><p>Para dúvidas ou para exercer direitos relacionados aos seus dados pessoais, escreva para um dos canais abaixo:</p>{contacts.map(email => <a key={email} href={`mailto:${email}?subject=Privacidade%20e%20dados%20pessoais`}><Mail size={16} />{email}</a>)}</section>
          </article>
        </div>
      </main>
    </div>
  );
}
