# MedHel - Medical Reminder and Health Logger

A full-stack PERN application (PostgreSQL, Express, React, Node.js) for managing medication schedules and tracking health vitals.

## 🚀 Features

### Core Features
- **Authentication System**: Secure user registration and login using JWT and bcrypt
- **Medication Management**: CRUD interface for medicines with dosage, frequency, and time slots
- **Health Logger**: Track blood pressure, heart rate, temperature, and symptoms
- **Data Visualization**: Beautiful charts showing health trends over time (with color-coded zones)
- **Notification Engine**: Cron-based reminders for medications and appointments
- **Doctor Directory & Appointments**: Manage healthcare providers and schedule appointments

### Advanced Features
- 🤖 **AI Health Assistant**: Chat with an AI powered by Groq (Llama 3.3 70B) for personalized health insights
- 📈 **Predictive Health Anomalies**: Early warning system that detects concerning health trends
  - Rising blood pressure detection (moving averages)
  - Elevated heart rate monitoring (baseline comparison)
  - Fever pattern recognition (threshold detection)
  - Daily automated health checks (8 AM cron job)
  - Severity-based warnings (🟡 Low, 🟠 Medium, 🔴 High)
  - Color-coded visual indicators on trend charts

## 📋 Prerequisites

- Node.js 18+
- Docker Desktop (recommended) OR PostgreSQL 14+
- npm or yarn

## 🛠️ Setup

### 1. Database Setup (Choose One Option)

#### Option A: Using Docker (Recommended) 🐳

1. Make sure **Docker Desktop** is running

2. Start PostgreSQL with one command:
```bash
docker-compose up -d
```

This automatically:
- Creates a PostgreSQL container
- Creates the `medhel` database
- Runs the schema and seeds sample doctors

3. Verify it's running:
```bash
docker ps
# Should show: medhel-postgres running on port 5432
```

To stop the database later:
```bash
docker-compose down
```

To completely reset (delete all data):
```bash
docker-compose down -v
docker-compose up -d
```

#### Option B: Local PostgreSQL Installation

1. Create a PostgreSQL database:
```sql
CREATE DATABASE medhel;
```

2. Run the schema file:
```bash
psql -U postgres -d medhel -f backend/config/schema.sql
```

### 2. Environment Configuration

1. Copy the example environment file:
```bash
cp .env.example .env
```

2. Update the `.env` file with your database credentials:
```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=medhel
DB_USER=postgres
DB_PASSWORD=your_password

JWT_SECRET=your_super_secret_key

# Groq AI (Get your free key from https://console.groq.com/)
GROQ_API_KEY=your_groq_api_key
```

### 3. Install Dependencies

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 4. Run the Application

**Start Backend (Terminal 1):**
```bash
cd backend
npm run dev
```
The API will run on http://localhost:5000

**Start Frontend (Terminal 2):**
```bash
cd frontend
npm run dev
```
The app will run on http://localhost:5173

## 📁 Project Structure

```
medhel/
├── backend/
│   ├── config/           # Database configuration
│   ├── controllers/      # Route handlers
│   ├── middleware/       # Auth middleware
│   ├── routes/           # API routes
│   ├── services/         # Business logic
│   └── server.js         # Entry point
│
├── frontend/
│   ├── src/
│   │   ├── components/   # Reusable components
│   │   ├── pages/        # Page components
│   │   ├── context/      # React context
│   │   └── services/     # API calls
│   └── index.html
│
└── .env                  # Environment variables
```

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile

### Medicines
- `GET /api/medicines` - Get all medicines
- `POST /api/medicines` - Create medicine
- `PUT /api/medicines/:id` - Update medicine
- `DELETE /api/medicines/:id` - Delete medicine
- `GET /api/medicines/schedule/today` - Get today's schedule

### Health Logs
- `POST /api/health-logs/vitals` - Log vitals
- `POST /api/health-logs/symptoms` - Log symptoms
- `GET /api/health-logs` - Get log history
- `GET /api/health-logs/trends` - Get trends data

### Doctors
- `GET /api/doctors` - Search doctors
- `GET /api/doctors/specialties` - Get all specialties

### Appointments
- `GET /api/appointments` - Get all appointments
- `POST /api/appointments` - Create appointment
- `PUT /api/appointments/:id` - Update appointment
- `DELETE /api/appointments/:id` - Cancel appointment

### AI Chat
- `POST /api/ai/chat` - Chat with AI health assistant

### Health Warnings
- `GET /api/health/warnings` - Get active warnings
- `GET /api/health/warnings/history` - Get warning history
- `PUT /api/health/warnings/:id/acknowledge` - Dismiss warning
- `POST /api/health/check` - Trigger manual health check

## 🎨 Tech Stack

**Frontend:**
- React 19 + Vite
- Tailwind CSS (modern dark theme with glassmorphism)
- Recharts for data visualization
- Lucide React for icons
- React Router for navigation

**Backend:**
- Express.js
- PostgreSQL with pg driver
- JWT for authentication
- **Groq SDK** (Llama 3.3 70B) for AI chatbot
- bcryptjs for password hashing
- node-cron for scheduled tasks
- Nodemailer for email notifications

## 📧 Email Notifications (Optional)

To enable email notifications, add your SMTP credentials to `.env`:

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
```

For Gmail, you'll need to create an App Password in your Google Account settings.

## 📱 Mobile Responsiveness

The application is fully responsive and works great on:
- Desktop (1920px+)
- Tablet (768px - 1024px)
- Mobile (320px - 768px)

## 🔒 Security Features

- Password hashing with bcrypt
- JWT token authentication
- Protected routes
- CORS configuration
- SQL injection prevention with parameterized queries

---

Made with ❤️ for better health management
