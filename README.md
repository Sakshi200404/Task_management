# Team Task Manager

A production-ready, scalable collaborative task management platform where teams can create projects, assign tasks, and track progress with role-based access control.

## 🚀 Features

- **Authentication & Authorization**: Secure JWT-based authentication with role-based access control (Admin & Member).
- **Project Management**: Create, edit, and track projects with deadlines and team assignments.
- **Task Management**: Kanban-style task tracking with statuses (Todo, In Progress, Review, Completed) and priorities.
- **Team Management**: Add/remove members, manage roles, and track activity.
- **Analytics Dashboard**: Real-time insights into project and task metrics.
- **Modern UI**: Built with React, TailwindCSS v4, and modern design principles.

## 🛠️ Tech Stack

**Backend**
- Python 3.13+
- Flask & Flask-RESTX
- SQLAlchemy ORM & Flask-Migrate
- Flask-JWT-Extended for auth
- Marshmallow for validation
- MySQL ready

**Frontend**
- React.js & Vite
- TypeScript
- Tailwind CSS v4
- Zustand for state management
- React Query for data fetching
- Axios
- React Router DOM

**Deployment**
- Configured for Railway deployment out-of-the-box via `railway.json`.

## 📦 Installation & Setup

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create and activate a virtual environment:
   ```bash
   python -m venv venv
   # On Windows
   .\venv\Scripts\activate
   # On Mac/Linux
   source venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Configure your `.env` file based on `.env.example` or use the provided SQLite default for local development.
5. Initialize the database:
   ```bash
   flask db init
   flask db migrate -m "Initial migration"
   flask db upgrade
   ```
6. Run the server:
   ```bash
   flask run --port=5000
   ```

### Frontend Setup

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

## 🌐 Deployment to Railway

The application is pre-configured for Railway deployment.

1. Connect your GitHub repository to Railway.
2. Deploy the `backend` folder as a separate service and set the `PORT` environment variable to `5000` (or leave empty, Railway handles it).
3. Ensure you provision a MySQL database on Railway and attach the `DATABASE_URL` to your backend service.
4. Deploy the `frontend` folder as a separate service. Set the `VITE_API_URL` environment variable to your deployed backend URL (e.g., `https://your-backend-service.up.railway.app/api/v1`).

## 📚 API Documentation

Once the backend is running, the API provides standard RESTful endpoints under `/api/v1`.

### Core Endpoints:
- `POST /api/v1/auth/register` - Create a new account
- `POST /api/v1/auth/login` - Authenticate and receive JWT
- `GET /api/v1/projects` - List all projects
- `POST /api/v1/projects` - Create a new project (Admin)
- `GET /api/v1/tasks` - List all tasks
- `POST /api/v1/tasks` - Create a new task (Admin)
- `PUT /api/v1/tasks/:id` - Update task status

## 📸 Screenshots
*(Add screenshots of your application here)*

## 📄 License
MIT License
