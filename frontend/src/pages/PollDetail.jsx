import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft, BarChart3, Clock, User, CheckCircle, MessageSquare, Lock, Send, Edit, Trash2 } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import axios from 'axios'

const PollDetail = () => {
  const { id } = useParams()
  const [poll, setPoll] = useState(null)
  const [selectedOption, setSelectedOption] = useState('')
  const [hasVoted, setHasVoted] = useState(false)
  const [loading, setLoading] = useState(true)
  const [voting, setVoting] = useState(false)
  const [comments, setComments] = useState([])
  const [newComment, setNewComment] = useState('')
  const [submittingComment, setSubmittingComment] = useState(false)
  const [closingPoll, setClosingPoll] = useState(false)
  const [deletingPoll, setDeletingPoll] = useState(false)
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

      // Fetch comments
      const commentsResponse = await axios.get(`/api/polls/${id}/comments`)
      setComments(commentsResponse.data)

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

  const handleClosePoll = async () => {
    if (!window.confirm('Are you sure you want to close this poll? Voters will no longer be able to cast votes.')) {
      return
    }

    setClosingPoll(true)
    try {
      const response = await axios.patch(`/api/polls/${id}/close`)
      setPoll(response.data.poll)
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to close poll')
    } finally {
      setClosingPoll(false)
    }
  }

  const handleDeletePoll = async () => {
    if (!window.confirm('Are you sure you want to PERMANENTLY delete this poll? This action cannot be undone.')) {
      return
    }

    setDeletingPoll(true)
    try {
      await axios.delete(`/api/polls/${id}`)
      navigate('/polls')
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to delete poll')
      setDeletingPoll(false)
    }
  }

  const handlePostComment = async (e) => {
    e.preventDefault()
    if (!newComment.trim()) return

    setSubmittingComment(true)
    try {
      const response = await axios.post(`/api/polls/${id}/comments`, { text: newComment })
      setComments([...comments, response.data])
      setNewComment('')
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to post comment')
    } finally {
      setSubmittingComment(false)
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
            <div className="flex justify-between items-start">
              <CardTitle className="text-2xl font-bold">{poll.question}</CardTitle>
              {!poll.isOpen && (
                <span className="bg-red-500 text-white text-xs font-bold px-3 py-1 rounded-full flex items-center shadow-sm">
                  <Lock className="h-3 w-3 mr-1" />
                  CLOSED
                </span>
              )}
            </div>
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
                    className={`relative p-4 rounded-xl transition-all duration-300 poll-option ${hasVoted
                      ? isVotedOption
                        ? 'border-2 border-blue-500 bg-blue-50 shadow-md'
                        : 'border border-gray-200 bg-white'
                      : isSelected
                        ? 'border-2 border-blue-500 bg-blue-50 shadow-md'
                        : `border border-gray-200 bg-white ${poll.isOpen ? 'hover:border-blue-300 hover:shadow-md cursor-pointer' : 'opacity-75'}`
                      }`}
                    onClick={() => !hasVoted && poll.isOpen && setSelectedOption(option._id)}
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
                          <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${isSelected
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
                        <span className={`font-medium ${hasVoted ? 'text-gray-900' : 'text-gray-800'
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

            {!hasVoted && user && poll.isOpen && (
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

            {!poll.isOpen && (
              <div className="mt-6 p-4 bg-gray-100 rounded-xl text-center border border-gray-200">
                <p className="text-gray-600 font-medium flex items-center justify-center">
                  <Lock className="h-5 w-5 mr-2" />
                  This poll is closed and no longer accepting votes
                </p>
              </div>
            )}

            {user && user.id === poll.createdBy._id && (
              <div className="mt-6 border-t pt-6 space-y-3">
                {poll.isOpen && (
                  <>
                    <Button
                      variant="outline"
                      onClick={handleClosePoll}
                      disabled={closingPoll || deletingPoll}
                      className="w-full border-orange-200 text-orange-600 hover:bg-orange-50 hover:border-orange-300"
                    >
                      {closingPoll ? 'Closing Poll...' : 'Close Poll'}
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => navigate(`/poll/${id}/edit`)}
                      disabled={closingPoll || deletingPoll}
                      className="w-full border-blue-200 text-blue-600 hover:bg-blue-50 hover:border-blue-300 flex items-center justify-center"
                    >
                      <Edit className="h-4 w-4 mr-2" />
                      Edit Poll Question
                    </Button>
                  </>
                )}

                <Button
                  variant="outline"
                  onClick={handleDeletePoll}
                  disabled={closingPoll || deletingPoll}
                  className="w-full border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300 flex items-center justify-center"
                >
                  {deletingPoll ? (
                    <div className="flex items-center">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-red-600 mr-2"></div>
                      Deleting...
                    </div>
                  ) : (
                    <>
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete Poll
                    </>
                  )}
                </Button>

                <p className="text-xs text-gray-500 text-center mt-2">
                  Creator Controls
                </p>
              </div>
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

        {/* Comments Section */}
        <div className="mt-8 animate-fade-in" style={{ animationDelay: '100ms' }}>
          <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
            <MessageSquare className="h-5 w-5 mr-2" />
            Comments ({comments.length})
          </h3>

          <div className="space-y-4 mb-8">
            {comments.length === 0 ? (
              <p className="text-gray-500 italic">No comments yet. Be the first to share your thoughts!</p>
            ) : (
              comments.map((comment) => (
                <Card key={comment._id} className="border border-gray-100 shadow-sm">
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start mb-2">
                      <span className="font-semibold text-gray-900 flex items-center">
                        <User className="h-4 w-4 mr-2 text-gray-400" />
                        {comment.user?.name || 'Anonymous'}
                      </span>
                      <span className="text-xs text-gray-500">
                        {formatDate(comment.createdAt)}
                      </span>
                    </div>
                    <p className="text-gray-700">{comment.text}</p>
                  </CardContent>
                </Card>
              ))
            )}
          </div>

          {user ? (
            <Card className="border border-gray-200 shadow-md">
              <CardContent className="p-4">
                <form onSubmit={handlePostComment}>
                  <label htmlFor="comment" className="block text-sm font-medium text-gray-700 mb-2">
                    Add a comment
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="comment"
                      type="text"
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      placeholder="Type your comment here..."
                      className="flex-1 rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 border p-2"
                      disabled={submittingComment}
                    />
                    <Button
                      type="submit"
                      disabled={!newComment.trim() || submittingComment}
                      className="gradient-bg text-white"
                    >
                      {submittingComment ? (
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      ) : (
                        <Send className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          ) : (
            <div className="bg-gray-100 rounded-lg p-4 text-center">
              <p className="text-gray-600">Please <span className="font-medium text-blue-600 cursor-pointer" onClick={() => navigate('/login')}>login</span> to leave a comment.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default PollDetail
