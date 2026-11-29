'use strict';

document.addEventListener('DOMContentLoaded', () => {

    /* =====================================
       CONFIGURAÇÕES
    ===================================== */

    const CONFIG = {
        // IMPORTANTE:
        // Substitua pelo número de WhatsApp que receberá os contatos.
        // Formato: código do país + DDD + número.
        // Exemplo fictício: 5511999999999
        whatsappDestino: '5511999999999'
    };

    const totalSteps = 7;

    /* =====================================
       ANO AUTOMÁTICO
    ===================================== */

    const yearElement = document.querySelector('#year');

    if (yearElement) {
        yearElement.textContent = new Date().getFullYear();
    }

    /* =====================================
       ANIMAÇÃO AO ROLAR A PÁGINA
    ===================================== */

    const revealElements = document.querySelectorAll('[data-reveal]');

    if ('IntersectionObserver' in window) {

        const observer = new IntersectionObserver((entries, observerInstance) => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {

                    entry.target.classList.add('is-visible');

                    observerInstance.unobserve(entry.target);

                }

            });

        }, {
            threshold: 0.12
        });

        revealElements.forEach(element => {
            observer.observe(element);
        });

    } else {

        revealElements.forEach(element => {
            element.classList.add('is-visible');
        });

    }

    /* =====================================
       ELEMENTOS DO FORMULÁRIO
    ===================================== */

    const form = document.querySelector('#lead-form');

    if (!form) {
        return;
    }

    const steps = [...form.querySelectorAll('.form-step')];

    const nextButton = document.querySelector('#next-button');
    const backButton = document.querySelector('#back-button');

    const stepLabel = document.querySelector('#step-label');
    const stepPercent = document.querySelector('#step-percent');

    const progressBar = document.querySelector('#progress-bar');

    const formError = document.querySelector('#form-error');

    const formContent = document.querySelector('#form-content');

    const successMessage = document.querySelector('#success-message');

    const whatsappLink = document.querySelector('#whatsapp-link');

    let currentStep = 1;

    /* =====================================
       EXIBIR ETAPA
    ===================================== */

    function showStep(step) {

        currentStep = step;

        steps.forEach(element => {

            const elementStep = Number(element.dataset.step);

            element.hidden = elementStep !== currentStep;

        });

        const percentage = Math.round((currentStep / totalSteps) * 100);

        stepLabel.textContent = `ETAPA ${currentStep} DE ${totalSteps}`;

        stepPercent.textContent = `${percentage}%`;

        progressBar.style.width = `${percentage}%`;

        backButton.disabled = currentStep === 1;

        nextButton.innerHTML = currentStep === totalSteps
            ? 'Finalizar <i class="bi bi-check-lg"></i>'
            : 'Próxima etapa <i class="bi bi-arrow-right"></i>';

        hideError();

    }

    /* =====================================
       MENSAGENS DE ERRO
    ===================================== */

    function showError(message) {

        formError.textContent = message;

        formError.hidden = false;

    }

    function hideError() {

        formError.textContent = '';

        formError.hidden = true;

    }

    /* =====================================
       VALIDAR ETAPA ATUAL
    ===================================== */

    function validateStep() {

        const activeStep = steps.find(element => {

            return Number(element.dataset.step) === currentStep;

        });

        if (!activeStep) {
            return false;
        }

        const requiredInputs = activeStep.querySelectorAll('[required]');

        for (const input of requiredInputs) {

            if (input.type === 'radio') {

                const radioGroup = activeStep.querySelectorAll(
                    `input[name="${input.name}"]`
                );

                const checked = [...radioGroup].some(radio => radio.checked);

                if (!checked) {

                    showError('Selecione uma das opções para continuar.');

                    return false;

                }

                continue;

            }

            if (!input.value.trim()) {

                showError('Preencha todos os campos obrigatórios.');

                input.focus();

                return false;

            }

        }

        const whatsappInput = activeStep.querySelector('#whatsapp');

        if (whatsappInput) {

            const digits = whatsappInput.value.replace(/\D/g, '');

            if (digits.length < 10 || digits.length > 11) {

                showError('Informe um WhatsApp válido com DDD.');

                whatsappInput.focus();

                return false;

            }

        }

        hideError();

        return true;

    }

    /* =====================================
       AVANÇAR ETAPA
    ===================================== */

    nextButton.addEventListener('click', () => {

        if (!validateStep()) {
            return;
        }

        if (currentStep < totalSteps) {

            showStep(currentStep + 1);

            return;

        }

        finishForm();

    });

    /* =====================================
       VOLTAR ETAPA
    ===================================== */

    backButton.addEventListener('click', () => {

        if (currentStep > 1) {

            showStep(currentStep - 1);

        }

    });

    /* =====================================
       COLETAR RESPOSTAS
    ===================================== */

    function getFormData() {

        const formData = new FormData(form);

        return {

            nome: formData.get('nome') || '',
            whatsapp: formData.get('whatsapp') || '',
            empresa: formData.get('empresa') || '',
            presenca: formData.get('presenca') || 'Não informado',
            situacao: formData.get('situacao') || '',
            volume: formData.get('volume') || '',
            papel: formData.get('papel') || '',
            investimento: formData.get('investimento') || '',
            compromisso: formData.get('compromisso') || ''

        };

    }

    /* =====================================
       GERAR MENSAGEM
    ===================================== */

    function generateMessage(data) {

        return `
Olá! Gostaria de solicitar uma sessão estratégica.

*DADOS DO CONTATO*

Nome: ${data.nome}
WhatsApp: ${data.whatsapp}

*DADOS DA EMPRESA*

Empresa: ${data.empresa}
Instagram/Site: ${data.presenca}

*DIAGNÓSTICO COMERCIAL*

Situação atual: ${data.situacao}
Volume de leads: ${data.volume}
Cargo na empresa: ${data.papel}
Investimento disponível: ${data.investimento}
Disponibilidade: ${data.compromisso}

Aguardo o retorno. Obrigado!
        `.trim();

    }

    /* =====================================
       FINALIZAR FORMULÁRIO
    ===================================== */

    function finishForm() {

        const data = getFormData();

        const destination = CONFIG.whatsappDestino.replace(/\D/g, '');

        if (!/^\d{12,13}$/.test(destination)) {

            showError('O número de WhatsApp do responsável pelo site ainda não foi configurado corretamente.');

            return;

        }

        const message = generateMessage(data);

        const url = `https://wa.me/${destination}?text=${encodeURIComponent(message)}`;

        whatsappLink.href = url;

        formContent.hidden = true;

        successMessage.hidden = false;

        successMessage.scrollIntoView({
            behavior: 'smooth',
            block: 'center'
        });

    }

    /* =====================================
       MÁSCARA DE WHATSAPP
    ===================================== */

    const phoneInput = document.querySelector('#whatsapp');

    if (phoneInput) {

        phoneInput.addEventListener('input', () => {

            let value = phoneInput.value.replace(/\D/g, '').slice(0, 11);

            if (value.length > 10) {

                value = value.replace(
                    /^(\d{2})(\d{5})(\d{4})$/,
                    '($1) $2-$3'
                );

            } else if (value.length > 6) {

                value = value.replace(
                    /^(\d{2})(\d{4})(\d{0,4})$/,
                    '($1) $2-$3'
                );

            } else if (value.length > 2) {

                value = value.replace(
                    /^(\d{2})(\d{0,5})$/,
                    '($1) $2'
                );

            } else if (value.length > 0) {

                value = value.replace(
                    /^(\d*)$/,
                    '($1'
                );

            }

            phoneInput.value = value;

        });

    }

    /* =====================================
       INICIALIZAÇÃO
    ===================================== */

    showStep(1);

});
