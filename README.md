# 🎓 Student Management System

A complete Student Management System project featuring a Node.js/Express backend connected to MongoDB, and a premium React Native (Expo) mobile application frontend with full CRUD features, search functionality, and real-time dashboard analytics.

## 🚀 Project Structure

- `backend/`: Node.js, Express, and Mongoose backend server.
- `frontend/StudentApp/`: React Native (Expo) mobile frontend with custom designs and navigation.

---

## 🛠️ Setup Instructions

### 1. Prerequisites
Ensure you have the following installed:
- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- [MongoDB](https://www.mongodb.com/try/download/community) (Local server running on port `27017` or a MongoDB Atlas URI)

### 2. Install Dependencies
Run the helper script from the root directory to install dependencies for all projects:
```bash
npm run install:all
```

### 3. Configure Frontend API Endpoint
Before running the frontend, open `frontend/StudentApp/config.js` and set the backend API endpoint according to your testing environment:
```javascript
// frontend/StudentApp/config.js
export const API_URL = 'http://localhost:5000'; // For iOS Simulator, Web, or local testing
// OR
export const API_URL = 'http://10.0.2.2:5000'; // For Android Emulator
// OR
export const API_URL = 'http://192.168.x.x:5000'; // For Expo Go (Physical Device)
```

---

## 🖥️ Running the Application

### Step 1: Start MongoDB
Ensure your MongoDB service is running locally on `mongodb://127.0.0.1:27017/studentDB`.

### Step 2: Start the Backend Server
From the root directory, run:
```bash
npm run start:backend
```
*The server will start on port `5000` with hot-reloading enabled.*

### Step 3: Start the Frontend Expo App
From the root directory, run:
```bash
npm run start:frontend
```
Press **`a`** for Android Emulator, **`i`** for iOS Simulator, or **`w`** for Web Browser. If using a physical phone, scan the QR code using the Expo Go app.

---

## 📋 Features

### Backend API
- `GET /students` - Fetch all students.
- `POST /students` - Add a new student (validates name, email, age, course).
- `PUT /students/:id` - Update an existing student's details.
- `DELETE /students/:id` - Delete a student.

### Frontend App
- **Dashboard**: High-quality UI displaying total student count, average age, course distribution, and recent additions.
- **Searchable List**: Beautiful user cards with initials avatars and text filter by name, course, or email.
- **Student Profile**: Elegant details card showing individual records and action handlers.
- **Form Screen**: Shared interactive form for adding/editing students with client-side input validation.
