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
