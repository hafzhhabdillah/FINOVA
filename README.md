# FINOVA — Smart Financial Management Platform

**Take Control. Spend Wisely. Grow Financially.**

FINOVA is a personal-finance and shared-expense management application. It is being developed as a portfolio project with the long-term goal of becoming a usable product.

> **Current status:** Early development. The Laravel API foundation, MySQL connection, and Laravel Sanctum scaffolding have been prepared. Core finance features are planned and are not yet represented as completed functionality.

## Product direction

FINOVA is intended to help people:
- Record income, expenses, and transfers.
- Organize transactions with accounts and categories.
- Set monthly budgets and savings goals.
- Track recurring bills and review spending reports.
- Share group expenses, split costs, and record settlements.
- Review financial activity through clear summaries.

FINOVA is a recordkeeping tool, not a bank or payment provider. Balances entered into the application are user-recorded and are not verified bank balances.

## Technology

| Area | Planned technology |
|---|---|
| Backend API | Laravel 13, PHP 8.3 |
| Database | MySQL 8 |
| API authentication | Laravel Sanctum |
| Web client | React, TypeScript, Tailwind CSS |
| Mobile client | React Native with Expo |
| API style | REST, versioned under `/api/v1` |

The web and mobile clients are planned components; the current repository contains the Laravel backend.

## Current implementation

- [x] Laravel 13 project initialized.
- [x] MySQL database connection configured for local development.
- [x] Laravel Sanctum installed.
- [x] API routes scaffolded.
- [x] Sanctum token support added to the User model.
- [ ] Authentication endpoints and request validation.
- [ ] Accounts, categories, and transactions.
- [ ] Budgets, savings goals, and bills.
- [ ] Shared-expense groups, splits, and settlements.
- [ ] Automated tests and API documentation.
- [ ] Web and mobile clients.

## Local setup

Requirements:
- PHP 8.3+
- Composer
- MySQL 8+
- Node.js and npm (for frontend tooling when introduced)

1. Clone the repository and enter the project directory.
2. Install PHP dependencies:

   ```bash
   composer install
   ```

3. Create the local environment file:

   ```bash
   cp .env.example .env
   ```

   On Windows PowerShell, use:

   ```powershell
   Copy-Item .env.example .env
   ```

4. Generate the application key:

   ```bash
   php artisan key:generate
   ```

5. Create a MySQL database named `finova`, then configure the `DB_*` values in `.env`.
6. Run migrations after checking the configured database:

   ```bash
   php artisan migrate
   ```

7. Start the local development server:

   ```bash
   php artisan serve
   ```

The application will be available at `http://127.0.0.1:8000`.

## Security principles

- Never commit `.env`, credentials, API keys, or real financial records.
- Validate and authorize every API request on the server.
- Users may access only their own private finance records.
- Shared-group records must be limited to group members.
- Store monetary values using fixed-precision decimal database types, not floating-point values.
- Treat transfers separately from income and expenses.
- Require explicit confirmation before saving data extracted from receipts.
- Do not store bank PINs or banking passwords.

## Project structure

This repository currently represents the Laravel backend:

```text
FINOVA/
├── app/
│   └── Models/
├── bootstrap/
├── config/
├── database/
│   └── migrations/
├── routes/
│   └── api.php
├── tests/
├── .env.example
├── composer.json
└── README.md
```

## Development approach

FINOVA is being built incrementally. Each stage should be verified before moving to the next one. Planned advanced capabilities such as receipt OCR, AI-generated summaries, real-time updates, and offline drafts will be considered after the core finance workflows and security rules are stable.

## License

No public license has been selected yet. All rights remain with the project owner unless a license is added to this repository.
