# PennyWise – Personal Expense Tracker

PennyWise is a web-based Personal Expense Tracker designed to help users manage their daily income and expenses efficiently. It allows users to track their financial activities, manage budgets, organize transactions, and monitor their overall financial position through a simple and user-friendly dashboard.

## Features

- **User Authentication:** Register, login, and logout functionality.
- **Dashboard:** View total income, total expenses, and available balance.
- **Income Management:** Add, view, edit, and delete income transactions.
- **Expense Management:** Manage daily expenses and track spending.
- **Transaction History:** View and manage financial transactions.
- **Category Management:** Organize transactions using categories.
- **Budget Management:** Set monthly budgets and monitor spending.
- **Reports:** Generate financial reports and download them in PDF and CSV formats.
- **User Profile:** View and manage account information.
- **Admin Dashboard:** Monitor registered users and manage user accounts.

## Technologies Used

### Frontend
- React.js
- Vite
- JavaScript
- HTML5
- CSS3
- Lucide React

### Backend
- Python
- Django
- Django REST Framework

### Database
- PostgreSQL (Neon)

### Tools
- Visual Studio Code
- Git and GitHub

## Project Structure

```text
Personal_Expense_Tracker/
│
├── src/
│   ├── components/
│   ├── pages/
│   └── ...
│
├── public/
├── package.json
│
└── backend/
    └── pro1/
        ├── app1/
        ├── pro1/
        ├── manage.py
        └── requirements.txt
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/hani-jangid/personalExpenseTracker2.git
```

Open the project folder:

```bash
cd personalExpenseTracker2/Personal_Expense_Tracker
```

### 2. Frontend Setup

Install frontend dependencies:

```bash
npm install
```

Start the React development server:

```bash
npm run dev
```

### 3. Backend Setup

Open a new terminal and navigate to the backend directory:

```bash
cd backend/pro1
```

Create a virtual environment:

```bash
python -m venv venv
```

Activate it on Windows:

```bash
venv\Scripts\activate
```

Install backend dependencies:

```bash
python -m pip install -r requirements.txt
```

### 4. Environment Variables

Create a `.env` file in the backend directory (the same directory as `manage.py`).

Configure the following variables:

```env
DATABASE_URL=your_postgresql_database_url
SECRET_KEY=your_django_secret_key
```

Keep your database credentials and secret key private. Never upload the `.env` file to GitHub.

### 5. Database Migration

Run:

```bash
python manage.py migrate
```

### 6. Start the Backend Server

```bash
python manage.py runserver
```

The backend development server will run at:

`http://127.0.0.1:8000/`

## Purpose of the Project

The main purpose of PennyWise is to make personal financial management easier. It helps users understand their spending habits, maintain budgets, track income and expenses, and make better financial decisions.

## Future Scope

- Interactive financial analytics.
- Improved reporting and visualization.
- Additional financial management features.
- Further improvements in security and performance.

## Project Contributors

This project was developed collaboratively by:

- **Hani Jangid** – Developer
- **Suzan Vahora** – Co-Developer

Both contributors worked together to design, develop, and implement the PennyWise Personal Expense Tracker.

## GitHub Repository


**Project Name:** PennyWise – Personal Expense Tracker

**GitHub:** https://github.com/hani-jangid/personalExpenseTracker2

---

*PennyWise – A little tracking goes a long way!*