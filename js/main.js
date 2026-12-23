/* ==========================================================================
   SOLARIS ENERGIA SUSTENTÁVEL - JAVASCRIPT LOGIC
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

    // Constante WhatsApp Oficial Solaris
    const OFFICIAL_WHATSAPP = '5521972835709';
    // Chave pública do Web3Forms ligada a contato@solarises.com.br. Vazia = só WhatsApp.
    const EMAIL_FORM_KEY = '';

    // 1. Mobile Menu Toggle
    const hamburgerBtn = document.getElementById('hamburgerBtn');
    const navMenu = document.getElementById('navMenu');

    if (hamburgerBtn && navMenu) {
        hamburgerBtn.addEventListener('click', () => {
            navMenu.classList.toggle('active');
            hamburgerBtn.classList.toggle('open');
        });

        // Close mobile drawer when clicking link
        document.querySelectorAll('.nav-links a').forEach(link => {
            link.addEventListener('click', () => {
                navMenu.classList.remove('active');
            });
        });
    }

    // 2. Quick Sim Input in Hero
    const quickBillInput = document.getElementById('quickBill');
    const quickYearlyRes = document.getElementById('quickYearlyRes');

    if (quickBillInput && quickYearlyRes) {
        const updateQuickSim = () => {
            const billVal = parseFloat(quickBillInput.value) || 0;
            const yearlySavings = Math.max(0, billVal * 0.9 * 12);
            quickYearlyRes.textContent = `R$ ${yearlySavings.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
        };

        quickBillInput.addEventListener('input', updateQuickSim);
        updateQuickSim();
    }

    // 3. Main Solar Calculator Logic
    const billRange = document.getElementById('billRange');
    const billValDisplay = document.getElementById('billValDisplay');
    const resNewBill = document.getElementById('resNewBill');
    const resMonthlySaving = document.getElementById('resMonthlySaving');
    const resYearlySaving = document.getElementById('resYearlySaving');
    const res25YearSaving = document.getElementById('res25YearSaving');
    const resCO2 = document.getElementById('resCO2');
    const sendCalcToWhatsappBtn = document.getElementById('sendCalcToWhatsappBtn');
    const propBtns = document.querySelectorAll('.prop-btn');

    let currentPropType = 'Residencial';

    // Property Type buttons selector
    propBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            propBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentPropType = btn.getAttribute('data-type');
            calculateSavings();
        });
    });

    function calculateSavings() {
        if (!billRange) return;

        const bill = parseFloat(billRange.value);
        if (billValDisplay) {
            billValDisplay.textContent = bill.toLocaleString('pt-BR');
        }

        // Estimativa: Tarifa mínima de conexão fica entre R$ 80 a R$ 250 dependendo do padrão
        const minTariff = bill > 3000 ? 250 : (bill > 1000 ? 120 : 70);
        const monthlySaving = Math.max(0, bill - minTariff);
        const yearlySaving = monthlySaving * 12;
        const total25Years = yearlySaving * 25;

        // Estimativa de pegada de carbono (kg CO2 por kWh evitado)
        const estimatedKwh = bill / 1.15; // Média tarifa R$ 1.15 por kWh no RJ
        const yearlyCO2Tons = (estimatedKwh * 12 * 0.084 / 1000).toFixed(1);

        if (resNewBill) resNewBill.textContent = `R$ ${minTariff.toLocaleString('pt-BR')},00/mês`;
        if (resMonthlySaving) resMonthlySaving.textContent = `R$ ${monthlySaving.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
        if (resYearlySaving) resYearlySaving.textContent = `R$ ${yearlySaving.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
        if (res25YearSaving) res25YearSaving.textContent = `R$ ${total25Years.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
        if (resCO2) resCO2.textContent = `${yearlyCO2Tons} toneladas`;
    }

    if (billRange) {
        billRange.addEventListener('input', calculateSavings);
        calculateSavings(); // Initial trigger
    }

    // Direct WhatsApp send with calculated parameters
    if (sendCalcToWhatsappBtn) {
        sendCalcToWhatsappBtn.addEventListener('click', () => {
            const bill = billRange ? billRange.value : '1200';
            const monthlySaving = resMonthlySaving ? resMonthlySaving.textContent : '';
            const yearlySaving = resYearlySaving ? resYearlySaving.textContent : '';

            const msg = `Ol%C3%A1!%20Fiz%20uma%20simula%C3%A7%C3%A3o%20no%20site%20da%20Solaris:%0A` +
                        `%E2%96%B6%20Tipo:%20${encodeURIComponent(currentPropType)}%0A` +
                        `%E2%96%B6%20Conta%20Atual:%20R$%20${bill},00/m%C3%AAs%0A` +
                        `%E2%96%B6%20Economia%20Estimada:%20${encodeURIComponent(monthlySaving)}/m%C3%AAs%20(${encodeURIComponent(yearlySaving)}/ano)%0A%0A` +
                        `Gostaria%20de%20solicitar%20um%20estudo%20gratuito%20de%20viabilidade!`;

            window.open(`https://wa.me/${OFFICIAL_WHATSAPP}?text=${msg}`, '_blank');
        });
    }

    // 4. Formulário de orçamento (WhatsApp e e-mail)
    const leadForm = document.getElementById('leadForm');
    const formFeedback = document.getElementById('formFeedback');

    if (leadForm) {
        leadForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const name = document.getElementById('leadName').value.trim();
            const email = document.getElementById('leadEmail').value.trim();
            const phone = document.getElementById('leadPhone').value.trim();
            const city = document.getElementById('leadCity').value.trim();
            const bill = document.getElementById('leadBill').value.trim();
            const type = document.getElementById('leadType').value;

            // Abre o WhatsApp com o pedido preenchido (antes era enviado por enviar-email.php)
            const msg = `Olá! Vim pelo site da Solaris e quero um orçamento.\n\n` +
                `Nome: ${name}\nE-mail: ${email}\nTelefone: ${phone}\n` +
                `Cidade/Bairro: ${city}\nConta atual: ${bill}\nTipo de imóvel: ${type}`;
            const url = `https://wa.me/${OFFICIAL_WHATSAPP}?text=${encodeURIComponent(msg)}`;

            // Cópia por e-mail, sem atrasar a abertura do WhatsApp
            if (EMAIL_FORM_KEY) {
                fetch('https://api.web3forms.com/submit', {
                    method: 'POST',
                    keepalive: true,
                    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                    body: JSON.stringify({
                        access_key: EMAIL_FORM_KEY,
                        subject: 'Nova Solicitação de Orçamento - Site Solaris',
                        from_name: 'Site Solaris',
                        replyto: email,
                        Nome: name, 'E-mail': email, Telefone: phone,
                        'Cidade/Bairro': city, 'Conta atual': bill, 'Tipo de imóvel': type
                    })
                }).catch((error) => console.error('Falha no envio por e-mail:', error));
            }

            if (!window.open(url, '_blank')) window.location.href = url;

            if (formFeedback) {
                formFeedback.style.display = 'block';
                formFeedback.style.backgroundColor = '#d4edda';
                formFeedback.style.color = '#155724';
                formFeedback.textContent = 'Abrimos o WhatsApp com seu pedido preenchido. É só enviar a mensagem.';
            }
        });
    }

    // 5. Project Filtering (em projetos.html)
    const filterBtns = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card');

    if (filterBtns.length > 0 && projectCards.length > 0) {
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                const filterValue = btn.getAttribute('data-filter');

                projectCards.forEach(card => {
                    const category = card.getAttribute('data-category');
                    if (filterValue === 'all' || category === filterValue) {
                        card.style.display = 'flex';
                    } else {
                        card.style.display = 'none';
                    }
                });
            });
        });
    }

    // 6. FAQ Accordion Toggle
    const faqItems = document.querySelectorAll('.faq-item');
    faqItems.forEach(item => {
        const questionBtn = item.querySelector('.faq-question');
        const answer = item.querySelector('.faq-answer');

        if (questionBtn && answer) {
            questionBtn.addEventListener('click', () => {
                const isActive = item.classList.contains('active');

                // Close all other items
                faqItems.forEach(otherItem => {
                    otherItem.classList.remove('active');
                    const otherAns = otherItem.querySelector('.faq-answer');
                    if (otherAns) otherAns.style.maxHeight = null;
                });

                // Toggle current item
                if (!isActive) {
                    item.classList.add('active');
                    answer.style.maxHeight = answer.scrollHeight + 'px';
                }
            });
        }
    });

    // 7. Navbar Scroll Highlight & Shadow Effect
    const navbar = document.getElementById('navbar');
    const sections = document.querySelectorAll('section[id]');

    window.addEventListener('scroll', () => {
        const scrollY = window.pageYOffset;

        if (navbar) {
            if (scrollY > 50) {
                navbar.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.4)';
            } else {
                navbar.style.boxShadow = 'none';
            }
        }

        // Active link tracking
        sections.forEach(current => {
            const sectionHeight = current.offsetHeight;
            const sectionTop = current.offsetTop - 100;
            const sectionId = current.getAttribute('id');

            if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
                document.querySelectorAll('.nav-links a').forEach(a => {
                    if (a.getAttribute('href') && a.getAttribute('href').includes(`#${sectionId}`)) {
                        document.querySelectorAll('.nav-links a').forEach(l => l.classList.remove('active'));
                        a.classList.add('active');
                    }
                });
            }
        });
    });

});
