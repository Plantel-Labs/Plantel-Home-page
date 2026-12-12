import { ArrowLeft, Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

export default function LegalHeader() {
  const [isDarkMode, setIsDarkMode] = useState(() => {
    try { return globalThis.window?.localStorage.getItem("theme") === "dark"; }
    catch { return false; }
  });

  useEffect(() => {
    document.body.classList.toggle("dark-theme", isDarkMode);
    try { localStorage.setItem("theme", isDarkMode ? "dark" : "light"); } catch { /* Tema válido nesta página. */ }
  }, [isDarkMode]);

  return (
    <div className="privacy-topbar" role="banner">
      <a href="/" aria-label="Voltar para a página inicial"><ArrowLeft size={17} /> Voltar ao Plantel</a>
      <a className="privacy-brand" href="/" aria-label="Plantel de Dúvidas - página inicial">
        <img src="/images/plantel-nova.webp" alt="" />
      </a>
      <button type="button" onClick={() => setIsDarkMode(value => !value)} aria-label={isDarkMode ? "Ativar tema claro" : "Ativar tema escuro"} aria-pressed={isDarkMode}>
        {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
      </button>
    </div>
  );
}
