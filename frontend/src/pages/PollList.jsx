import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Plus, BarChart3, Clock, User } from 'lucide-react'
import axios from 'axios'
import { useAuth } from '@/contexts/AuthContext'

const PollList = () => {
  const [polls, setPolls] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [filter, setFilter] = useState('all') // 'all' or 'my'
  const { user } = useAuth()

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search)
      setPage(1) // Reset to page 1 on search change
    }, 500)
    return () => clearTimeout(timer)
  }, [search])

  useEffect(() => {
    fetchPolls()
  }, [page, debouncedSearch, filter, user])

  const fetchPolls = async () => {
    setLoading(true)
    try {
      let url = `/api/polls?page=${page}&limit=9`
      if (debouncedSearch) {
        url += `&search=${encodeURIComponent(debouncedSearch)}`
      }
      if (filter === 'my' && user) {
        url += `&creator=${user.id}`
      }

      const response = await axios.get(url)

      if (response.data.polls) {
        setPolls(response.data.polls)
        setTotalPages(response.data.totalPages)
      } else {
        // Fallback for old API response structure if server not updated yet
        setPolls(response.data)
      }
    } catch (error) {
      setError('Failed to fetch polls')
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getTotalVotes = (poll) => {
    return poll.options.reduce((total, option) => total + option.votes, 0)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading polls...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 space-y-4 sm:space-y-0">
          <div className="animate-fade-in">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
              Community Polls
            </h1>
            <p className="text-gray-600 text-lg">Browse and participate in engaging polls</p>
          </div>
          <div className="flex gap-2">
            {user && (
              <Link to="/profile">
                <Button variant="outline" className="hidden sm:flex">
                  <User className="h-4 w-4 mr-2" />
                  My Profile
                </Button>
              </Link>
            )}
            <Link to="/create-poll">
              <Button className="hover-lift gradient-bg text-white shadow-lg">
                <Plus className="h-4 w-4 mr-2" />
                Create Poll
              </Button>
            </Link>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="mb-8 space-y-4 sm:space-y-0 sm:flex sm:items-center sm:justify-between">
          <div className="relative max-w-md w-full">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input
              type="text"
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              placeholder="Search polls..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {user && (
            <div className="flex space-x-2 bg-gray-100 p-1 rounded-lg">
              <button
                onClick={() => { setFilter('all'); setPage(1); }}
                className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${filter === 'all'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
                  }`}
              >
                All Polls
              </button>
              <button
                onClick={() => { setFilter('my'); setPage(1); }}
                className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${filter === 'my'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
                  }`}
              >
                My Polls
              </button>
            </div>
          )}
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">
            {error}
          </div>
        )}

        {polls.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <BarChart3 className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No polls yet</h3>
              <p className="text-gray-600 mb-6">Be the first to create a poll!</p>
              <Link to="/create-poll">
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Your First Poll
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {polls.map((poll, index) => (
              <Card
                key={poll._id}
                className="hover-lift border-0 shadow-lg hover:shadow-xl transition-all duration-300 animate-slide-up flex flex-col"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <CardHeader className="pb-3">
                  <div className="flex justify-between items-start gap-2">
                    <CardTitle className="text-lg line-clamp-2 font-semibold text-gray-900 leading-snug">
                      {poll.question}
                    </CardTitle>
                    {!poll.isOpen && (
                      <span className="shrink-0 bg-red-100 text-red-800 text-xs px-2 py-0.5 rounded-full font-bold">
                        CLOSED
                      </span>
                    )}
                  </div>
                  <CardDescription className="flex items-center justify-between text-sm mt-1">
                    <div className="flex items-center space-x-3">
                      <span className="flex items-center text-blue-600">
                        <User className="h-3 w-3 mr-1" />
                        {poll.createdBy?.name || 'Anonymous'}
                      </span>
                    </div>
                    <span className="flex items-center text-gray-500">
                      <Clock className="h-3 w-3 mr-1" />
                      {formatDate(poll.createdAt)}
                    </span>
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-0 flex-1 flex flex-col">
                  <div className="space-y-3 mb-4 flex-1">
                    <div className="flex items-center justify-between text-sm">
                      <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs font-medium">
                        {poll.options.length} options
                      </span>
                      <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-medium flex items-center">
                        <BarChart3 className="h-3 w-3 mr-1" />
                        {getTotalVotes(poll)} votes
                      </span>
                    </div>
                    <div className="space-y-2">
                      {poll.options.slice(0, 3).map((option, index) => (
                        <div key={index} className="flex justify-between items-center text-sm p-2 bg-gray-50 rounded-lg">
                          <span className="truncate font-medium text-gray-700">{option.text}</span>
                          <span className="bg-white px-2 py-1 rounded text-xs font-semibold text-gray-600 shadow-sm">
                            {option.votes}
                          </span>
                        </div>
                      ))}
                      {poll.options.length > 3 && (
                        <div className="text-center text-sm text-gray-500 font-medium py-2">
                          +{poll.options.length - 3} more options
                        </div>
                      )}
                    </div>
                  </div>
                  <Link to={`/poll/${poll._id}`} className="mt-auto">
                    <Button className="w-full gradient-bg text-white shadow-md hover:shadow-lg transition-all duration-300">
                      View Poll
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-12 flex justify-center items-center space-x-4">
            <Button
              variant="outline"
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1 || loading}
            >
              Previous
            </Button>
            <span className="text-sm text-gray-600 font-medium">
              Page {page} of {totalPages}
            </span>
            <Button
              variant="outline"
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page === totalPages || loading}
            >
              Next
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}

export default PollList
