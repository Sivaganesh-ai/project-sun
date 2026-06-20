# ProjectSun - Project Management Tool

A modern full-stack Project Management application built using Next.js, TypeScript, Tailwind CSS, and MongoDB.

This application helps teams manage projects, tasks, members, collaboration, and track project activities efficiently.

---

## 🚀 Live Demo

Vercel Deployment:

https://project-sun-henna.vercel.app

---

## 📌 Features

### Authentication
- User Registration
- User Login
- User Logout
- Forgot Password
- Reset Password
- Protected Routes

---

### Dashboard
- Total Projects Overview
- Completed Tasks Count
- Pending Tasks Count
- Upcoming Deadlines
- Assigned Tasks
- Recent Activity Tracking

---

### Project Management
- Create Projects
- Edit Projects
- Delete Projects
- Manage Project Details
- Assign Team Members

---

### Task Management
- Create Tasks
- Edit Tasks
- Delete Tasks
- Assign Tasks to Members
- Set Priority Levels
- Set Due Dates
- Update Task Status

---

### Kanban Board
- Drag and Drop Task Management
- Status Columns:
  - Todo
  - In Progress
  - Review
  - Completed

- Task Detail Side Panel

---

### Team Collaboration
- View Team Members
- Invite Members
- Add Members to Projects
- Assign Tasks

---

### Comments
- Add Task Comments
- View Comment History

---

### Activity Logs
Tracks important activities:

- Project Created
- Task Created
- Task Updated
- Task Moved
- Member Added
- Comment Added

---

## 🛠 Tech Stack

### Frontend
- Next.js App Router
- React
- TypeScript
- Tailwind CSS
- Shadcn UI

### Backend
- Next.js API Routes
- Node.js

### Database
- MongoDB
- Mongoose

### Authentication
- JWT Authentication
- HTTP Cookies

### Deployment
- Vercel

---

## ⚙️ Installation & Setup

Clone the repository:

```bash
git clone https://github.com/Sivaganesh-ai/project-sun.git
```

Go inside project folder:

```bash
cd project-sun
```

Install dependencies:

```bash
npm install
```

Create environment file:

```
.env.local
```

Add required environment variables:

```env
MONGODB_URI=your_mongodb_connection_string

JWT_SECRET=your_secret_key
```

Run development server:

```bash
npm run dev
```

Open:

```
http://localhost:3000
```

---

## Production Build

Create optimized production build:

```bash
npm run build
```

Start production server:

```bash
npm start
```

---

## Author

Siva Ganesh M

Full Stack / MERN Developer