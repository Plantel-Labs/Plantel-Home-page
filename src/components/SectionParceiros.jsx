import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import { t } from '../i18n/index.js';

const couponCode = "PLANTEL10";

const parceiros = [
  {
    id: "cosseno",
    name: "Cosseno",
    link: "https://cosseno.com",
    className: "logo-parceiros logo-cosseno",
    label: t("Plataforma do Cosseno"),
    imageSrc: "/Logo_parceiros/cosseno_logo.webp",
  },
  {
    id: "fenix",
    name: "Fênix",
    link: "https://fenixconcursosmilitares.com.br/",
    links: [
      { label: t("Mentoria Pro"), href: "https://fenixconcursosmilitares.com.br/mentorias?tipo=pro", featured: true },
      { label: t("Mentoria Básica"), href: "https://fenixconcursosmilitares.com.br/mentorias?tipo=basico" },
    ],
    className: "logo-parceiros logo-fenix",
    label: "Fênix Concursos Militares",
    imageSrc: "/Logo_parceiros/logofenix.webp",
  },
  {
    id: "puppin",
    name: "Thay Puppin",
    links: [
      { label: "EFOMM - TURMA 2", href: "https://pay.kiwify.com.br/OyFUYjX?afid=1vBM9oo8", featured: true },
      { label: "CLUBE DA REDAÇÃO", href: "https://pay.kiwify.com.br/ctsiQfg?afid=W5fMhBRq" },
      { label: "EFOMM - TURMA (MENSAL)", href: "https://pay.kiwify.com.br/Vb6d4Sk?afid=EP5FoOSU" },
    ],
    className: "logo-parceiros",
    label: t("Mentoria de Redação, prof. Thay Puppin"),
    imageSrc: "/Logo_parceiros/logo-puppin.webp",
  },
];

export default function SectionParceiros() {
  const [copyStatus, setCopyStatus] = useState("");
  const resetCopyTimer = useRef(null);

  useEffect(() => () => clearTimeout(resetCopyTimer.current), []);

  async function copyCoupon() {
    try {
      await navigator.clipboard.writeText(couponCode);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("error");
    }

    clearTimeout(resetCopyTimer.current);
    resetCopyTimer.current = setTimeout(() => setCopyStatus(""), 2000);
  }

  const copyMessage = {
    copied: t("Cupom copiado!"),
    error: t("Não foi possível copiar o cupom."),
  }[copyStatus];

  return (
    <section id="parceiros" className="secao">
      <h2>{t("Parceiros")}</h2>
      <div className="line"></div>
      <p className="text-info-out"> {t("Nossos mais singelos agradecimentos aos parceiros que promovem e contribuem para a comunidade do Plantel de Dúvidas. Entre nas comunidades para ter acesso aos benefícios exclusivos oferecidos pelos parceiros!")}
        <span className="partner-coupon">
          <button
            type="button"
            className="partner-coupon-button"
            aria-label={t("Copiar cupom {code}", { code: couponCode })}
            onClick={copyCoupon}
          >
            {t(`Use o cupom: ${couponCode}`)}
            {copyStatus === "copied" ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
          </button>
          <span className="partner-coupon-status" role="status">{copyMessage}</span>
        </span>
      </p>

      {parceiros.map((parceiro) => (
        <section
          key={parceiro.id}
          className="hero-parceiro"
          data-parceiro={parceiro.id}
        >
          <img
            src={parceiro.imageSrc}
            alt={parceiro.name}
            className={parceiro.className}
            data-marketing-partner={parceiro.link ? parceiro.id : undefined}
            onClick={parceiro.link ? () => window.open(parceiro.link, "_blank") : undefined}
          />
          {/*
            Como colocar a imagem do parceiro:
            1) Coloque o arquivo em public/Logo_parceiros/
            2) Troque src="#" por src="/Logo_parceiros/ARQUIVO.png"
          */}
          {parceiro.label && (
            <p className="hero-parceiro-text">{parceiro.label}</p>
          )}
          {parceiro.links && (
            <div className="parceiro-links">
              {parceiro.links.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-featured={link.featured ? "" : undefined}
                >
                  {link.label}
                  <ArrowUpRight size={18} aria-hidden="true" />
                </a>
              ))}
            </div>
          )}
        </section>
      ))}

      <h2
        style={{
          fontFamily: "'Pathway Gothic One', sans-serif",
          textAlign: "center",
          fontSize: "2.5em",
          color: "green",
          marginBottom: "20px",
        }}
      > {t("Quer fazer parte dos nossos parceiros?")} </h2>
      <p className="parceria-convite"> {t("Seu trabalho pode ajudar nossos estudantes a ir mais longe? Se você oferece cursos, materiais ou mentorias para vestibulares e concursos, venha somar à comunidade do Plantel. Fale com a nossa equipe para apresentar sua proposta e levar novas oportunidades de preparação aos nossos alunos.")} </p>
      <a
        className="parceria-whatsapp"
        data-marketing-service="parceria"
        href={`https://wa.me/5524999216327?text=${encodeURIComponent(t("Olá, tenho interesse em ser parceiro do Plantel de Dúvidas. Vim pela home page do Plantel."))}`}
        target="_blank"
        rel="noopener noreferrer"
      > {t("Quero ser parceiro")} <ArrowUpRight size={18} strokeWidth={1.8} aria-hidden="true" />
      </a>
    </section>
  );
}
