# TeamFlow - Full-Stack Team Task Manager

A complete, modern, and production-ready Full-Stack Team Task Manager web application built using the MERN stack (MongoDB, Express, React + Vite, Node.js) and styled with Tailwind CSS.

---

## Features

### 1. Authentication & Security
- **Signup & Login**: Secure credential-based access.
- **JWT Authorization**: Protects REST API routes via bearer token validation.
- **Password Hashing**: Uses `bcryptjs` to hash credentials.
- **Protected Routes**: React client-side guards block unauthorized access.

### 2. Role-Based Access Control (RBAC)
- **Administrator (Manager)**:
  - Create and modify projects.
  - Add or remove team members from projects.
  - Create, assign, edit, and delete task goals.
  - View workspace metrics.
- **Member (Collaborator)**:
  - View assigned projects and tasks.
  - Update status of tasks assigned specifically to them.

### 3. Project Management
- Title, description, and milestone due date.
- Multi-member collaborators checklist.
- Admin dashboard to update details or cascade-delete projects (deletes all linked tasks).

### 4. Interactive Task Manager
- **Kanban Board**: Drag-and-drop cards between statuses: **Pending**, **In Progress**, and **Completed**.
- **Tabular Grid**: Alternate view mode with sortable data rows.
- **Dynamic Assignee Loader**: Restricts task assignees to collaborators added to the selected project.
- **Search & Filters**: Instantly filter tasks by project, status, or search query.

### 5. Personalization & Polish
- **Dark Mode**: Sleek dark styling toggled directly in the Navbar.
- **Toast Notifications**: Interactive slide-in alert queue for errors/successes.

---

## Directory Structure

```
team-task-manager/
├── package.json               # Root scripts runner (concurrent execution)
├── README.md                  # Documentation
├── server/                    # Node.js + Express backend
│   ├── config/                # Database connection configuration
│   ├── controllers/           # API handlers (Auth, Projects, Tasks)
│   ├── models/                # MongoDB models (User, Project, Task)
│   ├── routes/                # Express router controllers
│   ├── middleware/            # Auth gates & central error handlers
│   ├── utils/                 # Token helpers
│   ├── index.js               # Server boot loader
│   └── .env                   # Local configuration environment values
└── client/                    # React + Vite frontend
    ├── index.html             # UI root index
    ├── tailwind.config.js     # Styling properties
    ├── vite.config.js         # Port & proxy declarations
    └── src/
        ├── index.css          # Tailwind & custom scrollbar properties
        ├── main.jsx           # React app mount
        ├── App.jsx            # Router and Provider mapping
        ├── layouts/           # Page structural templates (Auth, Dashboard)
        ├── components/        # Reusable widgets (Sidebar, Navbar, Board, Modal, Spinner)
        ├── pages/             # Layout screen pages (Dashboard, Projects, Tasks, Profile)
        ├── context/           # Auth & Toast notification state engine
        └── services/          # API communication layer (Axios)
```

---

## Local Setup Instructions

### Prerequisites
- [Node.js](https://nodejs.org) (v16+ recommended)
- [MongoDB](https://www.mongodb.com/try/download/community) running locally or a MongoDB Atlas URI connection.

### Installation

1. Clone or open the folder in your terminal:
   ```bash
   cd team-task-manager
   ```

2. Install dependencies for all workspace roots (Concurrent runner, Server, and Client):
   ```bash
   npm run install-all
   ```

### Configuration

Create a `.env` file in the `server/` directory:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/team-task-manager
JWT_SECRET=team_task_manager_jwt_secret_key_987654321_abcde
```
*Note: To run on the cloud, replace `MONGO_URI` with your MongoDB Atlas connection string.*

### Run Commands

Start both the backend server and React Vite client concurrently with:
```bash
npm run dev
```

- **Backend API**: runs at [http://localhost:5000](http://localhost:5000)
- **Frontend Client**: runs at [http://localhost:3000](http://localhost:3000)

---

## API Endpoints Reference

### Authentication
- `POST /api/auth/register` - Create user account
- `POST /api/auth/login` - Authenticate & retrieve JWT token
- `GET /api/auth/profile` - Retrieve authenticated user info (Protected)
- `GET /api/auth/users` - Retrieve lists of users (Protected)

### Projects
- `POST /api/projects` - Create a project (Protected/Admin-Only)
- `GET /api/projects` - Retrieve workspace projects (Protected)
- `GET /api/projects/:id` - Retrieve project details (Protected)
- `PUT /api/projects/:id` - Modify project details (Protected/Admin-Only)
- `DELETE /api/projects/:id` - Remove project and cascade tasks (Protected/Admin-Only)

### Tasks
- `POST /api/tasks` - Create task goal (Protected/Admin-Only)
- `GET /api/tasks` - Retrieve tasks. Supports queries: `?project=ID&status=VAL&search=QUERY` (Protected)
- `PUT /api/tasks/:id` - Update task (Protected. Admin: Edit all fields. Member: Status only)
- `DELETE /api/tasks/:id` - Delete task (Protected/Admin-Only)
- `GET /api/tasks/dashboard` - Retrieve dashboard analytics metrics (Protected)

---

## Deployment Steps

### 1. Database (MongoDB Atlas)
1. Register on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Create a Free Cluster and database user credentials.
3. Whitelist Network access IPs (`0.0.0.0/0` for hosting access).
4. Copy the connection URI string.

### 2. Backend (Railway / Render)
1. Deploy the `server/` directory.
2. Define Environment variables:
   - `MONGO_URI` (Atlas connection string)
   - `JWT_SECRET` (A strong custom string)
   - `NODE_ENV=production`
3. Set the build/start command to `npm start`.

### 3. Frontend (Vercel)
1. Connect Vercel to your GitHub project repository.
2. Select the `client` folder as the root directory.
3. Configure build settings:
   - Framework Preset: `Vite`
   - Build Command: `npm run build`
   - Output Directory: `dist`
4. Set the API routing proxy: Create a `vercel.json` file in the client directory if rewrites are required, or modify `client/src/services/api.js` to point directly to your live backend domain:
   ```js
   const api = axios.create({
     baseURL: 'https://your-backend-railway-url.com/api',
   });
   ```
