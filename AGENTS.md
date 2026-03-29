# AGENTS.md

Instructions for AI coding assistants and developers working in this project.

## Project Mode

This project is being developed for deployment on Replit.

Current constraints:

- Treat Replit as the primary runtime and deployment environment.
- Use local development only for mockups, prototypes, and fast iteration.
- Do not assume Cloudflare Workers, Pages, or other Cloudflare runtime features are available during development.
- Do not block feature work on DNS, subdomain, or custom-domain setup.

## Deployment Assumptions

- The app should be easy to run inside Replit with a single clear entry command.
- Prefer conventional web app layouts that Replit handles cleanly.
- Keep setup light: avoid unnecessary infrastructure, services, or build complexity.
- Anything required only for production should be isolated behind environment variables or documented deployment steps.

## Local Development Rules

- Local work should focus on mockups and functional prototypes.
- Prefer mocked data, stub APIs, and fake services over live external dependencies.
- Keep local startup simple and deterministic.
- When a backend is not ready, build against local fixtures or mock endpoints instead of waiting.

## Cloudflare And Domain Policy

- Assume the custom subdomain on `stexpedite.press` will be connected after the Replit app exists.
- Do not hard-code Cloudflare-specific infrastructure into the app unless explicitly requested.
- If domain-related configuration is needed, keep it optional and environment-driven.
- Treat DNS and Cloudflare setup as a separate deployment task.

## Secrets And Configuration

- Do not rely on checked-in secret files for deployment.
- Use Replit Secrets for deployed credentials.
- Keep local `.env` usage limited to development only.
- Never copy unrelated secrets into app code, mock data, or committed config.

## Build Priorities

When making implementation decisions, optimize for:

1. Fast iteration locally.
2. Clean Replit deployment.
3. Minimal setup burden.
4. Easy replacement of mocks with real services later.
5. Clear separation between app code and hosting/domain concerns.

## Agent Guidance

- Default to building the product itself, not infrastructure around it.
- If a feature depends on an external service, create an interface that can be backed by mocks locally.
- Keep instructions and scripts concise so another agent can continue the work quickly.
- If deployment-specific files are added later, prefer Replit-first configuration over Cloudflare-first configuration.

## Out Of Scope For Now

- Cloudflare DNS automation
- Cloudflare Worker-specific logic
- Production-grade infrastructure unless explicitly requested
- Binding the app to a final `*.stexpedite.press` subdomain before the Replit deployment exists
