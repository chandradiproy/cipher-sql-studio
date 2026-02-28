
# 🗄️ CipherSQLStudio

CipherSQLStudio is a premium, browser-based SQL learning platform designed to help students practice SQL queries against pre-configured database assignments. It features real-time query execution via a secure PostgreSQL sandbox, intelligent LLM-powered hints, and dynamic result validation.

---

## ✨ Features

### 1. Assignment Listing Page

* Displays a grid of available SQL challenges fetched from MongoDB.
* Shows assignment difficulty (Easy, Medium, Hard) using color-coded badges, titles, and descriptions.
* **Mobile-First Design:** Fully responsive grid layout using Vanilla SCSS (no CSS frameworks used).

### 2. Assignment Attempt Interface (Workspace)

* **Split-Pane Layout:** A professional, IDE-like interface.
* **Question & Expected Output Panel:** Clearly defines the task and shows the exact required output format.
* **Schema Explorer:** Dynamically renders the pre-loaded sample database tables in HTML for better schema understanding.
* **SQL Editor:** Integrates Microsoft’s **Monaco Editor** with SQL syntax highlighting and a dark theme.
* **Console Output:** Displays query execution results, PostgreSQL-native syntax errors, or validation status.
* **Intelligent Output Validation:** Compares execution results against expected output using a loose, order-agnostic matching algorithm (identifies correct answers even if rows are reordered).

### 3. Secure Query Execution Engine

* **PostgreSQL Sandboxing:** User queries are executed in a highly isolated environment.
* For every execution, the backend:

  1. Dynamically generates a unique PostgreSQL schema.
  2. Creates required tables.
  3. Inserts sample data.
  4. Executes the user query.
  5. Returns the result.
  6. Instantly drops the schema (`DROP SCHEMA ... CASCADE`) to ensure zero cross-contamination.

### 4. AI Tutor Integration

* Integrates the **Google Gemini API** (`gemini-2.5-flash`).
* Uses strict prompt engineering to provide guiding hints based on user-specific syntax errors without revealing the final answer.

---

## 🛠️ Technology Stack

### Frontend (Strict Rubric Adherence)

* **Framework:** React.js (Vite)
* **State Management:** Zustand
* **Styling:** 100% Vanilla SCSS

  * Mobile-first responsive breakpoints
  * BEM (Block Element Modifier) naming conventions
  * Advanced SCSS features (variables, nesting, partials)
* **Code Editor:** `@monaco-editor/react`

### Backend

* **Runtime:** Node.js / Express.js
* **Persistence DB:** MongoDB Atlas (stores assignments, schemas, expected outputs)
* **Execution Sandbox:** PostgreSQL (secure raw SQL execution)
* **LLM Provider:** Google GenAI SDK (Gemini)

---

## 🚀 Installation & Setup

### Prerequisites

* Node.js (v18+)
* MongoDB Atlas Cluster URI
* PostgreSQL Database URI (Neon.tech or Render recommended for IPv4 support)
* Google Gemini API Key

---

### 1. Clone the Repository

```bash
git clone https://github.com/chandradiproy/cipher-sql-studio
cd cipher-sql-studio
```

---

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the `backend` directory based on `.env.example`:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
POSTGRES_URL=your_postgresql_connection_string?sslmode=verify-full
GEMINI_API_KEY=your_gemini_api_key
```

#### Seed the Database

```bash
npm run seed
```

Start the backend server:

```bash
npm run dev
```

---

### 3. Frontend Setup

Open a new terminal window:

```bash
cd frontend
npm install
npm run dev
```

The application will run at:

```
http://localhost:3000
```

---

## 📝 Design Decisions & Constraints Addressed

* **Why Vanilla SCSS?**
  The project requirements explicitly forbade Tailwind CSS or Bootstrap to evaluate core CSS fundamentals. A custom SCSS architecture was built from scratch using variables (`_variables.scss`), nested BEM classes (`.assignment-card__title`), and CSS Grid for responsive layouts.

* **Why Database Sandboxing?**
  Allowing raw SQL execution is inherently risky. Instead of a shared database, the `sandbox.js` utility creates ephemeral PostgreSQL schemas per execution. This prevents SQL injection attacks from affecting core system tables.

---

*Developed for the CipherSchools Full Stack Assignment.*

