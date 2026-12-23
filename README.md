# FINOVA — Smart Financial Management Platform

**Take Control. Spend Wisely. Grow Financially.**

FINOVA is a personal finance and shared-expense management platform designed to help users manage their money, track spending, set financial goals, and organize shared expenses.

## Project Structure

```text
FINOVA/
├── backend/    # Laravel REST API
├── web/        # React + TypeScript web application
├── mobile/     # React Native + Expo application (planned)
├── docs/       # Product and technical documentation
├── README.md
└── .gitignore
```

## Technology Stack

| Area | Technology |
|---|---|
| Backend | Laravel 13, PHP 8.3 |
| Database | MySQL 8 |
| Authentication | Laravel Sanctum |
| Web | React, TypeScript, Tailwind CSS |
| Mobile | React Native, Expo |
| API | REST API |

## Current Development Status

- [x] Laravel backend initialized
- [x] MySQL connection configured
- [x] Laravel Sanctum installed
- [x] Authentication API implemented
- [x] Account management API implemented
- [x] React + TypeScript web application initialized
- [ ] FINOVA web dashboard
- [ ] Mobile application
- [ ] Transaction management
- [ ] Budget and savings features
- [ ] Shared-expense features
- [ ] Automated tests and expanded API documentation

## Documentation

Project documentation is available in the `docs/` directory:

- `PRD.md` — product requirements
- `DESIGN-SYSTEM.md` — visual design guidelines
- `DATABASE-ERD.md` — database structure
- `API-DOCUMENTATION.md` — API reference
- `SECURITY.md` — security principles
- `ROADMAP.md` — development roadmap

## Local Development

See `backend/README.md` for backend setup instructions.

For the web application:

```bash
cd web
npm install
npm run dev
```

## Security

- Never commit environment files, credentials, API keys, or real financial records.
- Validate and authorize every API request on the server.
- Users may access only their own private finance records.
- Shared-group records must be limited to group members.
- FINOVA is a financial recordkeeping application, not a bank or payment provider.

## Development Approach

FINOVA is developed incrementally. Each stage is tested before moving to the next stage.
