export const BASE_URL = "https://cerulean-praline-8e5aa6.netlify.app";

export const ROUTES = {
    LIST: "/list",
    STATS: "/stats",
} as const;

// Реальные селекторы, выявленные из исходного кода бандла приложения
export const SELECTORS = {
    // Фильтр диапазона цен (input[type="number"] без кнопки "Применить" – фильтр применяется сразу при вводе)
    PRICE_MIN_INPUT: 'input[placeholder="От"]',
    PRICE_MAX_INPUT: 'input[placeholder="До"]',

    // Сортировка: два <select> внутри контейнеров с соответствующими label-ами
    SORT_BY_GROUP: '[class*="filters__group"]',

    // Тогл "Только срочные" – <input type="checkbox"> внутри <label>
    URGENT_TOGGLE: '[class*="urgentToggle__input"]',

    // Карточки объявлений (CSS-модуль)
    AD_CARD_PRICE: '[class*="card__price"]',
    AD_CARDS: '[class*="cards_"]',

    // Страница статистики
    REFRESH_BUTTON: 'button[aria-label="Обновить сейчас"]',
    TIMER_TOGGLE_BUTTON: 'button[aria-label*="автообновление"]',

    // Переключатель темы (присутствует на всех страницах в навбаре)
    THEME_TOGGLE: 'button[aria-label*="Switch to"]',

    // Индикатор темы на <html>
    DARK_THEME_ROOT: 'html[data-theme="dark"]',
    LIGHT_THEME_ROOT: 'html[data-theme="light"]',
} as const;

// Значения для select "Сортировать по"
export const SORT_BY_VALUES = {
    CREATED_AT: "createdAt",
    PRICE: "price",
    PRIORITY: "priority",
} as const;

// Значения для select "Порядок"
export const SORT_ORDER_VALUES = {
    DESC: "desc",
    ASC: "asc",
} as const;

// Категории (id из API)
export const CATEGORIES = {
    ELECTRONICS: 0,   // Электроника
    REAL_ESTATE: 1,   // Недвижимость
    TRANSPORT: 2,     // Транспорт
    JOBS: 3,          // Работа
    SERVICES: 4,      // Услуги
    ANIMALS: 5,       // Животные
    FASHION: 6,       // Мода
    KIDS: 7,          // Детское
} as const;

export const TIMEOUTS = {
    NAVIGATION: 15_000,
    FILTER_APPLY: 8_000,
    ELEMENT: 5_000,
} as const;
