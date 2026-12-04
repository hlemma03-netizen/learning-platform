# Englishly Frontend

This is the frontend for Englishly, an English learning platform. It is built with React, TypeScript, and Vite.

The application includes public pages, login and registration, and separate features for students, teachers, and administrators. It connects to a FastAPI backend.

## Technologies

- React 19
- TypeScript 6
- Vite 8
- React Router 8
- TanStack Query
- Axios
- Tailwind CSS 4
- React Hook Form
- Zod
- Vitest
- React Testing Library
- ESLint

## Project structure

The frontend source code is organized into the following folders:

```text
frontend/
  public/
  src/
    app/
      config/
      guards/
      layouts/
      providers/
      router.tsx
    components/
      ui/
    features/
      admin/
      auth/
      courses/
      enrollment/
      lessons/
      profile/
      progress/
      quiz/
      teacher/
    lib/
      api/
      query/
    pages/
    test/
    App.tsx
    main.tsx
    index.css
  .env.example
  eslint.config.js
  package.json
  package-lock.json
  tsconfig.json
  vite.config.ts
  vitest.config.ts
```

The app folder contains routing, configuration, layouts, and route protection.

The components folder contains shared UI components.

The features folder contains the main application features. Each feature has its own pages, API functions, types, and tests where needed.

The lib folder contains shared API and query utilities.

The test folder contains test setup, reusable test utilities, API mocks, and test data.

## Requirements

Before running the frontend, install:

- Node.js 22.22 or newer
- npm

React Router 8 requires a compatible Node.js version.

## Installation

Open a terminal and run:

```bash
cd frontend
npm ci
cp .env.example .env
npm run dev
```

If you are using Windows PowerShell, replace the copy command with:

```powershell
Copy-Item .env.example .env
```

The development server will show the local address where the application is running.

## Available commands

Run these commands from the frontend folder.

```bash
npm run dev
```

Starts the development server.

```bash
npm run build
```

Checks TypeScript and creates the production build.

```bash
npm run typecheck
```

Runs the TypeScript checks.

```bash
npm run lint
```

Checks the code with ESLint.

```bash
npm test
```

Starts Vitest in watch mode.

```bash
npm run test:run
```

Runs all tests once.

```bash
npm run audit
```

Checks dependencies for known security vulnerabilities.

```bash
npm run preview
```

Starts a local server to preview the production build.

## Environment configuration

Create a `.env` file in the frontend folder using `.env.example`.

The frontend uses this variable:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api/v1
```

This is the address of the local backend API.

The application reads and validates this value in `src/app/config/index.ts`.

The URL must use HTTP or HTTPS and must not contain a query string or hash fragment.

In development, the application uses the local backend URL if the variable is not provided.

In production, the variable must be configured before building the application.

Vite includes variables beginning with `VITE_` in the browser bundle. Never put passwords, API secrets, or other private credentials in frontend environment files.

The `.env` file is ignored by Git. The `.env.example` file is safe to share.

## Authentication

The frontend supports login, registration, session management, and protected routes.

Access tokens are kept in memory. The frontend is designed to use an HttpOnly cookie for refresh tokens.

The Axios client uses `withCredentials: true` so that cookies can be sent with API requests.

For a production deployment:

- Use an HTTPS API URL.
- Configure the backend CORS settings with the exact frontend origin.
- Enable secure cookies.
- Configure the cookie SameSite setting according to the frontend and backend domains.
- Make sure the backend accepts requests from the frontend origin.

The frontend also supports logout and password changes.

The password policy is 12 to 256 characters.

## Pages and user roles

The application has public pages and protected pages.

Public pages:

- `/` - Home page
- `/login` - Login
- `/register` - Registration

Authenticated pages:

- `/app/dashboard`
- `/app/profile`

Student pages:

- `/app/student/catalog`
- `/app/student/my-learning`
- `/app/student/courses/:courseId`
- Student lesson and quiz pages
- Quiz attempts and results

Teacher pages:

- `/app/teacher/courses`
- `/app/teacher/courses/:courseId`
- Lesson editor
- Quiz builder
- Quiz attempt review

Admin pages:

- `/app/admin`
- `/app/admin/users`
- `/app/admin/users/:userId`
- `/app/admin/courses`
- `/app/admin/courses/:courseId`
- `/app/admin/activity`

The route guards check whether a user is logged in and whether the user has the required role.

The backend is still responsible for enforcing permissions on API requests.

## Student features

Students can:

1. Create an account and log in.
2. Browse available English courses.
3. Search courses by title or description.
4. Filter courses by category and CEFR level.
5. View course details.
6. Enroll in courses.
7. Access enrolled courses and published lessons.
8. Take quizzes and view their results.
9. Review their learning progress.

The dashboard displays information from the backend APIs. It does not create fake course or progress statistics when data is unavailable.

The course catalog supports categories such as:

- Beginner English
- Everyday English and Conversation
- Grammar
- Vocabulary
- Listening
- Speaking and Pronunciation
- Reading Comprehension
- Writing
- Business English
- Academic English
- IELTS Preparation

These categories are derived from course descriptions in `src/features/courses/englishCourseMeta.ts`.

## Teacher features

Teachers can:

- View their courses.
- Create and manage courses.
- Edit course information.
- Add and edit lessons.
- Create quizzes.
- Manage quiz questions and answers.
- Review student quiz attempts.
- Grade short-answer questions.

## Admin features

Administrators can:

- View the admin dashboard.
- Manage users.
- Change user roles and account status.
- View and manage courses.
- Publish courses.
- View platform activity.
- Review course and quiz information.

There is no public teacher or administrator registration.

New users register as students. An administrator can change a user's role through User Management.

The backend checks user permissions on every protected request.

## Demo data

A new database does not contain demo courses by default.

The backend repository includes a development seeder that can create sample English courses, lessons, and quizzes.

From the repository root, a developer can run:

```bash
python -m app.dev_seed --teacher-email english.teacher@example.com
```

This command is intended for development environments. It should not be used as part of production startup.

The seeder does not delete existing data and asks for the teacher password.

## API organization

The frontend API functions are separated by feature.

- `authApi.ts` handles authentication and profile requests.
- `courseApi.ts` handles course requests.
- `lessonApi.ts` handles lesson requests.
- `enrollmentApi.ts` handles enrollment requests.
- `progressApi.ts` handles progress requests.
- `quizApi.ts` handles quiz requests.
- `adminApi.ts` handles administrator requests.
- `teacherApi.ts` handles teacher requests.

Shared API utilities are located in `src/lib/api/`.

The application also uses shared query keys and a QueryClient in `src/lib/query/`.

Assignments, certificates, course reviews, and notifications are not currently implemented in the frontend.

## Backend compatibility

The frontend was developed and tested with a local version of the backend. It has not yet been fully tested with the backend currently in this repository.

There are a few differences between the frontend and the current backend API.

Authentication refresh:

The frontend expects the refresh token to be sent through an HttpOnly cookie. The current backend expects a refresh token in the request body and returns it in the response body.

Logout:

The frontend calls `POST /auth/logout`, but this endpoint is not currently available in the backend.

Student quiz details:

The frontend requests `GET /quizzes/student/{quiz_id}`, but this endpoint is not currently available in the backend.

These differences need to be resolved before all frontend features can work correctly with the current backend. In particular, session refresh, logout, and some quiz workflows need further integration work.

The frontend tests use mocked API responses. Passing those tests does not mean that every feature has been tested against the current backend.

This contribution contains frontend files only. No backend code or database changes are included.

## Testing

The project uses Vitest and React Testing Library.

Tests cover:

- Application routing and route protection
- Login and registration
- Authentication and session handling
- Form validation
- Course browsing and enrollment
- Lessons and learning progress
- Quizzes and timers
- Teacher features
- Administrator features
- API errors and authentication interceptors

Run the checks from the frontend folder:

```bash
npm run lint
npm run typecheck
npm run test:run
npm run build
npm run audit
```

The tests use API mocks and do not require a running backend.

## Known limitations

- Browser automation and visual testing have not been added.
- There is no separate global page for all lessons, quizzes, or progress.
- Assignment, certificate, review, and notification pages are not implemented.
- The account deactivation API wrapper does not have a user interface.
- Admin pagination is handled locally by the frontend.
- An unused NotFoundPage file remains under `src/app/router/`. The active page is under `src/pages/`.
- Some unused starter assets remain in the project.
- The production build reports dynamic import warnings because some pages are imported both dynamically and statically.
- A production web server must redirect unknown application routes to `index.html`.
- Development requires a running backend for real application workflows. Only the automated tests use API mocks.

## Sharing the frontend

The frontend can be shared as the `frontend/` folder.

Include the source code, public assets, tests, configuration files, `package.json`, `package-lock.json`, and `.env.example`.

Do not include:

- `.env`
- `node_modules/`
- `dist/`
- Local logs
- Editor or cache files

The main repository CI configuration is outside the frontend folder. Backend setup and database instructions are documented in the root README.

To run the frontend in another environment, install the dependencies, configure the API URL, and run the available checks before starting development.