# URL Shortener

Сервіс коротких посилань. Користувач вставляє довгу адресу, отримує посилання із 7 символів і бачить, скільки разів ним скористалися. Перейти за посиланням може будь-хто, реєстрація потрібна лише авторові.

Навчальний проєкт із дисципліни «Командна розробка програмного забезпечення».

## Команда

| Учасник | Роль |
|---|---|
| Зеркалов Олексій ([Alex-Zerkalov](https://github.com/Alex-Zerkalov)) | Team Lead, Frontend, дизайн, розгортання |
| Тома Денис ([exisade](https://github.com/exisade)) | Backend, база даних, документація API |

## Запуск

Потрібні Node.js 22.18+ і Docker.

```bash
# сервер, http://localhost:4000
cd backend
npm ci
cp .env.example .env   # заповни за коментарями у файлі
npm run dev

# сайт, http://localhost:5173 (в іншому терміналі)
cd frontend
npm ci
npm run dev
```

## Команди

У папках `backend` і `frontend` однакові:

| Команда | Що робить |
|---|---|
| `npm run dev` | запуск із перезавантаженням |
| `npm test` | усі тести, на сервері також покриття |
| `npm run lint` | ESLint і Prettier |

## Структура

```
backend/    REST API: Express, Prisma, PostgreSQL
frontend/   сайт: React, Vite
docs/       технології та рішення
```

## Як ми працюємо

- Кожна задача – issue на дошці GitHub Projects з одним відповідальним.
- Гілка `task/TASK-NN-назва`, один PR закриває один issue.
- PR зливається після схвалення іншого учасника і зеленого CI.
- У `main` напряму потрапив лише початковий код проєкту.

Документи: [технології](docs/TECH.md), [дизайн](docs/DESIGN.md), [рішення](docs/DECISIONS.md).
