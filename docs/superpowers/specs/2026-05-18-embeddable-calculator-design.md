# Встраиваемый калькулятор — дизайн-спецификация

## Обзор

Веб-калькулятор, встраиваемый на любой сайт через один `<script>`-тег. Поддерживает два режима: floating (плавающая панель с кнопкой-триггером) и inline (встроенный в контейнер страницы). Автоматически подхватывает цвета сайта, с возможностью ручной настройки. Фиксированный размер, без зависимостей.

## Встраивание и инициализация

### Подключение

**Floating-режим (по умолчанию):**
```html
<script src="calc-widget.js"></script>
```

**Inline-режим:**
```html
<div id="my-calc"></div>
<script src="calc-widget.js" data-target="#my-calc"></script>
```

### Определение режима

- `data-target` указан — inline, калькулятор вставляется внутрь указанного элемента
- `data-target` отсутствует — floating, скрипт создаёт кнопку-триггер и панель

### Конфигурация

Параметры через data-атрибуты:
```html
<script src="calc-widget.js" data-primary-color="#0ea5e9" data-mode="floating"></script>
```

Или через глобальный объект до загрузки скрипта:
```html
<script>window.CalcWidgetConfig = { primaryColor: '#0ea5e9', mode: 'inline', target: '#calc' };</script>
<script src="calc-widget.js"></script>
```

### Жизненный цикл

1. Скрипт загружается, читает конфиг
2. Создаёт DOM-дерево калькулятора с префиксом `calc-w-`
3. Вставляет стили через `<style>` в `<head>` с обёрткой `:where(.calc-w-root)`
4. В floating-режиме — создаёт кнопку-триггер и overlay-панель
5. Автоопределяет цвета сайта, если не заданы вручную

## DOM-структура

```html
<div class="calc-w-root" data-mode="floating|inline">
  <!-- Floating: кнопка-триггер -->
  <button class="calc-w-trigger" aria-label="Открыть калькулятор">⚙</button>

  <!-- Панель калькулятора -->
  <div class="calc-w-panel calc-w-panel--hidden">
    <div class="calc-w-header">
      <span class="calc-w-title">Калькулятор</span>
      <button class="calc-w-close" aria-label="Закрыть">×</button>
    </div>
    <div class="calc-w-display">
      <span class="calc-w-memory-indicator">M</span>
      <span class="calc-w-result">0</span>
      <button class="calc-w-copy" aria-label="Копировать результат">📋</button>
    </div>
    <div class="calc-w-memory">
      <button class="calc-w-btn calc-w-btn--memory">MC</button>
      <button class="calc-w-btn calc-w-btn--memory">MR</button>
      <button class="calc-w-btn calc-w-btn--memory">M+</button>
      <button class="calc-w-btn calc-w-btn--memory">M−</button>
    </div>
    <div class="calc-w-keys">
      <button class="calc-w-btn calc-w-btn--digit">7</button>
      <button class="calc-w-btn calc-w-btn--digit">8</button>
      <button class="calc-w-btn calc-w-btn--digit">9</button>
      <button class="calc-w-btn calc-w-btn--op">÷</button>
      <button class="calc-w-btn calc-w-btn--digit">4</button>
      <button class="calc-w-btn calc-w-btn--digit">5</button>
      <button class="calc-w-btn calc-w-btn--digit">6</button>
      <button class="calc-w-btn calc-w-btn--op">×</button>
      <button class="calc-w-btn calc-w-btn--digit">1</button>
      <button class="calc-w-btn calc-w-btn--digit">2</button>
      <button class="calc-w-btn calc-w-btn--digit">3</button>
      <button class="calc-w-btn calc-w-btn--op">−</button>
      <button class="calc-w-btn calc-w-btn--digit" data-span="2">0</button>
      <button class="calc-w-btn calc-w-btn--digit">.</button>
      <button class="calc-w-btn calc-w-btn--op">+</button>
      <button class="calc-w-btn calc-w-btn--util">C</button>
      <button class="calc-w-btn calc-w-btn--util">±</button>
      <button class="calc-w-btn calc-w-btn--util">%</button>
      <button class="calc-w-btn calc-w-btn--equals">=</button>
    </div>
    <div class="calc-w-history">
      <button class="calc-w-history-toggle">История ▾</button>
      <div class="calc-w-history-list calc-w-history-list--hidden">
        <!-- записи вида "5 + 3 = 8" -->
      </div>
    </div>
  </div>
</div>
```

## Изоляция стилей

Три уровня защиты от конфликтов с сайтом:

1. **`all: initial`** на `.calc-w-root` — сбрасывает все унаследованные стили (шрифты, цвета, размер текста)
2. **`:where(.calc-w-root)`** — обёртка всех CSS-правил даёт нулевую специфичность, стили сайта не переопределяют калькулятор
3. **Префикс `calc-w-`** — все классы уникальны, нет конфликтов имён

### Визуальный стиль (дефолтная палитра)

- Фон панели: `#f0f9ff`, граница `#e0f2fe`
- Кнопки цифр: белые `#fff`, бордер `#e2e8f0`, текст `#0c4a6e`
- Операторы (+, −, ×, ÷): основной цвет (по умолчанию `#0ea5e9`), текст белый
- Утилиты (C, ±, %): `#f1f5f9`, текст `#475569`
- Кнопка =: затемнённый основной (по умолчанию `#0284c7`), текст белый, bold
- Память (MC, MR, M+, M−): `#e0f2fe`, текст `#0369a1`
- Дисплей: белый, бордер `#e0f2fe`
- Скругления: кнопки 10px, дисплей 12px, контейнер 20px

### Автоопределение цветов

Приоритет: `data-primary-color` > `CalcWidgetConfig.primaryColor` > CSS-переменная `--primary-color` / `--accent-color` на `:root` > дефолт `#0ea5e9`

Определяются: основной цвет (операторы, =, триггер), цвет текста, фон. Остальная палитра вычисляется из основного цвета (осветление/затемнение). Ручные параметры всегда перекрывают автоопределение.

## Floating-режим

### Кнопка-триггер

- `position: fixed`, правый нижний угол (`bottom: 24px, right: 24px`)
- Круглая, 56×56px, основной цвет фона, иконка калькулятора белая
- `z-index: 999999`
- При открытии панели — скрывается, вместо неё кнопка закрытия в хедере панели

### Панель

- `position: fixed`, `bottom: 90px, right: 24px`
- Фиксированный размер: 320×480px
- Появление/скрытие через CSS-класс `calc-w-panel--hidden` (transform + opacity, 200ms)
- `z-index: 999998`
- `box-shadow` для отделения от контента
- Закрытие по: кнопке ×, Escape

### Перетаскивание

- Панель можно перетаскивать за заголовок (хедер)
- Курсор на хедере: `grab`, при перетаскивании: `grabbing`
- При начале перетаскивания позиция переключается с `bottom/right` на `top/left`
- Панель не выходит за пределы экрана
- Поддержка мыши и тач-устройств

### Сворачивание

- Кнопка «Свернуть» в хедере — панель схлопывается, остаётся кнопка-триггер
- Состояние сохраняется в `sessionStorage` — при перезагрузке виджет не выскакивает снова, если был свёрнут

## Inline-режим

- Панель вставляется внутрь `data-target` элемента без кнопки-триггера
- Всегда видима, без анимации появления
- Фиксированный размер: 320×480px (контейнер сайта отвечает за позиционирование)

## Функциональность

### Вычисления

- Операции: +, −, ×, ÷
- Процент: % (делит на 100)
- Смена знака: ±
- Очистка: C (сброс всего)
- Память: MC (очистить), MR (вызвать), M+ (прибавить), M− (вычесть)
- Десятичная точка
- Цепочечное вычисление (как обычный калькулятор)

### История вычислений

- Кнопка «История ▾» внизу панели — раскрывает список под кнопками
- Каждая запись: `5 + 3 = 8` (ввод, оператор, ввод, результат)
- Максимум 20 записей, старые удаляются
- Хранится в памяти (JS-массив), не переживает перезагрузку
- Клик по записи — подставляет результат в дисплей
- Кнопка «Очистить историю» внизу списка

### Копирование результата

- Иконка 📋 рядом с дисплеем
- Клик — `navigator.clipboard.writeText()`, результат копируется как число
- Визуальный фидбек: иконка кратко меняется на ✓ (1.5 сек)
- Fallback для HTTP: скрытый `<textarea>` + `document.execCommand('copy')`

### Клавиатура

- 0-9, . — ввод
- +, -, *, / — операции
- Enter или = — результат
- Escape — очистка (C)

## Внутренняя структура модулей

```
calc-widget.js
├── Config — чтение data-атрибутов и глобального объекта
├── StyleInjector — генерация и вставка CSS с CSS-переменными
├── ColorDetector — автоопределение цветов сайта
├── DOMBuilder — создание DOM-дерева калькулятора
├── Calculator — логика вычислений, память, история
├── FloatingMode — кнопка-триггер, панель, анимации, сворачивание
├── KeyboardHandler — ввод с клавиатуры
└── init() — точка входа, вызывается автоматически при загрузке скрипта
```

## Файловая структура проекта

```
/src
  config.js
  style-injector.js
  color-detector.js
  dom-builder.js
  calculator.js
  floating-mode.js
  keyboard-handler.js
  init.js
/build.js          — скрипт сборки (конкатенация + минификация)
/calc-widget.js    — собранный файл для продакшена
/calc-widget.min.js— минифицированный (~8–12 КБ gzipped)
/index.html        — демо-страница для тестирования
```

## Доставка

Файл размещается на любом статическом хостинге (CDN, S3, GitHub Pages). Владелец сайта указывает URL: `<script src="https://example.com/calc-widget.js"></script>`. Никакого билд-процесса на стороне сайта, никаких зависимостей.
