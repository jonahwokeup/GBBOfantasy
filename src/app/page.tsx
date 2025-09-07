import Link from 'next/link'
import { Trophy, Users, Calendar, Award } from 'lucide-react'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            GBBO Fantasy League
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Draft your bakers, track their progress, and compete for the ultimate 
            Great British Bake Off fantasy championship! Just enter your invite code to get started.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
          <div className="bg-white rounded-lg shadow-md p-6 text-center">
            <Users className="h-12 w-12 text-indigo-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">3-Player League</h3>
            <p className="text-gray-600">
              Perfect for small groups of friends and family
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6 text-center">
            <Trophy className="h-12 w-12 text-yellow-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Draft & Compete</h3>
            <p className="text-gray-600">
              Snake draft all bakers, then watch the points roll in
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6 text-center">
            <Calendar className="h-12 w-12 text-green-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Weekly Scoring</h3>
            <p className="text-gray-600">
              Star Baker, handshakes, technical wins, and eliminations
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6 text-center">
            <Award className="h-12 w-12 text-purple-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Live Standings</h3>
            <p className="text-gray-600">
              Real-time leaderboards and detailed statistics
            </p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-8 mb-16">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
            How It Works
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-indigo-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-indigo-600">1</span>
              </div>
              <h3 className="text-lg font-semibold mb-2">Draft</h3>
              <p className="text-gray-600">
                Admin runs a snake draft to assign all bakers to the 3 teams
              </p>
            </div>
            <div className="text-center">
              <div className="bg-indigo-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-indigo-600">2</span>
              </div>
              <h3 className="text-lg font-semibold mb-2">Score</h3>
              <p className="text-gray-600">
                Admin records weekly events and points are calculated automatically
              </p>
            </div>
            <div className="text-center">
              <div className="bg-indigo-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-indigo-600">3</span>
              </div>
              <h3 className="text-lg font-semibold mb-2">Compete</h3>
              <p className="text-gray-600">
                Watch your team climb the leaderboard as the season progresses
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-8 mb-16">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
            Scoring Rules
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="flex items-center space-x-3">
              <div className="bg-yellow-100 rounded-full p-2">
                <Trophy className="h-5 w-5 text-yellow-600" />
              </div>
              <div>
                <p className="font-semibold">Star Baker</p>
                <p className="text-sm text-gray-600">+5 points</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="bg-blue-100 rounded-full p-2">
                <Award className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="font-semibold">Handshake</p>
                <p className="text-sm text-gray-600">+7 points</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="bg-green-100 rounded-full p-2">
                <span className="text-green-600 font-bold">✓</span>
              </div>
              <div>
                <p className="font-semibold">Winning Technical</p>
                <p className="text-sm text-gray-600">+2 points</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="bg-red-100 rounded-full p-2">
                <span className="text-red-600 font-bold">✗</span>
              </div>
              <div>
                <p className="font-semibold">Losing Technical</p>
                <p className="text-sm text-gray-600">-2 points</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="bg-gray-100 rounded-full p-2">
                <span className="text-gray-600 font-bold">#</span>
              </div>
              <div>
                <p className="font-semibold">Episode Eliminated</p>
                <p className="text-sm text-gray-600">Episode # points</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="bg-purple-100 rounded-full p-2">
                <Trophy className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <p className="font-semibold">Overall Winner</p>
                <p className="text-sm text-gray-600">+15 points</p>
              </div>
            </div>
          </div>
        </div>

        <div className="text-center">
          <Link
            href="/auth/signin"
            className="inline-flex items-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 transition-colors duration-200"
          >
            Get Started
          </Link>
        </div>
      </div>
    </div>
  )
}