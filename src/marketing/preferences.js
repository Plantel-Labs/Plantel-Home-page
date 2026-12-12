import './preferences.css';

export function mountPreferences({ save, current }) {
  const container = document.createElement('div');
  container.className = 'plantel-consent';
  container.innerHTML = `
    <button type="button" class="plantel-consent-open">Preferências de cookies</button>
    <section class="plantel-consent-notice" aria-label="Preferências de cookies" hidden>
      <p>Com sua permissão, usamos o Google Analytics para medir o uso do site e a Meta para medir campanhas. <a href="/politica-de-cookies">Política de Cookies</a></p>
      <div class="plantel-consent-actions">
        <button type="button" data-choice="accept">Aceitar opcionais</button>
        <button type="button" data-choice="reject">Rejeitar opcionais</button>
        <button type="button" class="plantel-consent-settings">Personalizar</button>
      </div>
    </section>
    <dialog aria-labelledby="plantel-consent-title">
      <form>
        <h2 id="plantel-consent-title">Preferências de cookies</h2>
        <p>Escolha quais recursos opcionais podem ser usados neste site.</p>
        <label><input type="checkbox" name="analytics"> Análise de audiência (Google Analytics)</label>
        <label><input type="checkbox" name="advertising"> Mensuração publicitária (Meta Pixel)</label>
        <div class="plantel-consent-actions">
          <button type="submit">Salvar preferências</button>
          <button type="button" class="plantel-consent-close">Cancelar</button>
        </div>
      </form>
    </dialog>`;
  document.body.append(container);
  const notice = container.querySelector('section');
  const openButton = container.querySelector('.plantel-consent-open');
  const settingsButton = container.querySelector('.plantel-consent-settings');
  const dialog = container.querySelector('dialog');
  const form = dialog.querySelector('form');
  const analytics = form.elements.namedItem('analytics');
  const advertising = form.elements.namedItem('advertising');

  function refresh() {
    notice.hidden = Boolean(current());
    openButton.hidden = !notice.hidden;
  }

  function showDialog() {
    const choice = current();
    analytics.checked = choice?.analytics ?? false;
    advertising.checked = choice?.advertising ?? false;
    dialog.showModal();
  }

  function apply(choice) {
    const focusIsInside = container.contains(document.activeElement);
    save(choice);
    if (dialog.open) dialog.close();
    refresh();
    if (focusIsInside) openButton.focus();
  }

  openButton.addEventListener('click', showDialog);
  settingsButton.addEventListener('click', showDialog);
  container.querySelector('.plantel-consent-close').addEventListener('click', () => dialog.close());
  for (const button of notice.querySelectorAll('[data-choice]')) {
    button.addEventListener('click', () => {
      const accepted = button.dataset.choice === 'accept';
      apply({ analytics: accepted, advertising: accepted });
    });
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    apply({ analytics: analytics.checked, advertising: advertising.checked });
  });
  refresh();
  return refresh;
}
