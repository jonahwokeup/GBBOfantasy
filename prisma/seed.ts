import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const DEFAULT_RULES = [
  { code: 'STAR_BAKER',      label: 'Star Baker',         points: 5 },
  { code: 'HANDSHAKE',       label: 'Handshake',          points: 7 },
  { code: 'TECH_WIN',        label: 'Winning Technical',  points: 2 },
  { code: 'TECH_LOSS',       label: 'Losing Technical',   points: -2 },
  { code: 'ELIMINATED',      label: 'Episode Eliminated', points: 0, notes: 'Use Ep # as overridePoints' },
  { code: 'OVERALL_WINNER',  label: 'Overall Winner',     points: 15 },
]

// Series 16 (2025) contestants from the official GBBO website
const CONTESTANTS = [
  'Aaron', 'Hassan', 'Iain', 'Jasmine', 'Jessika', 'Leighton',
  'Lesley', 'Nadia', 'Nataliia', 'Pui Man', 'Toby', 'Tom'
]

async function main() {
  console.log('🌱 Seeding database...')

  // Create league
  const league = await prisma.league.create({
    data: {
      name: `GBBO Season ${new Date().getFullYear()}`,
      seasonYear: new Date().getFullYear(),
    }
  })

  console.log('✅ Created league:', league.name)

  // Create scoring rules
  for (const rule of DEFAULT_RULES) {
    await prisma.scoringRule.upsert({
      where: { code: rule.code },
      update: {},
      create: {
        ...rule,
        leagueId: league.id,
      }
    })
  }

  console.log('✅ Created scoring rules')

  // Create users
  const users = await Promise.all([
    prisma.user.create({
      data: {
        name: 'Jonah',
        email: 'jonah@example.com',
        inviteCode: 'admin123',
        role: 'ADMIN',
        leagueId: league.id,
      }
    }),
    prisma.user.create({
      data: {
        name: 'Leigh',
        email: 'leigh@example.com',
        inviteCode: 'player1',
        role: 'PLAYER',
        leagueId: league.id,
      }
    }),
    prisma.user.create({
      data: {
        name: 'Sarah',
        email: 'sarah@example.com',
        inviteCode: 'player2',
        role: 'PLAYER',
        leagueId: league.id,
      }
    })
  ])

  console.log('✅ Created users')

  // Create teams
  const teams = await Promise.all(
    users.map(user =>
      prisma.team.create({
        data: {
          name: `Team ${user.name}`,
          coachId: user.id,
          leagueId: league.id,
        }
      })
    )
  )

  console.log('✅ Created teams')

  // Create contestants
  const contestants = await Promise.all(
    CONTESTANTS.map(name =>
      prisma.contestant.create({
        data: {
          name,
          leagueId: league.id,
        }
      })
    )
  )

  console.log('✅ Created contestants')

  // Create episodes
  const episodes = await Promise.all(
    Array.from({ length: 10 }, (_, i) =>
      prisma.episode.create({
        data: {
          number: i + 1,
          leagueId: league.id,
          isFinale: i === 9, // Episode 10 is the finale
        }
      })
    )
  )

  console.log('✅ Created episodes')

  console.log('🎉 Seeding completed!')
  console.log('\n📋 Login credentials:')
  console.log('Admin: jonah@example.com / admin123')
  console.log('Player 1: leigh@example.com / player1')
  console.log('Player 2: sarah@example.com / player2')
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
