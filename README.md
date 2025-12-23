# Courier and Parcel Management System - Backend

A comprehensive NestJS-based backend system for managing courier and parcel deliveries with role-based access control, real-time tracking, and advanced features.

**Developed by:** Mir Javed Jahanger

## 🚀 Features

### Core Features
- **Authentication & Authorization**: JWT-based authentication with role-based access control (Admin, Agent, Customer)
- **Parcel Management**: Complete CRUD operations for parcel bookings
- **Real-time Updates**: Socket.IO integration for live status updates
- **Agent Assignment**: Admin can assign delivery agents to parcels
- **Status Tracking**: Real-time parcel tracking with geolocation
- **Dashboard Analytics**: Comprehensive metrics and reporting
- **QR Code Generation**: Automatic QR code generation for each parcel
- **Export Reports**: CSV export functionality for analytics

### User Roles
1. **Customer**
   - Register/Login
   - Book parcel pickups
   - View booking history
   - Track parcels in real-time

2. **Delivery Agent**
   - View assigned parcels
   - Update parcel status
   - Access delivery routes
   - Manage deliveries (Picked Up, In Transit, Delivered, Failed)

3. **Admin**
   - Dashboard with comprehensive metrics
   - User management
   - Assign agents to parcels
   - View all bookings and users
   - Export reports (CSV/PDF)

## 🛠️ Technology Stack

- **Framework**: NestJS 10.x
- **Database**: PostgreSQL
- **ORM**: TypeORM
- **Authentication**: JWT (Passport)
- **Real-time**: Socket.IO
- **QR Codes**: qrcode library
- **Validation**: class-validator & class-transformer

## 📋 Prerequisites

- Node.js (v18 or higher)
- PostgreSQL (v13 or higher)
- npm or yarn

## 🔧 Installation

1. **Clone the repository**
```bash
cd mern-project-backend
```

2. **Install dependencies**
```bash
npm install
```

3. **Set up environment variables**
```bash
cp .env.example .env
```

Edit `.env` file with your configuration:
```env
# Database Configuration
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USERNAME=postgres
DATABASE_PASSWORD=your_password
DATABASE_NAME=courier_management

# JWT Configuration
JWT_SECRET=your_jwt_secret_key_here_change_in_production
JWT_EXPIRATION=7d

# Application Configuration
PORT=3001
NODE_ENV=development

# Google Maps API (Optional)
GOOGLE_MAPS_API_KEY=your_google_maps_api_key

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:3000
```

4. **Create PostgreSQL database**
```bash
createdb courier_management
```

Or using PostgreSQL CLI:
```sql
CREATE DATABASE courier_management;
```

5. **Run database migrations** (Auto-sync is enabled in development)
```bash
npm run start:dev
```

## 🚀 Running the Application

### Development Mode
```bash
npm run start:dev
```

### Production Mode
```bash
npm run build
npm run start:prod
```

### Debug Mode
```bash
npm run start:debug
```

The server will start on `http://localhost:3001`

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### User Management
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update user profile

### Parcels (Customer)
- `POST /api/parcels` - Book a new parcel
- `GET /api/parcels/my-parcels` - Get customer's parcels
- `GET /api/parcels/track/:trackingNumber` - Track parcel by tracking number
- `GET /api/parcels/:id` - Get parcel details
- `PUT /api/parcels/:id/status` - Update parcel status (Agent/Admin)

### Agent
- `GET /api/agent/parcels` - Get assigned parcels
- `GET /api/agent/parcels/:id` - Get parcel details

### Admin
- `GET /api/admin/dashboard` - Get dashboard metrics
- `GET /api/admin/users` - Get all users
- `GET /api/admin/parcels` - Get all parcels
- `POST /api/admin/parcels/:id/assign` - Assign agent to parcel
- `GET /api/admin/reports/export` - Export reports (CSV)

## 🔐 Authentication

All protected endpoints require JWT token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

## 📊 Database Schema

### Users Table
- id (UUID)
- email
- password (hashed)
- fullName
- phone
- role (admin/agent/customer)
- address
- latitude/longitude
- isActive
- createdAt/updatedAt

### Parcels Table
- id (UUID)
- trackingNumber (unique)
- customerId
- agentId (nullable)
- pickupAddress, pickupLatitude, pickupLongitude, pickupPhone, pickupContactName
- deliveryAddress, deliveryLatitude, deliveryLongitude, deliveryPhone, deliveryContactName
- size (small/medium/large/extra_large)
- type (document/package/fragile/electronics/food/other)
- weight
- description
- paymentMethod (cod/prepaid)
- amount, codAmount
- isPaid
- status (pending/assigned/picked_up/in_transit/out_for_delivery/delivered/failed/cancelled)
- qrCode, barcode
- failureReason
- deliveryProofImage
- estimatedDelivery, actualDelivery
- createdAt/updatedAt

### Parcel Tracking Table
- id (UUID)
- parcelId
- status
- notes
- latitude/longitude
- updatedBy
- createdAt

## 🔌 Socket.IO Events

### Server Events
- `parcel-status-update` - Emitted when parcel status changes
- `parcel-assigned` - Emitted when agent is assigned to parcel
- `location-update` - Emitted for real-time location updates

## 🧪 Testing

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

## 📦 Project Structure

```
src/
├── common/
│   └── enums.ts                 # Shared enums
├── modules/
│   ├── auth/                    # Authentication module
│   │   ├── decorators/          # Custom decorators
│   │   ├── guards/              # Auth guards
│   │   ├── strategies/          # Passport strategies
│   │   └── dto/                 # Data transfer objects
│   ├── users/                   # Users module
│   ├── parcels/                 # Parcels module
│   ├── agent/                   # Agent module
│   ├── admin/                   # Admin module
│   └── socket/                  # Socket.IO module
├── app.module.ts                # Root module
└── main.ts                      # Application entry point
```

## 🔒 Security Features

- Password hashing with bcrypt
- JWT token-based authentication
- Role-based access control (RBAC)
- Input validation with class-validator
- CORS configuration
- SQL injection prevention with TypeORM

## 🌐 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| DATABASE_HOST | PostgreSQL host | localhost |
| DATABASE_PORT | PostgreSQL port | 5432 |
| DATABASE_USERNAME | Database username | postgres |
| DATABASE_PASSWORD | Database password | - |
| DATABASE_NAME | Database name | courier_management |
| JWT_SECRET | JWT secret key | - |
| JWT_EXPIRATION | Token expiration time | 7d |
| PORT | Application port | 3001 |
| NODE_ENV | Environment | development |
| FRONTEND_URL | Frontend URL for CORS | http://localhost:3000 |

## 📝 Notes

- The application uses TypeORM's synchronize feature in development. Set it to `false` in production.
- Make sure PostgreSQL is running before starting the application.
- Default admin user can be created by registering with role 'admin' (first user).

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

## 📧 Contact

**Mir Javed Jahanger**
- Email: [Your Email]
- GitHub: [Your GitHub Profile]

## 📄 License

This project is licensed under the MIT License.
