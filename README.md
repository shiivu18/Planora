# 🚀 Planora — Team Project Management System

**Plan. Collaborate. Execute.**

![React](https://img.shields.io/badge/React-Frontend-61DAFB?logo=react)
![Node.js](https://img.shields.io/badge/Node.js-Runtime-339933?logo=nodedotjs)
![Express](https://img.shields.io/badge/Express.js-Backend-black?logo=express)
![MongoDB](https://img.shields.io/badge/MongoDB-Database-47A248?logo=mongodb)
![JWT](https://img.shields.io/badge/JWT-Authentication-orange)
![Vite](https://img.shields.io/badge/Vite-Build_Tool-646CFF?logo=vite)

## 📌 Overview

Planora is a full-stack team project management application built using the MERN stack. It provides a centralized workspace for managing projects, organizing tasks, assigning responsibilities, collaborating with team members, and monitoring project progress.

The application simplifies team workflows through an intuitive dashboard and an interactive Kanban board, helping teams stay organized and productive.

## ✨ Key Features

### Authentication
- User registration and login
- JWT-based authentication
- Password hashing using bcrypt
- Protected routes
- Unauthorized session handling

### Project Management
- Create and manage projects
- Edit project information
- View project details
- Manage project members
- Organize team responsibilities

### Task Management
- Create and edit tasks
- Assign tasks to team members
- Track task status
- View personally assigned tasks
- Interactive drag-and-drop Kanban board

### Dashboard
- Centralized project overview
- Task and project monitoring
- Organized navigation
- Reusable user interface components

## 🛠️ Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React.js, Vite, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| ODM | Mongoose |
| Authentication | JSON Web Token (JWT) |
| Password Hashing | bcryptjs |
| API Communication | Axios |
| Routing | React Router |
| Drag and Drop | dnd-kit |
| Version Control | Git and GitHub |

## 🏗️ System Architecture

```text
┌──────────────────────────┐
│      React Frontend      │
│   Dashboard & Kanban UI  │
└────────────┬─────────────┘
             │
        REST API / Axios
             │
┌────────────▼─────────────┐
│    Node.js + Express     │
│   Routes & Controllers   │
│     JWT Middleware       │
└────────────┬─────────────┘
             │
          Mongoose
             │
┌────────────▼─────────────┐
│         MongoDB          │
│  Users, Projects, Tasks  │
└──────────────────────────┘
```

## 📂 Project Structure

```text
Planora/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── layout/
│   │   │   ├── projects/
│   │   │   ├── tasks/
│   │   │   └── ui/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── utils/
│   │   └── App.jsx
│   ├── vite.config.js
│   └── package.json
│
└── README.md
```

## ⚙️ Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB or MongoDB Atlas
- Git

### 1. Clone the repository

```bash
git clone https://github.com/shiivu18/Planora.git
cd Planora
```

### 2. Configure the backend

```bash
cd backend
npm install
```

Create a `.env` file inside the backend directory:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/planora
JWT_SECRET=replace_with_a_strong_random_secret
```

Start the backend server:

```bash
npm run dev
```

Backend URL: `http://localhost:5000`

### 3. Configure the frontend

Open a new terminal from the project root:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend directory:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open `http://localhost:5173` or the URL displayed by Vite.

## 🔗 REST API

| Base Endpoint | Description |
|---|---|
| `/api/auth` | User authentication |
| `/api/projects` | Project and member management |
| `/api/tasks` | Task management |
| `/api/dashboard` | Dashboard information |

## 🔐 Security

- JWT-based access authentication
- Password hashing
- Authentication middleware
- Protected frontend routes
- Environment-based configuration

Environment files containing credentials should never be committed to the repository.

## 📚 Learning Outcomes

This project demonstrates practical experience in:

- Full-stack web application development
- RESTful API design and integration
- MongoDB database modeling
- Authentication and authorization
- React state and context management
- Modular backend architecture
- Component-based frontend development
- Git and GitHub version control

## 🔮 Future Enhancements

- Real-time collaboration using WebSockets
- Email and in-app notifications
- Project deadlines and calendar integration
- File attachments
- Advanced project analytics
- Activity logs
- Docker containerization
- Automated CI/CD pipelines
- Cloud deployment

## 🤝 Contributing

Contributions, suggestions, and improvements are welcome. Feel free to fork the repository and submit a pull request.



Computer Science and Engineering Students

GitHub: [@shiivu18](https://github.com/shiivu18)

---

⭐ If you find this project useful, consider giving it a star!

**Built with passion for software engineering and productive teamwork.**
