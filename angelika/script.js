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

const today = new Date().toISOString().split('T')[0];
dateInput.min = today;
dateInput.value = today;

openModalButtons.forEach((button) => {
    button.addEventListener('click', () => {
        const chosenService = button.dataset.service;
        if (chosenService) {
            serviceSelect.value = chosenService;
        }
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
    const date = dateInput.value;
    const time = document.getElementById('booking-time').value;
    const name = document.getElementById('client-name').value.trim();
    const contact = document.getElementById('client-contact').value.trim();

    const message = [
        '🌿 Новая запись на массаж (ANGELIKA • Киров)',
        '',
        '💆‍♀️ Услуга: ' + service,
        '📅 Дата: ' + date,
        '⏰ Время: ' + time,
        '👤 Клиент: ' + name,
        '📞 Контакт: ' + contact
    ].join('\n');

    if (TG_BOT_TOKEN === 'ВСТАВЬ_СЮДА_ТОКЕН_БОТА') {
        bookingStatus.textContent = 'Запись принята! Подключите токен бота в script.js для мгновенной отправки в Telegram.';
        bookingStatus.className = 'form-status success';
        setTimeout(() => {
            bookingForm.reset();
            dateInput.value = today;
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
            bookingStatus.textContent = 'Заявка отправлена Анжелике! Скоро свяжемся с вами в Кирове для подтверждения.';
            bookingStatus.className = 'form-status success';
            setTimeout(() => {
                bookingForm.reset();
                dateInput.value = today;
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