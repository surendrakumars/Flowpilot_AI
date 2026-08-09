<div align="center">
  <img src="https://raw.githubusercontent.com/surendrakumars/Flowpilot_AI/main/screenshots/dashboard.png" alt="FlowPilot AI Banner" width="100%" />
  
  <br />
  
  # 🚀 FlowPilot AI
  **AI-Powered Project Management Platform**
  
  <p align="center">
    <a href="https://reactjs.org/"><img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React" /></a>
    <a href="https://www.typescriptlang.org/"><img src="https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" /></a>
    <a href="https://nodejs.org/"><img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js" /></a>
    <a href="https://www.prisma.io/"><img src="https://img.shields.io/badge/Prisma-3982CE?style=for-the-badge&logo=Prisma&logoColor=white" alt="Prisma" /></a>
    <a href="https://neon.tech/"><img src="https://img.shields.io/badge/Neon-00E599?style=for-the-badge&logo=postgresql&logoColor=black" alt="Neon PostgreSQL" /></a>
  </p>
  
  <p align="center">
    A robust, modern, production-ready SaaS application built for internship evaluations and software engineering portfolios. FlowPilot acts as a hybrid of Jira, Notion, and ClickUp, infused with AI.
  </p>
</div>

---

## 🌟 Key Features

- **🔐 Secure Authentication**: JWT-based login, registration, and protected routing.
- **📊 Interactive Dashboards**: Track project progress, completion rates, and active task statuses at a glance.
- **📋 Kanban Boards**: Native HTML5 drag-and-drop task management seamlessly synchronized with PostgreSQL.
- **🤖 AI Task Generation**: Instantly generate realistic task breakdowns from simple natural language prompts via the Hugging Face Llama-3.1 API (with an offline fallback mechanism).
- **⚡ Optimistic UI**: Powered by TanStack Query for instantaneous data mutations, local caching, and global skeleton loading states.
- **💅 Beautiful UI**: Built with Tailwind CSS, Shadcn UI, and Lucide React Icons for a premium, accessible user experience.

---

## 🏗️ Architecture & Tech Stack

### Frontend (Client)
- **Framework**: React 18 + Vite
- **Language**: TypeScript
- **State Management**: Zustand (Auth) + TanStack Query (Server State)
- **Styling**: Tailwind CSS + Shadcn UI
- **Routing**: React Router DOM (with Lazy Loading)

### Backend (Server)
- **Framework**: Express.js (Node.js)
- **Language**: TypeScript
- **Database**: PostgreSQL (hosted on Neon Serverless)
- **ORM**: Prisma
- **Validation**: Zod schema validation
- **Security**: Helmet, bcrypt, JSON Web Tokens (JWT)

---

## 📁 Project Structure (Monorepo)

```text
Flowpilot_AI/
├── apps/
│   ├── api/                 # Express backend, Prisma schema, API routes
│   └── web/                 # React SPA, Vite config, UI components
├── diagrams/                # Mermaid architecture & ER diagrams
├── docs/                    # Extensive documentation (API, Database, Deployment)
├── screenshots/             # UI showcases
└── package.json             # Root monorepo configuration
```

---

## ⚙️ Local Development Setup

To run this project locally, follow these steps:

### 1. Clone the repository
\`\`\`bash
git clone https://github.com/surendrakumars/Flowpilot_AI.git
cd Flowpilot_AI
\`\`\`

### 2. Install Dependencies
\`\`\`bash
# Installs dependencies for the root, apps/web, and apps/api
npm install
\`\`\`

### 3. Environment Variables
Create an \`.env\` file in \`apps/api\` using the provided \`.env.example\`:

\`\`\`env
# apps/api/.env
DATABASE_URL="postgresql://<username>:<password>@<host>/neondb?sslmode=require"
JWT_SECRET="your_super_secret_jwt_key"
PORT=5000
HF_TOKEN="your_hugging_face_token"
HF_MODEL="meta-llama/Llama-3.1-8B-Instruct"
\`\`\`

Create an \`.env\` file in \`apps/web\`:
\`\`\`env
# apps/web/.env
VITE_API_URL="http://localhost:5000/api"
\`\`\`

### 4. Database Setup & Seeding
Push the Prisma schema to your PostgreSQL instance and seed the demo data.
\`\`\`bash
cd apps/api
npx prisma generate
npx prisma db push
npm run seed
\`\`\`

### 5. Run the Application
Run both the frontend and backend concurrently from the root directory:
\`\`\`bash
npm run dev
\`\`\`
- Frontend runs on: \`http://localhost:5173\`
- Backend API runs on: \`http://localhost:5000/api\`

---

## 📚 API Reference

For detailed endpoint documentation, please refer to the [docs/API.md](./docs/API.md) file or use the provided Postman/Bruno collection (\`api-collection.json\`).

| Resource | Method | Endpoint | Description |
| :--- | :--- | :--- | :--- |
| **Auth** | \`POST\` | \`/api/auth/register\` | Create a new user account |
| **Auth** | \`POST\` | \`/api/auth/login\` | Authenticate user and receive JWT |
| **Projects** | \`GET\` | \`/api/projects\` | Fetch all user projects |
| **Tasks** | \`PUT\` | \`/api/tasks/:id\` | Update task status (Kanban move) |
| **AI** | \`POST\` | \`/api/ai/generate-tasks\` | Generate tasks from prompt |

---

## 🚀 Deployment

The platform is designed to be easily deployed to modern PaaS providers. 
See [docs/DEPLOYMENT.md](./docs/DEPLOYMENT.md) for detailed, step-by-step instructions.
- **Frontend**: Vercel
- **Backend**: Render
- **Database**: Neon (Serverless PostgreSQL)

---

## 🔮 Future Enhancements
- [ ] **Collaborative Workspaces**: Allow inviting multiple users to a single project via email.
- [ ] **Real-time Updates**: Implement WebSockets (Socket.io) to see live Kanban board movements by team members.
- [ ] **Dark Mode**: Add a global dark mode toggle leveraging Tailwind's \`dark:\` classes.
- [ ] **Analytics Dashboard**: Add robust Recharts visualizers for deep productivity insights.

---

## 📄 License
This project is licensed under the MIT License. See the [LICENSE](./LICENSE) file for details.
