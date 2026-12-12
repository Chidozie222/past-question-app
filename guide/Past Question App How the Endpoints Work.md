# Past Question App: How the Endpoints Work

This guide shows how the phone app (front end) and the backend talk to each other, screen by screen.

## The big picture

The app never touches the database. For everything, it sends a request to an endpoint on the backend, and the backend does the work and replies.

- **Phone app (Expo and React Native)**: shows screens, shows the countdown timer, draws the charts, and stores the login tokens.
- **Backend (Node.js on Vercel)**: checks who is calling, applies the rules, marks exams, and talks to everything else.
- **MongoDB**: stores users, courses, papers, questions, attempts, and resources.
- **Cloudinary**: stores the library PDFs.
- **AI (Groq or Gemini)**: marks theory answers.
- **Nodemailer**: sends password reset emails.

Every request follows the same path: app, then backend, then (database, AI, or email), then back through the backend to the app.

## Rules every call follows

1. **Logged in or not**: Register, login, refresh, and password reset are public. Everything else needs the access token, which the app attaches to every request.
2. **Role check**: Endpoints starting with /admin only work for admins. A student calling them is rejected.
3. **The server decides, the app displays**: Scores, the exam end time, and correct answers are decided by the server. The app never marks anything itself, and in exam mode the server never sends correct answers to the phone.

## How login works

- Login gives the app two tokens. The access token is short-lived (about 15 minutes) and is sent with every request. The refresh token lasts about 30 days and is only used to get a new access token.
- When the access token expires, the server replies 'not authorized'. The app quietly calls the refresh endpoint, gets new tokens, and repeats the failed request. The student never notices.
- Logout deletes the refresh token on the server, so that device can't stay logged in.

## Screen by screen

For each screen: what the student does, what the app calls, what the server does, and what comes back.

### Register

- Student: fills in name, email, and password.
- App calls: `POST /auth/register`
- Server: checks the email isn't taken, scrambles (hashes) the password, and saves the user as a student.
- Comes back: the user and both tokens. The app stores the tokens and opens Home.

### Login

- App calls: `POST /auth/login` with email and password.
- Server: compares the password with the saved hash.
- Comes back: the user (including role) and both tokens, or an error for wrong details.

### Staying logged in and logging out

- `POST /auth/refresh`: the app sends the refresh token, and the server checks it and returns new tokens (the old refresh token is replaced).
- `POST /auth/logout`: the server deletes the refresh token, and the app clears its saved tokens.

### Forgot and reset password

- `POST /auth/forgot-password`: the app sends the email. The server creates a one-time token that expires in about an hour and emails it using Nodemailer. It always replies 'if that email exists, we sent a link', so nobody can use it to find out who has an account.
- `POST /auth/reset-password`: the app sends the token and the new password. The server checks the token is valid and unused, saves the new password, and logs the user out of all devices.
- **Decision needed**: a link in an email can't easily open a phone app. The simplest MVP fix is to email a 6-digit code that the student types into the app instead of clicking a link.

### Home

- The app calls `GET /users/me` to get the name and role. The role decides whether admin options show.

### Courses screen

- `GET /courses`: returns the list of courses (code, title, number of papers).
- When a student taps a course, `GET /courses/:id/papers` returns its papers. Each paper is one past exam from one year, so the year chips come from this.

### Starting practice

- Student: picks a course and year, chooses study or exam mode, and taps Start.
- App calls: `POST /attempts` with the paper and the mode.
- Server: creates an attempt record. In exam mode it also saves the start time and works out the end time (start plus the paper's duration).
- Comes back: the attempt ID, and in exam mode the end time. The app counts down to that time, but the server's end time is the real deadline.

### Getting the questions

- App calls: `GET /attempts/:id/questions`
- Server: returns the paper's questions with their marks. Objective questions include the options, but not which one is correct.

### Study mode: instant feedback

- Student: taps an option, or finishes a theory answer.
- App calls: `POST /attempts/:id/check` with the question and the student's answer.
- Server: for objective questions, replies with right or wrong, the correct option, and the explanation. For theory questions, it replies with the model answer and AI feedback. Study mode never counts toward grades.
- Watch out: theory feedback uses an AI call each time, and free AI tiers have daily limits.

### Exam mode: answering

- Student: answers questions and moves back and forth while the timer counts down.
- App calls: `POST /attempts/:id/answers` each time an answer changes (this doubles as autosave).
- Server: saves the answer, but refuses it if the end time has passed.
- Comes back: just 'saved'. There is no feedback in exam mode.

### Exam mode: submitting

- Student: taps Submit and confirms, or the timer hits zero.
- App calls: `POST /attempts/:id/submit`
- Server: closes the attempt (it can only be submitted once), marks objective questions by matching answers, gives blank theory answers zero, sends each theory answer with its model answer to the AI to get a score and feedback (capped at that question's marks), adds everything up, works out the percentage, and saves it.
- If the AI is slow or limited, the attempt is saved as 'marking' and finishes on a retry.
- If the student never taps submit (app closed, phone dead), the server notices the end time has passed the next time it sees the attempt and submits it automatically.

### Result screen

- The app calls `GET /attempts/:id` every few seconds until the status is done, and shows 'marking in progress' meanwhile.
- Then `GET /attempts/:id/result` returns the percentage, total marks, objective and theory marks, each question's mark, the correct answers, and the AI feedback labeled AI-estimated.

### Progress screen

- `GET /progress/summary?courseId=`: the server looks at only the student's exam attempts for that course and returns the numbers behind the graphs: scores over time, average per year, and the course average.
- `GET /attempts/me?courseId=&year=`: returns the history list.

### Library screen

- `GET /resources?courseId=&type=&q=`: returns resources, filtered by course and type and searched by title. Only logged-in users can call it.
- `GET /resources/:id`: returns one resource. For a PDF, that's a Cloudinary link the app opens in a viewer. For video and audio, it's a link that opens in the browser or player.

### Profile screen

- `GET /users/me` for the name, email, and role.
- `GET /progress/summary` for the stats at the top.
- `PATCH /users/me/password` for Change password (new endpoint).
- Log out uses `POST /auth/logout`.

### Admin screens (not designed yet)

- Content: `POST /admin/courses`, `POST /admin/papers`, `POST /admin/questions`, `PUT` and `DELETE /admin/questions/:id`, and `POST /admin/questions/import`.
- Resources: the admin app first asks the backend for permission to upload (`POST /admin/uploads/sign`, a new endpoint), uploads the PDF straight to Cloudinary, then calls `POST /admin/resources` with the resulting link. `DELETE /admin/resources/:id` removes one.

## Which screen calls which endpoints

| Screen | Endpoints |
| --- | --- |
| Register, Login | `/auth/register`, `/auth/login` |
| Reset password | `/auth/forgot-password`, `/auth/reset-password` |
| Home | `/users/me` |
| Courses | `/courses`, `/courses/:id/papers` |
| Study mode | `/attempts`, `/attempts/:id/questions`, `/attempts/:id/check` |
| Exam mode | `/attempts`, `/attempts/:id/questions`, `/attempts/:id/answers`, `/attempts/:id/submit` |
| Result | `/attempts/:id`, `/attempts/:id/result` |
| Progress | `/progress/summary`, `/attempts/me` |
| Library | `/resources`, `/resources/:id` |
| Profile | `/users/me`, `/progress/summary`, `/users/me/password`, `/auth/logout` |
| Any screen | `/auth/refresh` (automatic) |

## Endpoints to add to the earlier list

- `PATCH /users/me/password`: change password while logged in.
- `PATCH /users/me`: edit the name (optional).
- `POST /admin/uploads/sign`: permission to upload a file to Cloudinary.

## Suggested build order

1. Auth endpoints and the login and register screens.
2. Courses, papers, and questions, with a few sample questions added by a seed script.
3. Attempts and study mode, the simplest full flow.
4. Exam mode, submit, and objective marking.
5. Theory marking with AI, and the result screen.
6. Progress graphs.
7. Library.
8. Admin screens.

Each step ends with something you can try on your phone, so you always have a working app.
