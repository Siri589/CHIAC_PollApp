import express from 'express'
import Poll from '../models/Poll.js'
import Vote from '../models/Vote.js'

const router = express.Router()

// Get user stats
router.get('/:id/stats', async (req, res) => {
    try {
        const userId = req.params.id
        const pollsCreated = await Poll.countDocuments({ createdBy: userId })
        const votesCast = await Vote.countDocuments({ user: userId })

        const polls = await Poll.find({ createdBy: userId })
        const votesReceived = polls.reduce((acc, poll) => {
            return acc + poll.options.reduce((sum, opt) => sum + opt.votes, 0)
        }, 0)

        res.json({ pollsCreated, votesCast, votesReceived })
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message })
    }
})

export default router
