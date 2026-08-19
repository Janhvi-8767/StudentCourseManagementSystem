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

Open your terminal, navigate to the `backend/` directory, and run the following:

#### On Windows (PowerShell):
If your default Java version is Java 8 JRE and you encounter a compiler missing error, run:
```powershell
# Set JAVA_HOME to a JDK path (adjust if your JDK is installed elsewhere)
$env:JAVA_HOME="C:\Program Files\Java\jdk1.8.0_202"
mvn spring-boot:run
```
Otherwise, simply run:
```bash
mvn spring-boot:run
```

The backend server will start running on **`http://localhost:8080`**.

#### H2 Database Console
You can access the in-memory database graphical console at:
- **URL:** [http://localhost:8080/h2-console](http://localhost:8080/h2-console)
- **JDBC URL:** `jdbc:h2:mem:student_course_db`
- **Username:** `sa`
- **Password:** *(leave empty)*

---

### 2. Run the React Frontend

Open a new terminal window, navigate to the `frontend/` directory, and run:

```bash
# Install Node dependencies
npm install

# Start the local Vite development server
npm run dev
```

The frontend application will start running on **`http://localhost:5173`** (or the port shown in your terminal). Open this address in your browser.

---

## Role-Based Logins (Testing Credentials)

No default users are created initially (database is blank at start). 
1. Open the application at `http://localhost:5173/register`.
2. Select **Administrator** as the role, enter your details, and click **Create Account**. 
3. Register a second account with the **Student** role.
4. Go to `http://localhost:5173/login` to sign in. 
   - **Administrators** are redirected to the Course Management Control Panel to **Add, Edit, and Delete** courses.
   - **Students** are redirected to the Study Dashboard to search courses by instructor name, **View Details**, and **Enroll** in courses.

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
5. Restart the backend application. Spring Boot will automatically create the tables on start.

---

## SQL Queries Deliverable
The schema DDL is located in [`schema.sql`](file:///c:/Inters%20Proj%20Ass/StudentCourseMangSys/schema.sql) and the SQL assessment queries are located in [`queries.sql`](file:///c:/Inters%20Proj%20Ass/StudentCourseMangSys/queries.sql) in the project root.
