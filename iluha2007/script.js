// 1. Імітація Бази Даних (як в MySQL)
const db_scooters = [
    {
        id: 1001,
        model: "Xiaomi Pro 2",
        battery: 85,
        station: "ЛНУ ім. Франка",
        status: "available", // available (вільний), rented (зайнятий), maintenance (сервіс)
        parts: { wheels: "OK", battery: "OK" }
    },
    {
        id: 1002,
        model: "Ninebot Max",
        battery: 15,
        station: "Площа Ринок",
        status: "maintenance", // На сервісі (низький заряд)
        parts: { wheels: "OK", battery: "Низький заряд" }
    },
    {
        id: 1003,
        model: "Bolt Custom",
        battery: 92,
        station: "Оперний театр",
        status: "rented",
        parts: { wheels: "OK", battery: "OK" }
    },
    {
        id: 1004,
        model: "Xiaomi M365",
        battery: 64,
        station: "ЛНУ ім. Франка",
        status: "available",
        parts: { wheels: "Зношені", battery: "OK" }
    }
];

// Баланс користувача
let userBalance = 150.00;
const grid = document.getElementById('scooter-grid');

// Функція оновлення балансу у шапці
function updateBalanceDisplay() {
    document.getElementById('balance').textContent = `Баланс: ${userBalance.toFixed(2)} грн`;
}

// Функція поповнення балансу
function topUpBalance() {
    const amount = prompt("Введіть суму для поповнення (грн):");
    if (amount && !isNaN(amount) && parseFloat(amount) > 0) {
        userBalance += parseFloat(amount);
        updateBalanceDisplay();
        alert(`Баланс поповнено на ${amount} грн. Новий баланс: ${userBalance.toFixed(2)} грн`);
    } else if (amount) {
        alert("Помилка: введіть коректну суму!");
    }
}

// 2. Функція відображення (Render)
function renderScooters(filterMode) {
    grid.innerHTML = ''; // Очистити сітку перед малюванням

    db_scooters.forEach(scooter => {
        // Логіка фільтрації
        if (filterMode === 'available' && scooter.status !== 'available') return;

        // Створення HTML елемента картки
        const card = document.createElement('div');
        card.className = 'card';

        // Визначення вигляду залежно від статусу
        let statusBadge = '';
        let actionButton = '';

        if (scooter.status === 'available') {
            statusBadge = '<span class="status status-free">Вільний</span>';
            actionButton = `<button class="btn-rent" onclick="rentScooter(${scooter.id})">Орендувати</button>`;
        } else if (scooter.status === 'rented') {
            statusBadge = '<span class="status status-busy">В оренді</span>';
            actionButton = `<button disabled style="opacity:0.5; width:100%; margin-top:10px;">Зайнятий</button>`;
        } else {
            statusBadge = '<span class="status status-fix">Сервіс</span>';
            actionButton = `<button class="btn-service" onclick="alert('Відправлено запит технику для самоката #${scooter.id}')">Викликати техніка</button>`;
        }

        // Заповнення картки даними
        card.innerHTML = `
            <div class="card-header">
                <span>#${scooter.id}</span>
                ${statusBadge}
            </div>
            <div class="info-row"><span>Модель:</span> <b>${scooter.model}</b></div>
            <div class="info-row"><span>Батарея:</span> <b style="color:${scooter.battery < 20 ? 'red' : 'green'}">${scooter.battery}%</b></div>
            <div class="info-row"><span>Станція:</span> ${scooter.station}</div>
            <div class="tech-info">
                🔧 Колеса: ${scooter.parts.wheels}<br>
                🔋 Батарея: ${scooter.parts.battery}
            </div>
            ${actionButton}
        `;

        grid.appendChild(card);
    });
}

// 3. Логіка оренди
function rentScooter(id) {
    const scooter = db_scooters.find(s => s.id === id);
    const rentalCost = 2; // грн за хвилину

    if (userBalance < rentalCost) {
        alert(`Недостатньо коштів! Ваш баланс: ${userBalance.toFixed(2)} грн. Мінімум для оренди: ${rentalCost} грн`);
        const topUp = confirm("Бажаєте поповнити баланс?");
        if (topUp) topUpBalance();
        return;
    }

    const confirmRent = confirm(`Підтвердіть оренду самоката #${id}.\nМодель: ${scooter.model}\nТариф: ${rentalCost} грн/хв\nВаш баланс: ${userBalance.toFixed(2)} грн`);

    if (confirmRent) {
        // Знаходимо самокат в "базі" і змінюємо статус
        scooter.status = 'rented';
        alert('Самокат розблоковано! Гарної поїздки.');
        // Оновлюємо відображення
        renderScooters('all');
    }
}

// 4. Логіка QR-коду
function scanQR() {
    // Емуляція камери через вікно введення
    const code = prompt("Наведіть камеру на QR-код (Введіть ID самоката, наприклад 1001):");
    if (code) {
        const id = parseInt(code);
        const scooter = db_scooters.find(s => s.id === id);

        if (!scooter) {
            alert("Помилка: Самокат з таким ID не знайдено!");
        } else if (scooter.status !== 'available') {
            alert(`Самокат #${id} недоступний для оренди.`);
        } else {
            rentScooter(id);
        }
    }
}

// Запуск функції при відкритті сторінки
renderScooters('all');
updateBalanceDisplay();