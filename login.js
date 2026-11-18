const views = [...document.querySelectorAll('.view')];

function showView(name) {
  views.forEach((view) => {
    const active = view.id === `${name}-view`;
    view.hidden = !active;
    view.classList.toggle('active', active);
    view.querySelector('.feedback').textContent = '';
  });
  document.querySelector(`#${name}-view input`).focus();
}

document.querySelectorAll('[data-show]').forEach((button) => {
  button.addEventListener('click', () => showView(button.dataset.show));
});

document.querySelectorAll('form[data-form]').forEach((form) => {
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const feedback = form.querySelector('.feedback');
    if (!form.reportValidity()) return;

    const messages = {
      login: 'Formulário pronto. Conecte um serviço de autenticação para validar seu acesso.',
      signup: 'Cadastro preenchido. Conecte um serviço seguro para criar sua conta.',
      reset: 'Solicitação preenchida. Conecte um serviço de e-mail para enviar a recuperação.'
    };
    feedback.textContent = messages[form.dataset.form];
  });
});
