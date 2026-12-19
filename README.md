# Jessi Collections — Full-Stack E-Commerce Platform

**A full-stack e-commerce platform built to help customers discover products and enable sellers to manage their online shops.**

[![Live Website](https://img.shields.io/badge/Live%20Website-jessi.co.tz-black?style=for-the-badge)](https://jessi.co.tz/)
[![GitHub](https://img.shields.io/badge/GitHub-Repository-181717?style=for-the-badge&logo=github)](https://github.com/ibrahgraphix/Jessi-Collections)

---

## 1. Project Overview

Jessi Collections is a full-stack e-commerce platform designed to provide an online shopping experience while supporting independent sellers through dedicated shop management tools.

The platform brings together product discovery, seller registration, product management, and administrative controls within one application.

The system is structured around a separate frontend and backend, with REST API communication and a PostgreSQL-based data layer.

**Live Application:** https://jessi.co.tz/

**Repository:** https://github.com/ibrahgraphix/Jessi-Collections

## 2. Core Features

### Customer Experience
- Browse available products through a centralized storefront.
- Search products by title.
- Filter products by category and price range.
- Sort products by latest listings and price.
- View individual product details.
- Visit individual seller shops.
- View product images and seller information.

### Seller Management
- Seller account registration and login.
- JWT-based authenticated access.
- Seller profile and shop registration.
- Dedicated seller dashboard.
- Create, update, and delete product listings.
- Upload product images.
- Track product and shop profile views.
- Manage shop information.

### Administration
- Dedicated administrative dashboard.
- View and manage registered sellers.
- View and manage product listings.
- Unpublish or delete products.
- Block and unblock seller accounts.
- Update user roles and reset passwords.
- Receive administrative updates through a Server-Sent Events (SSE) endpoint.

## 3. Technology Stack

### Frontend
| Technology | Purpose |
|---|---|
| React 18 | Component-based user interface |
| TypeScript | Static typing |
| Vite | Development server and build tooling |
| React Router | Client-side routing |
| Tailwind CSS | Styling |
| Radix UI | Accessible interface primitives |
| Lucide React | Icons |
| Recharts | Data visualization components |

### Backend
| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | REST API framework |
| TypeScript | Backend type safety |
| JWT | Authentication |
| bcrypt | Password hashing |
| Multer | Multipart image upload handling |
| Supabase JavaScript Client | Database service integration |
| PostgreSQL (`pg`) | Relational database connectivity |
| Cloudinary | Image management and storage integration |
| dotenv | Environment configuration |

### Infrastructure
- Vercel — frontend and backend deployment configuration.
- Supabase — database service integration.
- Cloudinary — image management integration.

## 4. System Architecture

The application follows a client-server architecture with a separate frontend and backend.

```mermaid
flowchart TD
    A[Customer / Seller / Admin] --> B[React Frontend]
    B --> C[REST API]
    C --> D[Express.js Backend]

    D --> E[Authentication Middleware]
    D --> F[Controllers]
    F --> G[Services]
    G --> H[Repositories]
    H --> I[(PostgreSQL / Supabase)]

    G --> J[Cloudinary]
```

### Architecture Responsibilities

**Frontend**
- Renders the customer storefront and product pages.
- Provides seller and admin dashboards.
- Manages client-side routing and application state.
- Communicates with backend endpoints through a centralized API service.

**Backend**
- Exposes REST API endpoints.
- Handles authentication and authorization.
- Processes product and seller operations.
- Coordinates database and image-management operations.
- Applies request validation and centralized error handling.

**Data Layer**
- Uses PostgreSQL-backed storage for application data.
- Organizes database access through repository modules.
- Integrates with Supabase services.

## 5. Authentication & Authorization

The backend implements token-based authentication using JSON Web Tokens.

The authentication flow includes:

1. Users register or log in through the frontend.
2. The backend validates submitted credentials.
3. Passwords are handled using bcrypt.
4. A JWT is issued after successful authentication.
5. Protected requests include the token in the Authorization header.
6. Backend middleware verifies the token before granting access.

The application also separates administrative access through dedicated authorization middleware.

```mermaid
flowchart TD
    A[User Login] --> B[Validate Credentials]
    B --> C[Verify Password]
    C --> D[Generate JWT]
    D --> E[Authenticated Request]
    E --> F[JWT Middleware]
    F --> G{Authorized?}
    G -->|Yes| H[Protected Resource]
    G -->|No| I[401 / 403 Response]
```

## 6. Database Architecture

The backend uses PostgreSQL and integrates with Supabase.

The repository includes dedicated models and repository modules for key application entities, including:

- Sellers
- Products
- User and seller authentication data

The data access layer separates database operations from business logic, making the backend easier to maintain and extend.

## 7. REST API Architecture

The backend exposes endpoints for authentication, products, sellers, and administration.

| Module | Endpoint | Method | Purpose |
|---|---|---|---|
| Authentication | `/api/auth/signup` | POST | Register an account |
| Authentication | `/api/auth/login` | POST | Authenticate a user |
| Sellers | `/api/seller/register` | POST | Complete seller registration |
| Products | `/api/products` | GET | Retrieve products |
| Products | `/api/products/:id` | GET | Retrieve a product |
| Products | `/api/products/:id/view` | POST | Increment product views |
| Products | `/api/seller/products` | POST | Create a product |
| Products | `/api/seller/products/:id` | PUT | Update a product |
| Products | `/api/seller/products/:id` | DELETE | Delete a product |
| Sellers | `/api/seller/:id` | GET | Retrieve seller profile |
| Sellers | `/api/seller/:id/view` | POST | Increment seller views |
| Administration | `/api/admin/products` | GET | Retrieve products for administration |
| Administration | `/api/admin/sellers` | GET | Retrieve sellers |
| Administration | `/api/admin/stream` | GET | Administrative event stream |

Protected endpoints require authentication, and administrative endpoints additionally enforce administrative authorization.

## 8. Project Structure

The repository separates the frontend and backend into independent application directories.

```text
Jessi-Collections/
│
├── Client/
│   ├── api/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── layout/
│   │   │   ├── products/
│   │   │   ├── seller/
│   │   │   └── ui/
│   │   ├── context/
│   │   ├── data/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── styles/
│   │   ├── types/
│   │   └── utils/
│   ├── package.json
│   ├── vite.config.ts
│   └── vercel.json
│
└── Server/
    ├── src/
    │   ├── config/
    │   ├── controllers/
    │   ├── lib/
    │   ├── middlewares/
    │   ├── models/
    │   ├── repositories/
    │   ├── routes/
    │   ├── scripts/
    │   ├── services/
    │   ├── types/
    │   ├── utils/
    │   └── app.ts
    ├── package.json
    ├── tsconfig.json
    └── vercel.json
```

## 9. Deployment Architecture

The project contains separate Vercel deployment configurations for the frontend and backend.

- **Frontend:** React application built using Vite and deployed through Vercel.
- **Backend:** Express application configured for Vercel Node.js deployment.
- **Database:** Supabase/PostgreSQL integration.
- **Media:** Cloudinary integration for product image management.

The frontend communicates with the backend through a configurable API base URL.

## 10. Local Development Setup

### Prerequisites
- Node.js and npm
- Git
- Supabase project and database configuration
- Cloudinary account

### Clone the Repository

```bash
git clone https://github.com/ibrahgraphix/Jessi-Collections.git
cd Jessi-Collections
```

### Frontend Setup

```bash
cd Client
npm install
```

Create a `.env` file:

```env
VITE_API_BASE=http://localhost:4000
```

Start the frontend:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

### Backend Setup

Open another terminal:

```bash
cd Server
npm install
```

Create a `.env` file with the required configuration:

```env
PORT=4000

DATABASE_URL=your_database_connection_string

SUPABASE_URL=your_supabase_url
SUPABASE_KEY=your_supabase_key
SUPABASE_BUCKET=product-images

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

JWT_SECRET=your_secure_jwt_secret
JWT_EXPIRES_IN=7d

BCRYPT_SALT_ROUNDS=10
CORS_ORIGINS=http://localhost:3000
```

Use the appropriate database and Supabase credentials for your environment. Keep service-role keys and other secrets on the server only. Never commit real credentials to GitHub.

Start the backend:

```bash
npm run dev
```

Build the backend:

```bash
npm run build
```

Run the compiled backend:

```bash
npm start
```

## 11. Engineering Considerations

The project demonstrates several practical full-stack engineering concepts:

- Separation of frontend and backend responsibilities.
- Modular REST API development using Express.
- TypeScript across frontend and backend code.
- Middleware-based authentication and authorization.
- Separation of controllers, services, and repositories.
- Relational database integration.
- External media storage integration.
- Role-based administrative operations.
- Configurable deployment environments.
- Client-side routing and protected application routes.

## 12. Future Improvements

Potential areas for continued development include:

- Automated unit and integration testing.
- API documentation using OpenAPI/Swagger.
- Expanded product analytics and reporting.
- More comprehensive order and inventory workflows.
- Additional security and performance monitoring.
- Automated CI/CD validation.

## 13. Author

**Ibrahim Suphian Shelukindo**

Full-Stack Developer

- GitHub: [@ibrahgraphix](https://github.com/ibrahgraphix)
- LinkedIn: [Ibrahim Shelukindo](https://www.linkedin.com/in/ibrahim-shelukindo-a8a496225/)
