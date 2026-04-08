# TukTak Deal Jewelry - Angular E-commerce Application

TukTak Deal is a high-end luxury jewelry e-commerce platform built with Angular 17+. It provides a seamless shopping experience for Pearls, Fancy Stones, and Bridal Jewelry, featuring a modern responsive UI and a dedicated admin management portal.

## Features

- **Storefront**: High-converting home page with featured products and categories.
- **Shop**: Filter by category and sort by price.
- **Product Details**: Detailed views with stock management and quantity selection.
- **Cart Management**: Real-time cart updates using Angular Signals and LocalStorage persistence.
- **Checkout Process**: Simplified shipping and payment flow (simulated).
- **Admin Panel**:
    - **Dashboard**: High-level metrics (Total Value, Inventory stats).
    - **Inventory Management**: Full CRUD (Create, Read, Update, Delete) product functionality.
    - **Auth Protection**: Secure login for staff members only.

## Prerequisites

- **Node.js**: v18.13.0 or higher
- **npm**: v9.0 or higher
- **Angular CLI**: v17.0.0 or higher

## Installation

1.  Extract the project files into your desired directory.
2.  Open your terminal in the root folder.
3.  Install dependencies:
    `npm install`

## How to Run

1.  Start the development server:
    `npm start`
2.  Open your browser and navigate to `http://localhost:4200`.

## Admin Access

To access the admin panel:
1.  Click the "Admin Login" link in the navigation/footer.
2.  **Email**: `admin@tuktak.com`
3.  **Password**: `admin123`

## Project Structure Explanation

- `src/app/core/`: Contains models, services, and route guards. This is the "brain" of the app.
- `src/app/features/`: UI-centric standalone components organized by feature (Home, Shop, Admin).
- `src/app/shared/`: Components used globally (Navbar, Footer).
- `src/app/app.routes.ts`: Defines the application routing and lazy-loaded components.
- `src/app/app.config.ts`: Global application configuration including animations and routing providers.

## Troubleshooting

- **Styling issues**: Ensure that Bootstrap and Bootstrap Icons were successfully installed via `npm install`.
- **Admin Guard**: If you are redirected to login when trying to access `/admin`, ensure you have logged in with the credentials provided above.
