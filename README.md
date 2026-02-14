# Hangman Game

A full-stack Hangman word guessing game built with Next.js, React, Tailwind CSS, and MongoDB.

## Features

- **User Authentication**: Sign up and login functionality with secure password hashing
- **Multiple Difficulty Levels**: Easy (10 attempts), Medium (8 attempts), Hard (6 attempts)
- **Score System**: Earn points based on difficulty, remaining attempts, and word length
- **Global Leaderboard**: Compete with other players worldwide
- **Game History**: Track your past games and personal statistics
- **Interactive UI**: Canvas-drawn hangman figure and on-screen keyboard
- **Responsive Design**: Works on desktop and mobile devices

## Tech Stack

- **Frontend**: Next.js 14, React 18, Tailwind CSS
- **Backend**: Next.js API Routes (Serverless Functions)
- **Database**: MongoDB Atlas
- **Authentication**: JWT with jose library
- **Password Hashing**: bcryptjs
- **Deployment**: Vercel

## Getting Started

### Prerequisites

- Node.js 18+ installed
- MongoDB Atlas account (free tier available)
- Vercel account (for deployment)

### 1. Clone and Install

```bash
cd hangman-game
npm install
```

### 2. Set Up MongoDB Atlas

1. Go to [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a free cluster
3. Create a database user with read/write permissions
4. Get your connection string (click "Connect" > "Connect your application")
5. Allow access from anywhere (Network Access > Add IP Address > Allow Access from Anywhere)

### 3. Configure Environment Variables

Create a `.env.local` file in the root directory:

```env
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/hangman?retryWrites=true&w=majority
JWT_SECRET=your-super-secret-jwt-key-generate-a-random-string
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Replace:
- `<username>` - Your MongoDB database username
- `<password>` - Your MongoDB database password
- `<cluster>` - Your cluster name (e.g., cluster0.abc123)

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Deployment to Vercel

### 1. Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/yourusername/hangman-game.git
git push -u origin main
```

### 2. Deploy on Vercel

1. Go to [Vercel](https://vercel.com)
2. Click "New Project"
3. Import your GitHub repository
4. Add environment variables:
   - `MONGODB_URI` - Your MongoDB connection string
   - `JWT_SECRET` - A secure random string for JWT signing
5. Click "Deploy"

### 3. Update Environment

After deployment, update `NEXT_PUBLIC_APP_URL` in Vercel to your production URL.

## Project Structure

```
hangman-game/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   │   ├── login/route.ts
│   │   │   │   ├── logout/route.ts
│   │   │   │   ├── session/route.ts
│   │   │   │   └── signup/route.ts
│   │   │   ├── game/
│   │   │   │   ├── guess/route.ts
│   │   │   │   ├── history/route.ts
│   │   │   │   └── start/route.ts
│   │   │   └── leaderboard/route.ts
│   │   ├── game/page.tsx
│   │   ├── history/page.tsx
│   │   ├── leaderboard/page.tsx
│   │   ├── login/page.tsx
│   │   ├── signup/page.tsx
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   ├── DifficultySelect.tsx
│   │   ├── GameStatus.tsx
│   │   ├── HangmanCanvas.tsx
│   │   ├── Keyboard.tsx
│   │   ├── Navbar.tsx
│   │   └── WordDisplay.tsx
│   ├── lib/
│   │   ├── auth.ts
│   │   ├── mongodb.ts
│   │   └── words.ts
│   └── types/
│       └── index.ts
├── .env.example
├── .env.local (create this)
├── next.config.js
├── package.json
├── postcss.config.js
├── tailwind.config.js
└── tsconfig.json
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/signup | Create new account |
| POST | /api/auth/login | Login to account |
| POST | /api/auth/logout | Logout |
| GET | /api/auth/session | Get current session |
| POST | /api/game/start | Start a new game |
| POST | /api/game/guess | Make a letter guess |
| GET | /api/game/history | Get user's game history |
| GET | /api/leaderboard | Get global leaderboard |

## Game Rules

1. A random word is chosen based on difficulty level
2. You have limited attempts to guess the word letter by letter
3. Correct guesses reveal the letter(s) in the word
4. Wrong guesses reduce remaining attempts and draw the hangman
5. Win by guessing all letters before running out of attempts
6. Score is calculated based on: difficulty × (attempts bonus + word length bonus)

## License

MIT License - feel free to use this project for learning or as a base for your own games!
