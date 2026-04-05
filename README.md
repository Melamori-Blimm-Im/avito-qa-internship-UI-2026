# UI-тесты платформы модерации объявлений – Задание 2.2

Автоматизированные E2E-тесты Playwright для платформы модерации объявлений Avito.

**Тестируемый сайт:** https://cerulean-praline-8e5aa6.netlify.app

---

## Быстрый старт

### Требования

- Node.js 18+
- npm 8+

### Установка

```bash
# 1. Установить зависимости
npm install

# 2. Установить браузеры Playwright
npx playwright install chromium
```

### Запуск тестов

```bash
# Все тесты (desktop + mobile)
npm test

# Только desktop-тесты
npm run test:desktop

# Только mobile-тесты
npm run test:mobile

# С открытым браузером (headful)
npm run test:headed

# Интерактивный UI Playwright
npm run test:ui

# Режим отладки
npm run test:debug

# Открыть HTML-отчёт после прогона
npm run report
```

### Запуск отдельных файлов

```bash
npx playwright test tests/desktop/priceFilter.test.ts
npx playwright test tests/desktop/sort.test.ts
npx playwright test tests/desktop/categoryFilter.test.ts
npx playwright test tests/desktop/urgentToggle.test.ts
npx playwright test tests/desktop/statsTimer.test.ts
npx playwright test tests/mobile/themeToggle.test.ts
```

---

## Покрытие тестами

| Область | Тесты | Файл |
|---------|-------|------|
| Фильтр «Диапазон цен» | TC-01–08 | `priceFilter.test.ts` |
| Сортировка «По цене» | TC-09–15 | `sort.test.ts` |
| Фильтр «Категория» | TC-16–22 | `categoryFilter.test.ts` |
| Тогл «Только срочные» | TC-23–29, TC-27a | `urgentToggle.test.ts` |
| Таймер автообновления (stats) | TC-30–38 | `statsTimer.test.ts` |
| Сброс фильтров | TC-55–58 | `resetFilters.test.ts` |
| Фильтр «Приоритет» | TC-51–54 | `priorityFilter.test.ts` |
| Переключение темы (mobile) | TC-39–47 | `themeToggle.test.ts` |

---

## Найденные баги

### BUG-001 – Фильтр цен: сдвиг значений на +5000 (P1)

При вводе значения фильтра «От» / «До» в API уходит `введённое_значение + 5000`.  
Пользователь вводит диапазон 1000–5000 ₽, а API получает 6000–10000 ₽.

**Тесты, фиксирующие баг:** TC-04, TC-05, TC-06  
**Подробности:** [BUGS.md](./BUGS.md#bug-001)

### BUG-002 – Страница статистики: кнопка «Включить автообновление» не работает (P2)

После остановки таймера его невозможно запустить снова без перезагрузки страницы.

**Тесты, фиксирующие баг:** TC-36, TC-37  
**Подробности:** [BUGS.md](./BUGS.md#bug-002)

### BUG-003 – Кнопки «Сбросить» не работают (P1)

Обе кнопки сброса фильтров (`onClick: () => {}`) не выполняют никаких действий.

**Тесты, фиксирующие баг:** TC-56, TC-57  
**Подробности:** [BUGS.md](./BUGS.md#bug-003)

### BUG-004 – Фильтр «Приоритет» и тогл «Только срочные» игнорируются сервером (P1)

API не применяет параметр `priority` — возвращает все 150 объявлений независимо от фильтра.

**Тесты, фиксирующие баг:** TC-27a, TC-52, TC-53  
**Подробности:** [BUGS.md](./BUGS.md#bug-004)

---

## Технические решения

### Селекторы

Приложение использует CSS-модули без `data-marker` / `data-testid` атрибутов.  
Стратегия выбора элементов:

| Элемент | Селектор |
|---------|----------|
| Поле «От» | `input[placeholder="От"]` |
| Поле «До» | `input[placeholder="До"]` |
| Select сортировки | `[class*="filters__group"]:has(label:text("Сортировать по")) select` |
| Select категории | `[class*="filters__group"]:has(label:text("Категория")) select` |
| Тогл срочных | `[class*="urgentToggle__input"]` |
| Цена карточки | `[class*="card__price"]` |
| Кнопка «Обновить» | `button[aria-label="Обновить сейчас"]` |
| Кнопка таймера | `button[aria-label*="автообновление"]` |
| Переключатель темы | `button[aria-label*="Switch to"]` |

### Устойчивость к меняющимся данным

- Тесты не привязаны к фиксированному количеству карточек
- Используются относительные проверки (`≤ totalCount`, `≥ filteredCount`)
- Перед каждым тестом страница открывается заново (`beforeEach`)

---

## Конфигурация окружений

| Параметр | Desktop | Mobile |
|----------|---------|--------|
| Браузер | Chromium | Chromium (Pixel 5 UA) |
| Viewport | 1440×900 | 393×851 |
| Тесты | `tests/desktop/**` | `tests/mobile/**` |
| headless | true | true |

## Структура проекта

```
avito-qa-internship-UI-2026/
├── config/
│   └── consts.ts               # URL, роуты, селекторы, таймауты
├── pages/
│   ├── basePage.ts             # Абстрактный базовый класс с общими методами
│   ├── listPage/
│   │   └── listPage.ts         # Page Object для /list (фильтры, сортировка)
│   ├── statsPage/
│   │   └── statsPage.ts        # Page Object для /stats (таймер)
│   └── themePage/
│       └── themePage.ts        # Page Object для переключения темы
├── tests/
│   ├── desktop/
│   │   ├── priceFilter.test.ts   # TC-01–08: фильтр «Диапазон цен»
│   │   ├── sort.test.ts          # TC-09–15: сортировка по цене
│   │   ├── categoryFilter.test.ts # TC-16–22: фильтр «Категория»
│   │   ├── urgentToggle.test.ts  # TC-23–29: тогл «Только срочные»
│   │   └── statsTimer.test.ts    # TC-30–38: таймер автообновления
│   └── mobile/
│       └── themeToggle.test.ts   # TC-39–47: переключение темы (мобиль)
├── playwright.config.ts
├── package.json
├── tsconfig.json
├── TESTCASES.md               # Таблицы тест-кейсов
└── BUGS.md                    # Описание найденных багов
```
