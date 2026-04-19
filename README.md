# Boilerplate Web Node.js TypeScript — PostgreSQL + Prisma

A robust and scalable Node.js backend boilerplate built with TypeScript, Express, and PostgreSQL. This project provides a solid foundation for building web applications with authentication, file uploads, real-time features, and more.

## 🚀 Features

- **TypeScript** - Full TypeScript support for type safety
- **Express.js** - Fast and minimalist web framework
- **PostgreSQL with Prisma** - Type-safe database access with Prisma ORM
- **JWT Authentication** - Secure token-based authentication with access & refresh tokens
- **Role-Based Access Control** - Admin, User, and Contractor roles
- **OTP Email Verification** - Email verification and password reset via OTP
- **Socket.IO** - Real-time bidirectional communication
- **File Upload** - Cloudinary integration for file storage
- **Email Service** - Nodemailer for email notifications
- **Validation** - Zod for request validation
- **Error Handling** - Comprehensive error handling including Prisma-specific errors
- **Environment Configuration** - Secure environment variable management
- **CORS** - Cross-origin resource sharing enabled
- **Cookie Parser** - HTTP cookie management
- **BCrypt** - Password hashing and security
- **ESLint & Prettier** - Code linting and formatting

## 📦 Prerequisites

- Node.js (v18 or higher)
- PostgreSQL (local or cloud instance)
- npm or yarn

## 🛠️ Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd boilerplate-web-nodejs-typescript
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**

   Copy `.env.example` to `.env` and configure all required environment variables:

   ```env
   # Server
   NODE_ENV=development
   PORT=5000

   # PostgreSQL (Prisma)
   DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/mydb?schema=public"

   # JWT
   JWT_SECRET=your_jwt_secret
   JWT_EXPIRE=1h
   ACCESS_TOKEN_SECRET=your_access_token_secret
   ACCESS_TOKEN_EXPIRES=15m
   REFRESH_TOKEN_SECRET=your_refresh_token_secret
   REFRESH_TOKEN_EXPIRES=7d

   # Bcrypt
   BCRYPT_SALT_ROUNDS=10

   # Cloudinary (for file uploads)
   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_cloudinary_api_key
   CLOUDINARY_API_SECRET=your_cloudinary_api_secret

   # Email (Nodemailer)
   EMAIL_EXPIRES=900000
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_ADDRESS=your_email@gmail.com
   EMAIL_PASS=your_app_password
   EMAIL_FROM=your_email@gmail.com
   EMAIL_TO=""
   ADMIN_EMAIL=admin@example.com

   # Frontend
   FRONTEND_URL=http://localhost:3000
   ```

4. **Database Setup**

   Generate the Prisma client and run migrations:

   ```bash
   npx prisma generate
   npx prisma migrate dev --name init
   ```

## 🚀 Running the Application

### Development Mode
```bash
npm run dev
```

### Production Build
```bash
npm run build
npm start
```

### Prisma Commands
```bash
npm run db:generate   # Generate Prisma client
npm run db:migrate    # Run migrations (development)
npm run db:push       # Push schema changes without migration
npm run db:studio     # Open Prisma Studio (GUI)
```

### Other Scripts
```bash
npm run lint          # Run ESLint
npm run lint:fix      # Fix linting issues
npm run prettier      # Format code with Prettier
npm run prettier:fix  # Fix formatting issues
```

## 📁 Project Structure

```
├── prisma/
│   └── schema.prisma        # Database schema (Prisma)
├── src/
│   ├── app.ts               # Express app configuration
│   ├── server.ts            # Server entry point
│   └── app/
│       ├── config/
│       │   ├── index.ts     # Environment configuration
│       │   └── prisma.ts    # Prisma client singleton
│       ├── error/           # Error handling utilities
│       ├── helper/          # Reusable helpers (JWT, pagination, mailer, etc.)
│       ├── interface/       # Shared TypeScript interfaces
│       ├── middlewares/     # Auth, validation, global error handler
│       ├── modules/
│       │   ├── auth/        # Register, login, OTP, token refresh
│       │   └── user/        # User CRUD, repository, service
│       ├── routes/          # Centralized route definitions
│       └── utils/           # Utilities (sendResponse, catchAsync, email templates)
```

## 🔌 API Endpoints

### Authentication (`/api/v1/auth`)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/register` | Register new user | ❌ |
| POST | `/verify-email` | Verify email with OTP | ❌ |
| POST | `/login` | Login and receive tokens | ❌ |
| POST | `/refresh-token` | Get new access token | ❌ |
| POST | `/forgot-password` | Request OTP for password reset | ❌ |
| POST | `/reset-password` | Reset password with OTP | ❌ |
| POST | `/logout` | Logout user | ❌ |
| POST | `/change-password` | Change current password | ✅ |

### User (`/api/v1/users`)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/create-user` | Create user | ❌ |
| GET | `/profile` | Get own profile | ✅ |
| PUT | `/profile` | Update own profile | ✅ |
| GET | `/all-user` | Get all users | ✅ Admin |
| GET | `/:id` | Get user by ID | ✅ Admin |
| DELETE | `/:id` | Delete user | ✅ Admin |

## 🛡️ Authentication Flow

1. **Registration** → User registers → OTP sent via email → verify with `/verify-email`
2. **Login** → Returns `accessToken` (short-lived) + `refreshToken` (httpOnly cookie)
3. **Protected Routes** → Send `Authorization: Bearer <accessToken>` header
4. **Token Refresh** → Call `/refresh-token` with the refresh token cookie
5. **Password Reset** → Request OTP via `/forgot-password` → reset via `/reset-password`

## 🗃️ Database Schema

### User Model (`prisma/schema.prisma`)

```prisma
model User {
  id              String    @id @default(uuid())
  firstName       String
  lastName        String?
  email           String    @unique
  password        String
  role            Role      @default(user)
  profileImage    String?
  bio             String?
  location        String?
  phone           String?
  otp             String?
  otpExpiry       DateTime?
  verified        Boolean   @default(true)
  stripeAccountId String?
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt
}

enum Role {
  admin
  user
  contractor
}
```

## 🚨 Error Handling

Comprehensive error handling for:
- **Zod** — Request validation errors
- **Prisma P2002** — Unique constraint violations (duplicate entry)
- **Prisma P2025** — Record not found
- **Prisma validation** — Invalid data type errors
- **AppError** — Custom application errors
- **JWT errors** — Invalid or expired tokens

## 📧 Email Templates

Built-in HTML email templates for:
- OTP verification (registration & password reset)
- Welcome / account created confirmation

## 🔄 Real-time Features

Socket.IO is integrated and ready for:
- Chat messaging
- Real-time notifications
- Live updates

## 📦 Deployment

### Build
```bash
npm run build
npm start
```

### Environment (Production)
Set `NODE_ENV=production` and ensure `DATABASE_URL` points to your production PostgreSQL instance.

### Docker (Optional)
Add a `Dockerfile` and `docker-compose.yml` for containerized deployment with a PostgreSQL service.

## 🤝 Contributing

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the ISC License.

## 🔗 Useful Links

- [Express.js Documentation](https://expressjs.com/)
- [Prisma Documentation](https://www.prisma.io/docs)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [TypeScript Documentation](https://www.typescriptlang.org/)
- [Socket.IO Documentation](https://socket.io/)
- [Cloudinary Documentation](https://cloudinary.com/documentation)
- [Zod Documentation](https://zod.dev/)

---

**Happy Coding!** 🎉
