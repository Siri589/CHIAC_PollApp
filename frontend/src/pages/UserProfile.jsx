import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { User, BarChart2, CheckSquare, TrendingUp, Plus } from 'lucide-react'
import axios from 'axios'
import { useAuth } from '@/contexts/AuthContext'
import PollList from './PollList' // Reusing PollList component logic isn't straightforward as it has its own fetch.
// Actually PollList is self-contained. Let's just render PollList with filter='my' prop? 
// But PollList manages its own state and filter buttons.
// Let's copy the useful parts of PollList or just render a simplified list here.
// Given PollList.jsx has "My Polls" filter built-in, we can just link to it or reuse it if we refactored.
// For now, let's just make a simple list here to avoid refactoring PollList excessively.
// Actually, let's just show stats on top and then a section "My Recent Polls"

const UserProfile = () => {
    const { user } = useAuth()
    const [stats, setStats] = useState({ pollsCreated: 0, votesCast: 0, votesReceived: 0 })
    const [loading, setLoading] = useState(true)
    const navigate = useNavigate()

    useEffect(() => {
        if (user) {
            fetchStats()
        }
    }, [user])

    const fetchStats = async () => {
        try {
            const response = await axios.get(`/api/users/${user.id}/stats`)
            setStats(response.data)
        } catch (error) {
            console.error('Failed to fetch stats', error)
        } finally {
            setLoading(false)
        }
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        )
    }

    return (
        <div className="py-8">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">

                {/* Profile Header */}
                <Card className="mb-8 border-0 shadow-lg bg-gradient-to-r from-blue-600 to-purple-600 text-white">
                    <CardContent className="p-8 flex items-center space-x-6">
                        <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center text-4xl font-bold backdrop-blur-sm">
                            {user.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold">{user.name}</h1>
                            <p className="text-blue-100 text-lg opacity-90">{user.email}</p>
                            <div className="mt-2 flex gap-2">
                                <span className="bg-white/20 px-3 py-1 rounded-full text-xs backdrop-blur-sm">Member since {new Date().getFullYear()}</span>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <Card className="hover-lift border-0 shadow-md">
                        <CardContent className="p-6 flex items-center space-x-4">
                            <div className="p-3 bg-blue-100 text-blue-600 rounded-full">
                                <BarChart2 className="h-6 w-6" />
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-500">Polls Created</p>
                                <h3 className="text-2xl font-bold text-gray-900">{stats.pollsCreated}</h3>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="hover-lift border-0 shadow-md">
                        <CardContent className="p-6 flex items-center space-x-4">
                            <div className="p-3 bg-purple-100 text-purple-600 rounded-full">
                                <CheckSquare className="h-6 w-6" />
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-500">Votes Cast</p>
                                <h3 className="text-2xl font-bold text-gray-900">{stats.votesCast}</h3>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="hover-lift border-0 shadow-md">
                        <CardContent className="p-6 flex items-center space-x-4">
                            <div className="p-3 bg-green-100 text-green-600 rounded-full">
                                <TrendingUp className="h-6 w-6" />
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-500">Votes Received</p>
                                <h3 className="text-2xl font-bold text-gray-900">{stats.votesReceived}</h3>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Action Buttons */}
                <div className="flex justify-between items-center bg-gray-50 p-6 rounded-xl border border-gray-200">
                    <div>
                        <h3 className="text-lg font-bold text-gray-900">Manage Your Polls</h3>
                        <p className="text-gray-500">View, edit, or delete polls you've created</p>
                    </div>

                    <div className="flex gap-4">
                        <Link to="/polls">
                            <Button variant="outline">
                                View All Polls
                            </Button>
                        </Link>
                        <Link to="/create-poll">
                            <Button className="gradient-bg text-white shadow-md">
                                <Plus className="h-4 w-4 mr-2" />
                                Create New Poll
                            </Button>
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default UserProfile
