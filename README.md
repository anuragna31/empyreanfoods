# Empyrean Foods 🛒 🥩 🥯

Empyrean Foods is a high-end e-commerce platform dedicated to providing premium food products. Built with modern web technologies, it offers a seamless and responsive shopping experience, from product discovery to secure checkout.

## ✨ Features

-   **🛍️ Comprehensive Shop:** Browse a wide range of premium food products with ease.
-   **🔍 Detailed Product Pages:** High-quality images and detailed descriptions for every item.
-   **🛒 Advanced Cart System:** Manage your selections effortlessly.
-   **💳 Secure Checkout:** Integrated with PayPal for safe and reliable transactions.
-   **👤 User Accounts:** Personalize your experience with secure login, registration, and account management.
-   **🚚 Delivery Tracking:** Dedicated pages for delivery information and policies.
-   **🤝 Wholesale & Contact:** Specialized forms for wholesale inquiries and customer support.
-   **📱 Fully Responsive:** Optimized for all devices, from desktop to mobile.

## 🛠️ Technology Stack

-   **Frontend:** [React](https://reactjs.org/) with [TypeScript](https://www.typescriptlang.org/)
-   **Build Tool:** [Vite](https://vitejs.dev/)
-   **Styling:** [Tailwind CSS](https://tailwindcss.com/)
-   **UI Components:** [Shadcn UI](https://ui.shadcn.com/) based on [Radix UI](https://www.radix-ui.com/)
-   **Icons:** [Lucide React](https://lucide.dev/)
-   **State Management & Data Fetching:** [TanStack Query](https://tanstack.com/query/latest)
-   **Routing:** [React Router](https://reactrouter.com/)
-   **Forms:** [React Hook Form](https://react-hook-form.com/) with [Zod](https://zod.dev/) validation
-   **Payments:** [PayPal React SDK](https://github.com/paypal/react-paypal-js)
-   **Testing:** [Vitest](https://vitest.dev/) and [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/)

## 🚀 Getting Started

### Prerequisites

-   [Node.js](https://nodejs.org/) (latest LTS recommended)
-   [Bun](https://bun.sh/) or `npm`

### Installation

1.  Clone the repository:
    ```bash
    git clone https://github.com/your-username/empyreanfoods.git
    cd empyreanfoods
    ```

2.  Install dependencies:
    ```bash
    bun install
    # or
    npm install
    ```

### Development

Run the development server:
```bash
bun dev
# or
npm run dev
```

The app will be available at `http://localhost:8080`.

### Building for Production

Build the application for production:
```bash
bun run build
# or
npm run build
```

The production assets will be generated in the `dist` folder.

## 📁 Project Structure

-   `src/api`: API integration and data fetching logic.
-   `src/components`: Reusable UI components (including Shadcn UI components).
-   `src/pages`: Main application pages and layouts.
-   `src/hooks`: Custom React hooks for shared logic.
-   `src/lib`: Utility functions and shared libraries.
-   `src/contexts`: React Context providers for global state.
-   `src/integrations`: External service integrations like Supabase or PayPal.

## 📄 License

This project is private and intended for internal use only.
