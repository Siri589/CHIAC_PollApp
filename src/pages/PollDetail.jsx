import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft, BarChart3, Clock, User, CheckCircle } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import axios from 'axios'

const PollDetail = () => {
  const { id } = useParams()
  const [poll, setPoll] = useState(null)
  const [selectedOption, setSelectedOption] = useState('')
  const [hasVoted, setHasVoted] = useState(false)
  const [loading, setLoading] = useState(true)
  const [voting, setVoting] = useState(false)
  const [error, setError] = useState('')
  const { user } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    fetchPoll()
  }, [id])

  const fetchPoll = async () => {
    try {
      const response = await axios.get(`/api/polls/${id}`)
      setPoll(response.data)
      
      // Check if user has already voted
      if (user) {
        const voteResponse = await axios.get(`/api/polls/${id}/vote-status`)
        setHasVoted(voteResponse.data.hasVoted)
        if (voteResponse.data.hasVoted) {
          setSelectedOption(voteResponse.data.votedOption)
        }
      }
    } catch (error) {
      setError('Failed to fetch poll')
    } finally {
      setLoading(false)
    }
  }

  const handleVote = async () => {
    if (!selectedOption) {
      setError('Please select an option to vote')
      return
    }

    if (!user) {
      navigate('/login')
      return
    }

    setVoting(true)
    setError('')

    try {
      await axios.post(`/api/polls/${id}/vote`, { optionId: selectedOption })
      setHasVoted(true)
      // Refresh poll data to show updated results
      await fetchPoll()
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to submit vote')
    } finally {
      setVoting(false)
    }
  }

  const getTotalVotes = () => {
    if (!poll) return 0
    return poll.options.reduce((total, option) => total + option.votes, 0)
  }

  const getPercentage = (votes) => {
    const total = getTotalVotes()
    return total === 0 ? 0 : Math.round((votes / total) * 100)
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

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading poll...</p>
        </div>
      </div>
    )
  }

  if (!poll) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="text-center py-8">
            <h3 className="text-lg font-medium text-gray-900 mb-2">Poll not found</h3>
            <p className="text-gray-600 mb-4">The poll you're looking for doesn't exist.</p>
            <Button onClick={() => navigate('/polls')}>
              Back to Polls
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="py-8">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <Button 
          variant="ghost" 
          onClick={() => navigate('/polls')}
          className="mb-6 hover:bg-gray-100 transition-colors"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Polls
        </Button>

        <Card className="shadow-xl border-0 animate-fade-in">
          <CardHeader className="bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-t-lg">
            <CardTitle className="text-2xl font-bold">{poll.question}</CardTitle>
            <CardDescription className="flex items-center space-x-6 text-blue-100">
              <span className="flex items-center">
                <User className="h-4 w-4 mr-2" />
                {poll.createdBy?.name || 'Anonymous'}
              </span>
              <span className="flex items-center">
                <Clock className="h-4 w-4 mr-2" />
                {formatDate(poll.createdAt)}
              </span>
              <span className="flex items-center bg-white/20 px-2 py-1 rounded-full">
                <BarChart3 className="h-4 w-4 mr-2" />
                {getTotalVotes()} votes
              </span>
            </CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">
                {error}
              </div>
            )}

            <div className="space-y-4">
              {poll.options.map((option, index) => {
                const percentage = getPercentage(option.votes)
                const isSelected = selectedOption === option._id
                const isVotedOption = hasVoted && isSelected

                return (
                  <div
                    key={option._id}
                    className={`relative p-4 rounded-xl transition-all duration-300 poll-option ${
                      hasVoted
                        ? isVotedOption
                          ? 'border-2 border-blue-500 bg-blue-50 shadow-md'
                          : 'border border-gray-200 bg-white'
                        : isSelected
                        ? 'border-2 border-blue-500 bg-blue-50 shadow-md'
                        : 'border border-gray-200 bg-white hover:border-blue-300 hover:shadow-md cursor-pointer'
                    }`}
                    onClick={() => !hasVoted && setSelectedOption(option._id)}
                  >
                    {hasVoted && (
                      <div className="absolute inset-0 bg-gray-50 rounded-xl overflow-hidden">
                        <div
                          className="absolute inset-y-0 left-0 bg-gradient-to-r from-blue-200 to-blue-300 transition-all duration-700 ease-out"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    )}

                    <div className="relative flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        {!hasVoted && (
                          <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                            isSelected 
                              ? 'border-blue-500 bg-blue-500' 
                              : 'border-gray-300 hover:border-blue-400'
                          }`}>
                            {isSelected && (
                              <div className="w-2 h-2 bg-white rounded-full"></div>
                            )}
                          </div>
                        )}
                        {hasVoted && isVotedOption && (
                          <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center shadow-lg">
                            <CheckCircle className="h-5 w-5 text-white" />
                          </div>
                        )}
                        <span className={`font-medium ${
                          hasVoted ? 'text-gray-900' : 'text-gray-800'
                        }`}>
                          {option.text}
                        </span>
                      </div>
                      <div className="flex items-center space-x-3">
                        {hasVoted && (
                          <span className="text-lg font-bold text-blue-600 min-w-[3rem] text-right">
                            {percentage}%
                          </span>
                        )}
                        <span className="bg-white px-3 py-1 rounded-full text-sm font-semibold text-gray-600 shadow-sm min-w-[3rem] text-center">
                          {option.votes} vote{option.votes !== 1 ? 's' : ''}
                        </span>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>

            {!hasVoted && user && (
              <Button
                onClick={handleVote}
                disabled={!selectedOption || voting}
                className="w-full gradient-bg text-white shadow-lg hover:shadow-xl transition-all duration-300 hover-lift text-lg py-3"
              >
                {voting ? (
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                    Submitting Vote...
                  </div>
                ) : (
                  <div className="flex items-center">
                    <div className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center mr-3">
                      <div className="w-3 h-3 bg-white rounded-full"></div>
                    </div>
                    Submit Your Vote
                  </div>
                )}
              </Button>
            )}

            {!hasVoted && !user && (
              <div className="mt-6 p-6 bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-xl text-center">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <User className="h-6 w-6 text-blue-600" />
                </div>
                <p className="text-blue-800 font-medium mb-3">
                  Sign in to vote on this poll
                </p>
                <Button
                  onClick={() => navigate('/login')}
                  className="gradient-bg text-white shadow-md hover:shadow-lg transition-all duration-300"
                >
                  Sign In to Vote
                </Button>
              </div>
            )}

            {hasVoted && (
              <div className="mt-6 p-6 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl text-center animate-slide-up">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <CheckCircle className="h-6 w-6 text-green-600" />
                </div>
                <p className="text-green-800 font-bold text-lg">
                  Your vote has been recorded!
                </p>
                <p className="text-green-600 text-sm mt-1">
                  Thank you for participating in this poll
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default PollDetail
