# Task Management Platform

A professional full-stack task management application with authentication, role-based access control, and admin panel.

## Features

### User Authentication & Authorization
- **User Registration** - Create new account with username, email, and password
- **Secure Login** - JWT-based authentication with access and refresh tokens
- **Password Hashing** - bcrypt encryption for secure password storage
- **Token Refresh** - Automatic token renewal for seamless user experience
- **User Profile Management** - View and update profile information
- **Password Change** - Secure password update functionality
- **Role-Based Access Control** - User and Admin roles with different permissions

### Task Management
- **Create Tasks** - Add new tasks with title and description
- **View Tasks** - Display all user's tasks with real-time updates
- **Edit Tasks** - Update task details
- **Delete Tasks** - Remove unwanted tasks
- **Task Completion** - Mark tasks as complete/incomplete with checkbox
- **Task Statistics** - View total tasks and completed tasks count
- **Search Functionality** - Search tasks by title or description
- **Filter by Status** - Filter tasks by All, Active, or Completed
- **User Ownership** - Each user sees only their own tasks

### Admin Panel
- **User Management Dashboard** - View all registered users
- **User Statistics** - Total users, admin count, regular user count
- **Role Management** - Toggle user roles between 'user' and 'admin'
- **Delete Users** - Remove users from the system
- **Self-Protection** - Admins cannot delete themselves or change their own role
- **User Identification** - Current user highlighted with "You" badge
- **Minimal Access Button** - Subtle admin panel access in top right corner

### Design & UI
- **Professional Theme** - Blue-gray color scheme (#25343F and #BFC9D1)
- **Responsive Design** - Mobile, tablet, and desktop optimized
- **Modern Interface** - Clean, minimal, and professional design
- **Real-time Updates** - Instant UI updates after actions
- **Loading States** - Spinners for async operations
- **Error Handling** - User-friendly error messages
- **Empty States** - Helpful messages when no tasks exist

## Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** (v4.18.2) - Web framework
- **PostgreSQL** - Database (Neon cloud hosted)
- **Drizzle ORM** (v0.30.0) - Type-safe database queries
- **JWT** (jsonwebtoken v9.0.2) - Authentication
- **bcryptjs** (v2.4.3) - Password hashing
- **CORS** - Cross-origin resource sharing

### Frontend
- **React** (v19.2.4) - UI library
- **Axios** (v1.6.7) - HTTP client
- **React Context API** - Global state management
- **Create React App** - Build tooling

## Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** (v16 or higher)
- **npm** or **yarn**
- **PostgreSQL database** (or Neon account for cloud database)
- **Git** (optional, for cloning)

## Local Setup Instructions

### 1. Clone or Download the Project

```bash
# If using Git
git clone <repository-url>
cd "GLOBAL TREND"

# Or extract the downloaded ZIP file
```

### 2. Backend Setup

#### Step 2.1: Navigate to Backend Directory
```bash
cd backend
```

#### Step 2.2: Install Dependencies
```bash
npm install
```

#### Step 2.3: Configure Environment Variables
Create a `.env` file in the backend directory:

```env
# Database Configuration
DATABASE_URL=your_postgresql_connection_string

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRES_IN=7d
JWT_REFRESH_EXPIRES_IN=30d

# Server Configuration
PORT=3000
NODE_ENV=development
```

**Important**: Replace `your_postgresql_connection_string` with your actual database URL.

Example for Neon:
```
DATABASE_URL=postgresql://username:password@host.neon.tech/dbname?sslmode=require
```

#### Step 2.4: Run Database Migrations
```bash
# Generate migration files
npm run generate

# Push schema to database
npm run push
```

#### Step 2.5: Start Backend Server
```bash
npm start
```

The backend server will run on `http://localhost:3000`

### 3. Frontend Setup

#### Step 3.1: Open New Terminal and Navigate to Frontend
```bash
cd frontend
```

#### Step 3.2: Install Dependencies
```bash
npm install
```

#### Step 3.3: Configure Environment Variables
Create a `.env` file in the frontend directory:

```env
PORT=8000
REACT_APP_API_URL=http://localhost:3000/api
```

#### Step 3.4: Start Frontend Development Server
```bash
npm start
```

The frontend will run on `http://localhost:8000`

### 4. Create First Admin User

Since there's no self-service admin creation (security feature), you need to manually set a user as admin:

#### Option 1: Using Database Client
```sql
-- First, register a user through the UI, then run:
UPDATE users SET role = 'admin' WHERE email = 'your-email@example.com';
```

#### Option 2: Using Drizzle Studio
```bash
cd backend
npm run db:studio
```
Then navigate to the users table and change the role to 'admin'

## API Endpoints

### Authentication (`/api/auth`)
- `POST /register` - Register new user
- `POST /login` - Login user
- `POST /refresh` - Refresh access token
- `POST /logout` - Logout user
- `GET /profile` - Get user profile (protected)
- `PUT /profile` - Update user profile (protected)
- `POST /change-password` - Change password (protected)

### Tasks (`/api/tasks`)
- `GET /getTask` - Get all user tasks (with optional filters)
  - Query params: `?search=keyword&status=active|completed`
- `GET /getTask/:taskId` - Get specific task
- `POST /create` - Create new task
- `PUT /updateTask/:taskId` - Update task
- `PATCH /toggleStatus/:taskId` - Toggle task completion
- `DELETE /deleteTask/:taskId` - Delete task

### Admin (`/api/admin`)
- `GET /users` - Get all users (admin only)
- `GET /users/:userId` - Get specific user (admin only)
- `PUT /users/:userId/role` - Update user role (admin only)
- `DELETE /users/:userId` - Delete user (admin only)

## Color Scheme

- **Primary Dark**: #25343F
- **Primary Light**: #BFC9D1
- **Background**: #f8f9fa
- **White**: #ffffff
- **Text Dark**: #1a1a1a
- **Text Gray**: #666

## Using the Application

### For Regular Users:
1. **Register** - Create an account with username, email, and password
2. **Login** - Access your account
3. **Create Tasks** - Click the + button to add new tasks
4. **Manage Tasks** - Use checkboxes to mark complete, edit or delete using the three-dot menu
5. **Filter Tasks** - Use search bar and status filters (All/Active/Completed)
6. **View Stats** - Check total and completed tasks at the top

### For Admin Users:
1. **Access Admin Panel** - Click "Open Admin Panel" button in top right
2. **View Users** - See all registered users with their details
3. **Manage Roles** - Toggle between 'user' and 'admin' roles
4. **Delete Users** - Remove users (except yourself)
5. **View Statistics** - Check total, admin, and regular user counts

## Security Features

- JWT-based authentication with refresh tokens
- Password hashing with bcrypt (10 salt rounds)
- Protected API routes with middleware
- Role-based authorization
- CORS enabled for secure cross-origin requests
- Input validation for registration and login
- SQL injection protection via ORM
- Self-protection in admin panel (can't modify own role/delete self)

## Project Structure

```
GLOBAL TREND/
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── taskController.js
│   │   │   └── adminController.js
│   │   ├── middleware/
│   │   │   ├── auth.js
│   │   │   └── validation.js
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   ├── taskRoutes.js
│   │   │   └── adminRoutes.js
│   │   ├── utils/
│   │   │   ├── jwt.js
│   │   │   └── password.js
│   │   ├── db.js
│   │   └── schema.js
│   ├── drizzle/
│   ├── .env
│   ├── drizzle.config.js
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Header.js/css
│   │   │   ├── Login.js/css
│   │   │   ├── Register.js
│   │   │   ├── TaskItem.js/css
│   │   │   ├── TaskModal.js/css
│   │   │   ├── AdminPanel.js/css
│   │   │   └── FloatingActionButton.js/css
│   │   ├── context/
│   │   │   └── AuthContext.js
│   │   ├── services/
│   │   │   ├── api.js
│   │   │   ├── authService.js
│   │   │   ├── taskService.js
│   │   │   └── adminService.js
│   │   ├── App.js
│   │   ├── App.css
│   │   └── index.js
│   ├── .env
│   └── package.json
│
└── README.md
```

## Troubleshooting

### Backend won't start
- Check if PostgreSQL database is running
- Verify DATABASE_URL in .env is correct
- Ensure port 3000 is not already in use

### Frontend won't start
- Check if backend is running first
- Verify PORT in .env is available (8000)
- Clear node_modules and reinstall: `rm -rf node_modules && npm install`

### Database migration errors
- Ensure DATABASE_URL has proper SSL mode for cloud databases
- Check Drizzle Kit version matches package.json (v0.20.18)
- Try: `npm run generate` then `npm run push`

### Login/Authentication issues
- Clear browser localStorage
- Check JWT_SECRET is set in backend .env
- Verify CORS is properly configured

### Tasks not loading
- Check browser console for errors
- Verify backend API is responding: `http://localhost:3000/api/tasks/getTask`
- Ensure authentication token is valid

## Available Scripts

### Backend
- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon
- `npm run generate` - Generate migration files
- `npm run push` - Push schema to database
- `npm run db:studio` - Open Drizzle Studio (database GUI)

### Frontend
- `npm start` - Start development server
- `npm run build` - Build for production
- `npm test` - Run tests
- `npm run eject` - Eject from Create React App

## Future Enhancements

- Email verification for registration
- Password reset via email
- Task categories and tags
- Task due dates and priorities
- Task sharing between users
- File attachments for tasks
- Notifications system
- Audit logs for admin actions
- Rate limiting for API
- Two-factor authentication
- Dark mode toggle
- Task sorting options
- Bulk task operations
- Export tasks to CSV/PDF
- Mobile app version

## License

This project is for educational and demonstration purposes.

## Support

For issues or questions, please check the troubleshooting section or review the API documentation above.

---

**Built using React, Node.js, Express, and PostgreSQL**
