<!-- Copilot instructions for working with this Angular app -->
# Copilot instructions

Purpose: Give AI coding agents concise, repository-specific guidance so edits are consistent and productive.

- Project type: Angular (v17) standalone component app. Key files:
  - src/app/app.routes.ts — route definitions using `loadComponent` lazy imports.
  - src/app/app.config.ts — router provided via `provideRouter(routes, withComponentInputBinding())`.
  - angular.json — build/serve configs and global assets (Bootstrap + icons).
  - package.json — available npm scripts: `npm start` (ng serve), `npm run build`, `npm test`.

- Architecture / Big picture
  - The app uses Angular standalone components (see `standalone: true` in components like `AppComponent`).
  - Routes are lazy-loaded using dynamic `loadComponent()` calls in `src/app/app.routes.ts` — prefer creating components as standalone and use the same lazy import pattern.
  - State lives in Angular Signals inside services under `src/app/core/services/` (e.g., `ProductService`, `CartService`, `AuthService`). These use `signal`, `computed`, and `effect` and persist to `localStorage`.
  - Data models live in `src/app/core/models/` (e.g., `product.model.ts`, `cart.model.ts`, `user.model.ts`). Use these types when editing services/components.

- Patterns & conventions to follow
  - Keep components standalone and import only the required symbols. Do not convert to NgModule unless necessary.
  - Follow existing lazy-load syntax exactly: e.g. `loadComponent: () => import('./features/shop/shop.component').then(c => c.ShopComponent)`.
  - Services are `providedIn: 'root'` and expose signals; prefer reading/writing signals (e.g., `this.products()` vs `this.products`) consistent with existing code.
  - Persisted keys in `localStorage`: `tuktak_products`, `tuktak_cart`, `tuktak_user`. Avoid changing keys without migration code.
  - Admin auth is simulated in `AuthService.login` — test credentials: `admin@tuktak.com` / `admin123`.

- Routing & guards
  - Admin area is protected by `authGuard` (`src/app/core/guards/auth.guard.ts`) which uses `AuthService.isLoggedIn()` signal. When modifying routes, keep the `canActivate` usage and `createUrlTree` redirect behavior.

- Build / dev / test
  - Start dev server: `npm start` (runs `ng serve` using the `development` configuration in `angular.json`).
  - Build for production: `npm run build` (uses `angular.json` production configuration by default).
  - Tests: `npm test` (standard Angular testing command — repo currently uses default CLI test setup).

- Integration points & third-party deps
  - UI uses Bootstrap and `bootstrap-icons` imported via `angular.json` styles and scripts.
  - No backend API is present — all data is local (signals + `localStorage`). For adding APIs, clearly indicate where to inject HttpClient and how to transition from local storage to network calls.

- Code examples (follow these patterns)
  - Lazy route entry (copy this pattern):
    ` { path: 'shop', loadComponent: () => import('./features/shop/shop.component').then(c => c.ShopComponent) }`
  - Signal persistence (follow exact keys): `localStorage.setItem('tuktak_cart', JSON.stringify(this.cartItems()));`

- What to avoid
  - Do not change route-loading style to `component:` or to a non-async import without explicit reason.
  - Do not rename `localStorage` keys or signals without implementing migration helpers and updating all services that use them.

- When making changes, create minimal, focused PRs that:
  1. Preserve standalone + lazy-load patterns.
 2. Update or add model types under `src/app/core/models` when changing data shape.
 3. Ensure `localStorage` keys are handled or migrated.

If anything in these notes is unclear or you'd like more examples, ask and I'll expand the file with specific code snippets or a suggested PR checklist.
