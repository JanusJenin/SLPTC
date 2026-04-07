# 📊 Student Learning Pattern Consistency Tool (SLPCT)

A full-stack web application that tracks student learning behavior, visualizes analytical trends, and generates premium PDF reports. The platform provides three dedicated dashboards for **Students, Teachers, and Administrators**.

---

## ✨ Features

- **Floating Layout UI** — Glassmorphism-style dashboard floating over a dynamic background image
- **Decoupled Architecture** — Clean separation of concerns between Frontend logic and Backend API
- **Role-based Dashboards** — Unique widgets and data views per role (Student / Teacher / Admin)
- **Interactive Charts (Chart.js)** — Line graphs, bar charts, and donut charts for performance analytics
- **PDF Report Generation** — On-the-fly stylized PDF exports via jsPDF + AutoTable
- **Automated Machine Learning** — Calculates Student Consistency, Trend direction, and Anomaly algorithms dynamically 
- **Cloud Database Integration** — Asynchronous connection to MongoDB Atlas cluster for permanent storage
- **One-Command Boot** — Launches both ports (4000/5000) simultaneously via `concurrently` package

---

## 📁 Project Structure

```text
SLPTC/
├── package.json         # Root config (concurrently integration)
├── Frontend/
│   ├── index.html       # Main SPA Layout
│   ├── css/             # Global design system & modules
│   └── js/              # API client side logic and routing
└── Backend/
    ├── server.js        # Express server entry point
    ├── seed.js          # MongoDB seeder script
    ├── models/          # Mongoose database schemas
    ├── ml/
    │   └── analyzer.js  # Machine Learning algorithms
    └── routes/
        ├── auth.js      # Login and Registration routes
        └── api.js       # Data retrieval API endpoints
```

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v14 or higher)
- npm (Node Package Manager)
- A [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) Account (or local MongoDB)

### Installation

**1. Clone the repository**
```bash
git clone https://github.com/JanusJenin/SLPTC.git
cd SLPTC
```

**2. Install all dependencies**
```bash
npm run install-all
```

**3. Set up the Database Connection**
- Navigate to the `Backend/` folder.
- Create a `.env` file.
- Inside the `.env` file, add your MongoDB connection string like this:
```env
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/
```

### Running the Application

From the root folder, launch the entire application with one command:
```bash
npm start
```
The application will be running and available at: **http://localhost:5000**

---

## 🔑 Default Login Accounts

*(If you seeded the database directly from the mock data, these accounts are available!)*

| Role | Username | Password |
| :--- | :--- | :--- |
| Student | `student1` | `stu123` |
| Teacher | `teacher1` | `teach123` |
| Admin | `admin` | `admin123` |

---

## 🛠 Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | HTML5, Vanilla JS, CSS3 Variables |
| **Charts** | Chart.js 3.9 |
| **PDF Export** | jsPDF + AutoTable |
| **Backend** | Node.js + Express |
| **Database** | MongoDB + Mongoose |
| **File Upload** | Multer |

---

## 📄 License

This project is open source and available under the [MIT License](https://opensource.org/licenses/MIT).
