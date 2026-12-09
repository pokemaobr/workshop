const dateOptions = document.querySelectorAll('.date-option');
const selectedDate = document.querySelector('#selected-date');
const registrationLink = document.querySelector('#registration-link');

function updateRegistration(date, focusEl) {
  if (!date) return;

  // Atualiza texto e acessibilidade do botão principal
  selectedDate.textContent = date;
  registrationLink.setAttribute('aria-label', `Quero reservar a turma de ${date}`);

  // Opcional: pré-preencher formulário do Google Forms (substitua pelo seu entry.* quando souber)
  // const url = new URL(registrationLink.href);
  // url.searchParams.set('entry.123456', date); // <- troque 123456 pelo ID do campo de data no seu formulário
  // registrationLink.href = url.toString();

  // Sincroniza estado visual e aria-checked nos botões
  dateOptions.forEach((option) => {
    const isSelected = option.dataset.date === date;
    option.classList.toggle('is-selected', isSelected);
    option.setAttribute('aria-checked', String(isSelected));

    // A11y (opcional): roving tabindex
    // option.tabIndex = isSelected ? 0 : -1;
  });

  // Garante foco no item atualizado quando for navegação por teclado
  if (focusEl) focusEl.focus();
}

function getNext(option) {
  return option.nextElementSibling || dateOptions[0];
}

function getPrevious(option) {
  return option.previousElementSibling || dateOptions[dateOptions.length - 1];
}

// Listeners
dateOptions.forEach((option) => {
  option.addEventListener('click', () => updateRegistration(option.dataset.date));

  option.addEventListener('keydown', (event) => {
    const key = event.key;

    if (key === 'ArrowDown' || key === 'ArrowRight') {
      event.preventDefault();
      const next = getNext(option);
      updateRegistration(next.dataset.date, next);
      return;
    }

    if (key === 'ArrowUp' || key === 'ArrowLeft') {
      event.preventDefault();
      const prev = getPrevious(option);
      updateRegistration(prev.dataset.date, prev);
      return;
    }

    // Seleciona explicitamente o item focado com Espaço/Enter
    if (key === ' ' || key === 'Enter') {
      event.preventDefault();
      updateRegistration(option.dataset.date, option);
      return;
    }

    // Home: primeiro | End: último
    if (key === 'Home') {
      event.preventDefault();
      const first = dateOptions[0];
      updateRegistration(first.dataset.date, first);
      return;
    }
    if (key === 'End') {
      event.preventDefault();
      const last = dateOptions[dateOptions.length - 1];
      updateRegistration(last.dataset.date, last);
      return;
    }
  });
});

// Mantém a data selecionada visível quando a pessoa chega pela navegação.
// Foca o primeiro "radio" sem rolar a página.
document.querySelectorAll('a[href="#inscricao"]').forEach((link) => {
  link.addEventListener('click', () => {
    window.setTimeout(() => dateOptions[0]?.focus({ preventScroll: true }), 400);
  });
});

// Inicialização: usa a data marcada no HTML ou, se ausente, a primeira disponível.
const initiallySelected = document.querySelector('.date-option.is-selected')?.dataset.date
  || dateOptions[0]?.dataset.date;

if (initiallySelected) {
  updateRegistration(initiallySelected);
}

// Opcional: GA4 para medir conversão por data selecionada
if (typeof gtag === 'function') {
  registrationLink.addEventListener('click', () => {
    gtag('event', 'inscricao_click', {
      event_category: 'cta',
      event_label: selectedDate.textContent,
      value: 1,
    });
  });
}

// ==============================
// Pix – copiar código e chave
// ==============================
(function initPixCopy() {
  const pixBox = document.querySelector('#pix-box');
  if (!pixBox) return;

  // Elementos
  const inputPayload = document.querySelector('#pix-payload');
  const inputCNPJ = document.querySelector('#pix-cnpj');
  const btnCopyPayload = document.querySelector('#copy-pix-payload');
  const btnCopyCNPJ = document.querySelector('#copy-pix-cnpj');
  const feedback = document.querySelector('#copy-feedback');

  // Valores de segurança vindos do HTML (data-*)
  const payloadValue = pixBox.getAttribute('data-pix-payload') || inputPayload?.value || '';
  const cnpjValue = pixBox.getAttribute('data-pix-cnpj') || inputCNPJ?.value || '';

  function announce(msg) {
    if (feedback) {
      feedback.textContent = msg;
    } else {
      // Fallback mínimo
      console.log(msg);
    }
  }

  async function copyToClipboard(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (err) {
      // Fallback para seleção manual
      return false;
    }
  }

  function fallbackSelectAndCopy(inputEl, text) {
    if (!inputEl) return false;
    try {
      inputEl.removeAttribute('readonly');
      inputEl.value = text;
      inputEl.select();
      const ok = document.execCommand && document.execCommand('copy');
      inputEl.setAttribute('readonly', 'readonly');
      return !!ok;
    } catch (_) {
      return false;
    }
  }

  btnCopyPayload?.addEventListener('click', async () => {
    const text = payloadValue.trim();
    const ok = await copyToClipboard(text) || fallbackSelectAndCopy(inputPayload, text);
    announce(ok ? 'Código Pix (copia e cola) copiado!' : 'Não foi possível copiar automaticamente. Selecione e copie o código manualmente.');
    // Opcional: pequeno feedback visual
    btnCopyPayload.disabled = true;
    setTimeout(() => (btnCopyPayload.disabled = false), 700);
  });

  btnCopyCNPJ?.addEventListener('click', async () => {
    const text = cnpjValue.trim();
    const ok = await copyToClipboard(text) || fallbackSelectAndCopy(inputCNPJ, text);
    announce(ok ? 'Chave Pix CNPJ copiada!' : 'Não foi possível copiar automaticamente. Selecione e copie a chave manualmente.');
    btnCopyCNPJ.disabled = true;
    setTimeout(() => (btnCopyCNPJ.disabled = false), 700);
  });
})();