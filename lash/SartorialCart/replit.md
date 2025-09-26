# LUXE - Premium Streetwear E-commerce Platform

## Overview

LUXE is a full-stack e-commerce platform specializing in premium minimalist streetwear. The application features a React frontend with a Node.js/Express backend, designed for selling hoodies and sweatpants with a focus on clean, modern design and user experience. The platform includes comprehensive e-commerce functionality including product management, cart operations, order processing, payment integration via Stripe, user authentication, admin dashboard, customer reviews, coupon system, and live chat support.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: TailwindCSS with custom design system and CSS variables for theming
- **State Management**: React Query (TanStack Query) for server state, React Context for cart and authentication
- **Routing**: Wouter for client-side routing
- **Payment Integration**: Stripe React components for secure payment processing

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Database ORM**: Drizzle ORM with PostgreSQL as the database
- **Authentication**: JWT-based authentication with bcrypt for password hashing
- **Real-time Communication**: WebSocket server for live chat functionality
- **API Design**: RESTful API with JSON responses and proper error handling middleware

### Database Design
The schema includes six main entities:
- **Users**: Customer and admin accounts with role-based access
- **Products**: Inventory management with categories, pricing, images, and stock tracking
- **Orders**: Complete order lifecycle with items, shipping info, and payment status
- **Reviews**: Customer feedback system linked to products
- **Coupons**: Discount system with percentage/fixed amounts and usage tracking
- **Chat Messages**: Live support conversation storage

### Authentication & Authorization
- JWT tokens for stateless authentication stored in localStorage
- Role-based access control (admin vs customer)
- Protected routes and API endpoints
- Secure password hashing with bcrypt

### Payment Processing
- Stripe integration for secure payment handling
- Payment intent creation and confirmation flow
- Order status tracking tied to payment events
- Support for multiple payment methods through Stripe

### Real-time Features
- WebSocket-based live chat system
- Session-based chat rooms
- Admin and customer message differentiation
- Persistent chat history storage

## External Dependencies

### Core Technologies
- **Database**: PostgreSQL via Neon serverless platform
- **Payment Gateway**: Stripe for payment processing and webhook handling
- **UI Framework**: Radix UI primitives for accessible components
- **Build Tools**: Vite for development and production builds
- **Package Management**: npm with lockfile for consistent dependencies

### Key Libraries
- **Frontend**: React, TypeScript, TailwindCSS, React Query, React Hook Form, Wouter
- **Backend**: Express.js, Drizzle ORM, WebSocket (ws), bcrypt, jsonwebtoken
- **Development**: tsx for TypeScript execution, ESBuild for production bundling
- **Replit Integration**: Specialized Vite plugins for Replit development environment

### Third-party Services
- **Stripe**: Payment processing, subscription management, and financial transactions
- **Neon**: Serverless PostgreSQL database hosting
- **WebSocket**: Real-time bidirectional communication for chat features

### Development Tools
- TypeScript for type safety across the full stack
- Drizzle Kit for database migrations and schema management
- PostCSS with Autoprefixer for CSS processing
- Component library configuration through components.json