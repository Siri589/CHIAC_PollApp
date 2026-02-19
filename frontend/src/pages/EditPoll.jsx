import React, { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Save, X, ArrowLeft } from 'lucide-react'
import axios from 'axios'
import { useAuth } from '@/contexts/AuthContext'

const EditPoll = () => {
    const { id } = useParams()
    const [question, setQuestion] = useState('')
    const [options, setOptions] = useState([])
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')
    const navigate = useNavigate()
    const { user } = useAuth()

    useEffect(() => {
        fetchPoll()
    }, [id])

    const fetchPoll = async () => {
        try {
            const response = await axios.get(`/api/polls/${id}`)
            const poll = response.data

            if (user && poll.createdBy._id !== user.id) {
                navigate('/polls') // Redirect if not creator
                return
            }

            setQuestion(poll.question)
            setOptions(poll.options)
            setLoading(false)
        } catch (error) {
            setError('Failed to fetch poll details')
            setLoading(false)
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setSaving(true)
        setError('')

        if (!question.trim()) {
            setError('Question cannot be empty')
            setSaving(false)
            return
        }

        try {
            // We only send the question update here as decided in implementation plan
            // to avoid complexity with option IDs/votes.
            await axios.put(`/api/polls/${id}`, {
                question: question.trim()
            })

            navigate(`/poll/${id}`)
        } catch (error) {
            setError(error.response?.data?.message || 'Failed to update poll')
        } finally {
            setSaving(false)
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
            <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
                <Button
                    variant="ghost"
                    onClick={() => navigate(`/poll/${id}`)}
                    className="mb-6 hover:bg-gray-100"
                >
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Back to Poll
                </Button>

                <Card className="shadow-xl border-0">
                    <CardHeader className="bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-t-lg">
                        <CardTitle className="text-2xl font-bold">Edit Poll</CardTitle>
                        <CardDescription className="text-blue-100">
                            Update your poll question
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="p-6">
                        <form onSubmit={handleSubmit} className="space-y-6">
                            {error && (
                                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                                    {error}
                                </div>
                            )}

                            <div className="space-y-2">
                                <label htmlFor="question" className="text-sm font-semibold text-gray-700">
                                    Question
                                </label>
                                <Input
                                    id="question"
                                    value={question}
                                    onChange={(e) => setQuestion(e.target.value)}
                                    required
                                    className="border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                                />
                            </div>

                            <div className="space-y-4">
                                <label className="text-sm font-semibold text-gray-700 block">
                                    Options (Read-only)
                                </label>
                                <div className="space-y-2">
                                    {options.map((option, index) => (
                                        <div key={index} className="flex items-center space-x-2">
                                            <Input
                                                value={option.text}
                                                disabled
                                                className="bg-gray-50 text-gray-500 border-gray-200"
                                            />
                                            <span className="text-xs text-gray-400 font-medium">
                                                {option.votes} votes
                                            </span>
                                        </div>
                                    ))}
                                    <p className="text-xs text-amber-600 mt-2">
                                        * Options cannot be edited to preserve vote integrity.
                                    </p>
                                </div>
                            </div>

                            <div className="flex gap-4 pt-4">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => navigate(`/poll/${id}`)}
                                    className="w-1/3"
                                >
                                    Cancel
                                </Button>
                                <Button
                                    type="submit"
                                    className="w-2/3 gradient-bg text-white shadow-lg hover:shadow-xl hover-lift"
                                    disabled={saving}
                                >
                                    {saving ? 'Saving...' : 'Save Changes'}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}

export default EditPoll
