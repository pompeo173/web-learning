const tabButtons = document.querySelectorAll('.tab-btn');
const tabContents = document.querySelectorAll('.tab-content');

tabButtons.forEach((button) => {
    button.addEventListener('click', () => {
        tabButtons.forEach((btn) => btn.classList.remove('active'));
        tabContents.forEach((content) => content.classList.remove('active'));

        button.classList.add('active');
        const targetId = 'tab-' + button.dataset.tab;
        document.getElementById(targetId).classList.add('active');
    });
});

const modal = document.getElementById('booking-modal');
const closeModalBtn = document.getElementById('close-modal');
const openModalButtons = document.querySelectorAll('.open-modal');
const serviceSelect = document.getElementById('service-select');
const dateInput = document.getElementById('booking-date');
const timeSelect = document.getElementById('booking-time');
const datetimeFields = document.getElementById('datetime-fields');
const certificateFields = document.getElementById('certificate-fields');
const modalTitle = document.getElementById('modal-title');
const modalSubtitle = document.getElementById('modal-subtitle');
const submitBtn = document.getElementById('submit-btn');

const today = new Date().toISOString().split('T')[0];
dateInput.min = today;
dateInput.value = today;

function updateModalMode() {
    const isCertificate = serviceSelect.value === 'Подарочный сертификат';

    if (isCertificate) {
        datetimeFields.style.display = 'none';
        certificateFields.style.display = 'grid';
        dateInput.required = false;
        timeSelect.required = false;
        modalTitle.textContent = 'Оформить сертификат';
        modalSubtitle.textContent = 'Получатель сам выберет удобный день и запишется по сертификату в течение 3 месяцев.';
        submitBtn.textContent = 'Заказать сертификат';
    } else {
        datetimeFields.style.display = 'grid';
        certificateFields.style.display = 'none';
        dateInput.required = true;
        timeSelect.required = true;
        modalTitle.textContent = 'Записаться на приём';
        modalSubtitle.textContent = 'Выберите программу и удобное время — я свяжусь с вами для подтверждения.';
        submitBtn.textContent = 'Подтвердить запись';
    }
}

serviceSelect.addEventListener('change', updateModalMode);

openModalButtons.forEach((button) => {
    button.addEventListener('click', () => {
        const chosenService = button.dataset.service;
        if (chosenService) {
            serviceSelect.value = chosenService;
        }
        updateModalMode();
        modal.classList.add('open');
        modal.setAttribute('aria-hidden', 'false');
    });
});

function closeModal() {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
}

closeModalBtn.addEventListener('click', closeModal);

modal.addEventListener('click', (event) => {
    if (event.target === modal) {
        closeModal();
    }
});

document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && modal.classList.contains('open')) {
        closeModal();
    }
});

const bookingForm = document.getElementById('booking-form');
const bookingStatus = document.getElementById('booking-status');

const TG_BOT_TOKEN = 'ВСТАВЬ_СЮДА_ТОКЕН_БОТА';
const TG_CHAT_ID = 'ВСТАВЬ_СЮДА_СВОЙ_CHAT_ID';

bookingForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const service = serviceSelect.value;
    const isCertificate = service === 'Подарочный сертификат';
    const name = document.getElementById('client-name').value.trim();
    const contact = document.getElementById('client-contact').value.trim();

    let messageLines = [];

    if (isCertificate) {
        const certFormat = document.getElementById('cert-format').value;
        const certValue = document.getElementById('cert-value').value.trim() || 'Не указан';
        messageLines = [
            '🎁 Заказ подарочного сертификата (ANGELIKA • Киров)',
            '',
            '📄 Формат: ' + certFormat,
            '💳 Номинал / программа: ' + certValue,
            '👤 Покупатель: ' + name,
            '📞 Контакт: ' + contact
        ];
    } else {
        const date = dateInput.value;
        const time = timeSelect.value;
        messageLines = [
            '🌿 Новая запись на массаж (ANGELIKA • Киров)',
            '',
            '💆‍♀️ Услуга: ' + service,
            '📅 Дата: ' + date,
            '⏰ Время: ' + time,
            '👤 Клиент: ' + name,
            '📞 Контакт: ' + contact
        ];
    }

    const message = messageLines.join('\n');

    if (TG_BOT_TOKEN === 'ВСТАВЬ_СЮДА_ТОКЕН_БОТА') {
        bookingStatus.textContent = isCertificate
            ? 'Заявка на сертификат принята! Подключите токен бота в script.js для отправки в Telegram.'
            : 'Запись принята! Подключите токен бота в script.js для отправки в Telegram.';
        bookingStatus.className = 'form-status success';
        setTimeout(() => {
            bookingForm.reset();
            dateInput.value = today;
            updateModalMode();
            bookingStatus.textContent = '';
            closeModal();
        }, 2500);
        return;
    }

    try {
        const response = await fetch(`https://api.telegram.org/bot${TG_BOT_TOKEN}/sendMessage`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                chat_id: TG_CHAT_ID,
                text: message
            })
        });

        if (response.ok) {
            bookingStatus.textContent = isCertificate
                ? 'Заявка на сертификат отправлена Анжелике! Скоро свяжемся с вами.'
                : 'Заявка отправлена Анжелике! Скоро свяжемся с вами для подтверждения.';
            bookingStatus.className = 'form-status success';
            setTimeout(() => {
                bookingForm.reset();
                dateInput.value = today;
                updateModalMode();
                bookingStatus.textContent = '';
                closeModal();
            }, 2500);
        } else {
            throw new Error('Ошибка отправки');
        }
    } catch (error) {
        bookingStatus.textContent = 'Не удалось отправить заявку. Позвоните или напишите по номеру в контактах.';
        bookingStatus.className = 'form-status error';
    }
});