# Personal Information Manager

A small web app for storing personal details such as ID-style numbers, admission numbers and registration numbers, with the values encrypted in the database.

I built it as a college learning project. **It is not meant for production, so use dummy data only.**

## Features

- Register, log in and log out
- Personal dashboard: you see only your own entries
- Add, edit and delete entries
- Categories (Identity, Education, Banking, Other)
- Search by title and filter by category
- Show/hide values and copy them with one click

## Tech Stack

- **Frontend:** HTML, CSS, JavaScript
- **Backend:** Node.js, Express
- **Database:** SQLite (`better-sqlite3`)
- **Security:** `bcrypt`, `express-session`, Node's `crypto` module

## Security

- Passwords are hashed with bcrypt and never stored as plain text
- Entry values are encrypted with AES-256-GCM
- SQL queries are parameterised to prevent SQL injection
- Input is validated on the server
- Edit and delete check that the entry belongs to the logged-in user
- Session cookies are `httpOnly` and `sameSite=strict`
- Secrets live in a `.env` file that is not committed
- Error responses do not expose internal details

## Limitations

- The server holds the encryption key, so this is not a zero-knowledge vault
- Titles and categories are not encrypted
- Hiding a value only masks it on screen
- Sessions are kept in memory and are lost when the server restarts
- No HTTPS, login rate limiting or password reset

## Getting Started

You need Node.js 22 (tested on 22.13.0) and Git.

1. Clone the project and install the packages:

```
git clone https://github.com/amalr11/personal-info-manager.git
cd personal-info-manager
npm install
```

2. Create a file named `.env` in the project folder:

```
SESSION_SECRET=your_first_random_value
ENCRYPTION_KEY=your_second_random_value
```

Run this command twice to generate the two values:

```
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Keep `ENCRYPTION_KEY` safe. If it changes, saved entries cannot be decrypted.

3. Start the server:

```
node server.js
```

4. Open http://localhost:3000

## Screenshots

### Login

![Login page](screenshots/login.png)

### Dashboard

![Dashboard](screenshots/dashboard.png)

### Values encrypted in the database

![Encrypted values](screenshots/encrypted.png)

## What I Learned

- The difference between hashing and encryption
- Session-based login and protected routes
- Why ownership checks matter, not just login checks
- Keeping secrets out of Git

## Author

Amal R ([@amalr11](https://github.com/amalr11)), MCA student
