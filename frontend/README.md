# Pharmacy Management System - Frontend

A modern React frontend for the Pharmacy Management System built with Laravel backend.

## Features

- **Authentication**: Login/logout with JWT tokens
- **Dashboard**: Overview with statistics and low stock alerts
- **Product Management**: Full CRUD operations for products
- **Category Management**: Manage product categories
- **Customer Management**: Customer database with contact info
- **Supplier Management**: Supplier information and management
- **Order Management**: Create and view orders with items

## Tech Stack

- **React 18** - Modern React with hooks
- **React Router** - Client-side routing
- **Axios** - HTTP client for API calls
- **Tailwind CSS** - Utility-first CSS framework
- **Heroicons** - Beautiful icons
- **Vite** - Fast build tool and dev server

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Running Laravel backend on `http://127.0.0.1:8000`

### Installation

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open your browser and visit `http://localhost:3000`

## Usage

### Login Credentials

Use these test accounts to log in:

- **Admin**: `admin@pharmacy.com` / `password123`
- **Pharmacist**: `pharmacist@pharmacy.com` / `password123`
- **Cashier**: `cashier@pharmacy.com` / `password123`

### Navigation

The application includes a responsive navigation bar with the following sections:

- **Dashboard**: Overview and statistics
- **Products**: Manage inventory
- **Categories**: Product categorization
- **Customers**: Customer database
- **Suppliers**: Supplier management
- **Orders**: Order processing

### Key Features

#### Dashboard
- Real-time statistics (products, categories, customers, suppliers, orders)
- Low stock alerts for products below reorder level
- Recent activity placeholder

#### Product Management
- View all products in a searchable table
- Add new products with comprehensive details
- Edit existing products
- Delete products (with confirmation)
- Low stock indicators
- Category and supplier associations

#### Order Management
- Create new orders with multiple items
- View order details and history
- Customer association
- Automatic total calculation
- Order status tracking

## API Integration

The frontend communicates with the Laravel backend API:

- **Base URL**: `http://127.0.0.1:8000`
- **Authentication**: Bearer tokens stored in localStorage
- **Endpoints**: All CRUD operations for resources

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

### Project Structure

```
src/
├── components/          # React components
│   ├── Login.jsx       # Authentication component
│   ├── Navbar.jsx      # Navigation component
│   ├── Dashboard.jsx   # Main dashboard
│   ├── Products.jsx    # Product management
│   ├── Categories.jsx  # Category management
│   ├── Customers.jsx   # Customer management
│   ├── Suppliers.jsx   # Supplier management
│   └── Orders.jsx      # Order management
├── App.jsx             # Main app component with routing
├── App.css             # Custom styles
├── main.jsx            # App entry point
└── index.css           # Global styles with Tailwind
```

## Styling

The application uses Tailwind CSS for styling with custom components defined in `index.css`:

- Responsive design
- Consistent color scheme
- Modern UI components
- Mobile-friendly interface

## Contributing

1. Follow the existing code style
2. Use meaningful component and variable names
3. Add comments for complex logic
4. Test all new features thoroughly

## License

This project is part of the Pharmacy Management System.