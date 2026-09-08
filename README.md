# Student Course Management System

A simple, premium, and responsive full-stack course platform built with **Spring Boot (Java)** and **React.js**. Students can register/login, search and browse available courses, enroll in courses, and view their enrolled course dashboard. Administrators can create, edit, and delete courses.

---

## Technical Stack
- **Backend:** Java 8+ / 17+, Spring Boot 2.7.18, Spring Security (JWT-based authentication), Spring Data JPA
- **Frontend:** React.js, Vite, Axios, Pure CSS (custom glassmorphic dark theme)
- **Database:** 
  - **H2 (In-Memory Database)** - Configured by default to run out-of-the-box.
  - **MySQL** - Configuration provided in `application.properties` to connect to a real MySQL instance.

---

## File Structure
```
StudentCourseMangSys/
├── backend/                  # Spring Boot Java application
│   ├── pom.xml               # Maven configuration
│   └── src/                  # Source code (Controllers, Services, Security, Models, Repositories)
├── frontend/                 # React.js Vite application
│   ├── package.json          # Node configuration
│   └── src/                  # Components, Pages, context, and styles
├── schema.sql                # DDL Database Schema for MySQL
├── queries.sql               # Solutions to Section 8 SQL queries
└── README.md                 # Setup & Run guide
```

---

## Setup & Running the Application

### 1. Run the Spring Boot Backend

Open your terminal, navigate to the `backend/` directory, and run:

#### On Windows (PowerShell / CMD):
```powershell
.\mvnw.cmd spring-boot:run
```
#### On Linux / macOS:
```bash
./mvnw spring-boot:run
```

The backend server will start running on **`http://localhost:8081`**.

#### H2 Database Console
You can access the in-memory database graphical console at:
- **URL:** [http://localhost:8081/h2-console](http://localhost:8081/h2-console)
- **JDBC URL:** `jdbc:h2:mem:student_course_db`
- **Username:** `sa`
- **Password:** *(leave empty)*

---

### 2. Run the React Frontend

Open a new terminal window, navigate to the `frontend/` directory, and run:

```bash
# Install Node dependencies (if not installed)
npm install

# Start the local Vite development server
npm run dev
```

The frontend application will start running on **`http://localhost:5174`** (or the port shown in your terminal). Open this address in your browser.

---

## Role-Based Logins (Testing Credentials)

Pre-seeded testing credentials are created automatically on first run:
- **Administrator Account:** `admin@settribe.com` / `admin123`
- **Student Account:** `student@settribe.com` / `student123`

You can also register new accounts anytime:
1. Open the application at `http://localhost:5174/register`.
2. Select **Administrator** or **Student** as the role, enter your details, and click **Create Account**. 
3. Go to `http://localhost:5174/login` to sign in. 
   - **Administrators** are redirected to the Course Management Control Panel to **Add, Edit, and Delete** courses.
   - **Students** are redirected to the Study Dashboard to search courses by instructor name, **View Details**, **Enroll**, and **Drop** courses.


---

## Connecting to MySQL Database

If you wish to run the project using a real MySQL instance:
1. Make sure your MySQL server is running.
2. Open [`backend/src/main/resources/application.properties`](file:///c:/Inters%20Proj%20Ass/StudentCourseMangSys/backend/src/main/resources/application.properties).
3. Comment out the H2 Database configuration.
4. Uncomment the MySQL configuration and update the connection URL, username, and password:
   ```properties
   spring.datasource.url=jdbc:mysql://localhost:3306/student_course_db?createDatabaseIfNotExist=true&useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true
   spring.datasource.username=YOUR_MYSQL_USERNAME
   spring.datasource.password=YOUR_MYSQL_PASSWORD
   spring.datasource.driverClassName=com.mysql.cj.jdbc.Driver
   spring.jpa.database-platform=org.hibernate.dialect.MySQL8Dialect
   ```
5. Restart the backend application. Spring Booautomatically create the tables on start.

---

---

## Running with Docker (One-Command Setup)

You can run both the Backend and Frontend together using Docker Compose:

### 1. Build and Run All Services
```bash
docker compose up --build
```

- **Frontend:** [http://localhost:3000](http://localhost:3000)
- **Backend API:** [http://localhost:8081](http://localhost:8081)
- **H2 Database Console:** [http://localhost:8081/h2-console](http://localhost:8081/h2-console)

### 2. Run Backend Docker Container Only
```bash
cd backend
docker build -t course-backend .
docker run -p 8081:8081 course-backend
```

### 3. Run Frontend Docker Container Only
```bash
cd frontend
docker build -t course-frontend .
docker run -p 3000:80 course-frontend
```

---

## SQL Queries Deliverable
The schema DDL is located in [`schema.sql`](file:///c:/Inters%20Project%20Ass/Student-Course-Mang/database/schema.sql) and the SQL assessment queries are located in [`queries.sql`](file:///c:/Inters%20Project%20Ass/Student-Course-Mang/database/queries.sql).
