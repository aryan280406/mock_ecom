Vibe Commerce - Mock E-Commerce Shopping Cart (React / Simulated Full-Stack)

🛍️Project Overview

This project is a mock e-commerce shopping cart application developed as a screening assignment for Vibe Commerce. It is designed to demonstrate proficiency in core full-stack concepts, including front-end state management, responsive UI design, and the implementation of a REST API contract using asynchronous logic.

The entire application—both the React frontend and the required backend API logic—is contained within a single file, with the backend persistence and API latency being fully simulated on the client side using JavaScript and React hooks.

🚀 Technology Stack

Frontend-React (Functional Components & Hooks)
Styling-Tailwind CSS
Iconography-Lucide React
Environment-Vite

✨ Key Features

1. Full E-Commerce Flow

The application implements the complete shopping journey, ensuring seamless transition between states:

Products Grid: Display of mock items with "Add to Cart" functionality.

Cart Management: Dynamic view showing items, quantities, and real-time totals.

Checkout: A basic form (Name, Email) to simulate the payment process.

Order Confirmation: A modal receipt showing the final total, generated ID, and timestamp upon successful submission.

2. Localization and Financials

Currency: All prices and totals are displayed using the Indian Rupee (₹) symbol.

Tax Calculation: A realistic 18% GST is dynamically applied and displayed in the cart summary.

3. Comprehensive Cart Control

The cart view provides full control over items before checkout:

Quantity Adjustment: Buttons (+ and -) allow users to increase or decrease item quantities dynamically.

Removal: A dedicated button allows for the complete removal of an item from the cart.

4. Simulated Full-Stack Architecture

All required backend endpoints were mocked using asynchronous JavaScript functions (async/await) to mimic a production environment:

API Latency: A setTimeout ensures a 500ms delay on all simulated API calls, demonstrating proper handling of loading states (isLoading) and preventing UI blocking.

Persistence: The cart state and product data are managed using mock variables, simulating a MongoDB/SQLite database interaction.
