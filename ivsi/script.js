const filterButtons = document.querySelectorAll('.filter-btn');
const shawarmaCards = document.querySelectorAll('#shawarma .card');

filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
        filterButtons.forEach((btn) => btn.classList.remove('active'));
        button.classList.add('active');

        const filter = button.dataset.filter;

        shawarmaCards.forEach((card) => {
            const categories = card.dataset.category || '';
            if (filter === 'all' || categories.includes(filter)) {
                card.classList.remove('hidden');
            } else {
                card.classList.add('hidden');
            }
        });
    });
});

const orderButtons = document.querySelectorAll('.add-to-order');
const orderTextarea = document.getElementById('order-details');
const toast = document.getElementById('toast');
let toastTimer;

function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        toast.classList.remove('show');
    }, 2500);
}

orderButtons.forEach((button) => {
    button.addEventListener('click', () => {
        const itemName = button.dataset.item;
        const currentValue = orderTextarea.value.trim();

        if (currentValue) {
            orderTextarea.value = currentValue + '\n• ' + itemName;
        } else {
            orderTextarea.value = '• ' + itemName;
        }

        showToast('Добавлено в заказ: ' + itemName);
    });
});

const orderForm = document.getElementById('order-form');
const formStatus = document.getElementById('form-status');

const TG_BOT_TOKEN = 'ВСТАВЬ_СЮДА_ТОКЕН_БОТА';
const TG_CHAT_ID = 'ВСТАВЬ_СЮДА_СВОЙ_CHAT_ID';

orderForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const name = document.getElementById('client-name').value.trim();
    const phone = document.getElementById('client-phone').value.trim();
    const point = document.getElementById('pickup-point').value;
    const order = orderTextarea.value.trim();

    const text = [
        '🔥 Новый предзаказ IVSI',
        '',
        '👤 Имя: ' + name,
        '📞 Телефон: ' + phone,
        '📍 Точка: ' + point,
        '🌯 Заказ:',
        order
    ].join('\n');

    if (TG_BOT_TOKEN === 'ВСТАВЬ_СЮДА_ТОКЕН_БОТА') {
        formStatus.textContent = 'Заявка сформирована! Подключите токен бота в script.js для отправки в Telegram.';
        formStatus.className = 'form-status success';
        orderForm.reset();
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
                text: text
            })
        });

        if (response.ok) {
            formStatus.textContent = 'Заказ отправлен! Скоро свяжемся с вами для подтверждения.';
            formStatus.className = 'form-status success';
            orderForm.reset();
        } else {
            throw new Error('Ошибка отправки');
        }
    } catch (error) {
        formStatus.textContent = 'Не удалось отправить заказ. Позвоните нам по телефону в шапке.';
        formStatus.className = 'form-status error';
    }
});