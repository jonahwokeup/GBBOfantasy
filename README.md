# GBBO Fantasy League

A fantasy league web app for The Great British Bake Off, built with Next.js 14, TypeScript, Prisma, and Tailwind CSS.

## Features

- **3-Player League**: Perfect for small groups of friends and family
- **Snake Draft**: Admin runs a snake draft to assign all bakers to teams
- **Automatic Scoring**: Admin records weekly events and points are calculated automatically
- **Live Standings**: Real-time leaderboards and detailed statistics
- **Episode Management**: Track Star Baker, handshakes, technical wins/losses, eliminations, and the overall winner

## Tech Stack

- **Framework**: Next.js 14 (App Router) + TypeScript
- **UI**: Tailwind CSS
- **Database**: Prisma with SQLite (local) / PostgreSQL (production)
- **Authentication**: NextAuth.js with email + invite code
- **State Management**: React Query + Server Actions
- **Testing**: Vitest

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or pnpm

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd gbbo-fantasy
```

2. Install dependencies:
```bash
npm install
# or
pnpm install
```

3. Set up environment variables:
```bash
cp env.example .env
```

Edit `.env` with your configuration:
```env
# Database
DATABASE_URL="file:./dev.db"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key-here"

# Admin invite codes (comma-separated)
ADMIN_INVITE_CODES="admin123,admin456"

# Player invite codes (comma-separated)
PLAYER_INVITE_CODES="player1,player2,player3"
```

4. Set up the database:
```bash
npm run db:migrate
npm run db:seed
```

5. Start the development server:
```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Default Login Credentials

After seeding, you can log in with just the invite code:

- **Admin**: `admin123`
- **Player 1**: `player1`
- **Player 2**: `player2`

## Scoring Rules

- **Star Baker**: +5 points
- **Handshake**: +7 points
- **Winning Technical**: +2 points
- **Losing Technical**: -2 points
- **Episode Eliminated**: Episode number points (e.g., eliminated in Episode 3 = +3 points)
- **Overall Winner**: +15 points

## How It Works

1. **Draft**: Admin runs a snake draft to assign all contestants to the 3 teams
2. **Scoring**: Admin records weekly events and points are calculated automatically
3. **Competition**: Watch your team climb the leaderboard as the season progresses

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm test` - Run tests
- `npm run db:migrate` - Run database migrations
- `npm run db:seed` - Seed the database
- `npm run db:reset` - Reset the database
- `npm run db:studio` - Open Prisma Studio

## Deployment

### Option 1: Vercel (Recommended - Free & Easy)

**Step 1: Prepare your code**
```bash
# Make sure everything is working locally
npm run build
npm test
```

**Step 2: Push to GitHub**
```bash
git add .
git commit -m "Ready for deployment"
git push origin main
```

**Step 3: Set up production database**
1. Go to [Neon](https://neon.tech/) (free PostgreSQL)
2. Create a new project
3. Copy the connection string (looks like: `postgresql://username:password@host:port/database`)

**Step 4: Deploy to Vercel**
1. Go to [Vercel](https://vercel.com/)
2. Sign up/login with GitHub
3. Click "New Project"
4. Import your GitHub repository
5. Set environment variables in Vercel dashboard:
   - `DATABASE_URL`: Your Neon connection string
   - `NEXTAUTH_URL`: `https://your-app-name.vercel.app`
   - `NEXTAUTH_SECRET`: Generate a random secret (use `openssl rand -base64 32`)
   - `ADMIN_INVITE_CODES`: `admin123`
   - `PLAYER_INVITE_CODES`: `player1,player2`
6. Click "Deploy"

**Step 5: Set up production database**
After deployment, run the database setup:
```bash
# In Vercel dashboard, go to Functions tab and run:
npx prisma migrate deploy
npx prisma db seed
```

### Option 2: Railway

1. Go to [Railway](https://railway.app/)
2. Connect your GitHub repository
3. Add PostgreSQL database service
4. Set environment variables
5. Deploy

### Option 3: Netlify + Supabase

1. Set up [Supabase](https://supabase.com/) database
2. Deploy to [Netlify](https://netlify.com/)
3. Configure environment variables

### Environment Variables for Production

```env
# Database (PostgreSQL for production)
DATABASE_URL="postgresql://username:password@host:port/database"

# NextAuth
NEXTAUTH_URL="https://your-domain.com"
NEXTAUTH_SECRET="your-production-secret-key"

# Invite codes
ADMIN_INVITE_CODES="admin123"
PLAYER_INVITE_CODES="player1,player2"
```

### Database Providers (Free Options)

- **[Neon](https://neon.tech/)** - Best for Vercel, 3GB free
- **[Supabase](https://supabase.com/)** - Full-stack platform, 500MB free
- **[Railway](https://railway.app/)** - Simple deployment, $5 credit
- **[PlanetScale](https://planetscale.com/)** - MySQL alternative, 1GB free

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── admin/             # Admin panel pages
│   ├── api/               # API routes
│   ├── auth/              # Authentication pages
│   └── ...
├── components/            # React components
│   ├── admin/             # Admin-specific components
│   ├── dashboard/         # Dashboard components
│   └── ...
├── lib/                   # Utility functions
│   ├── auth.ts           # NextAuth configuration
│   ├── scoring.ts        # Scoring engine
│   └── ...
└── types/                # TypeScript type definitions
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details.