import express from 'express'
import Poll from '../models/Poll.js'
import Vote from '../models/Vote.js'
import Comment from '../models/Comment.js'
import authenticateToken from '../middleware/auth.js'

const router = express.Router()

// Get all polls (with pagination, search, creator filter)
router.get('/', async (req, res) => {
    try {
        const { page = 1, limit = 10, search, creator } = req.query
        const query = {}

        if (search) {
            query.question = { $regex: search, $options: 'i' }
        }
        if (creator) {
            query.createdBy = creator
        }

        const polls = await Poll.find(query)
            .populate('createdBy', 'name email')
            .sort({ createdAt: -1 })
            .limit(parseInt(limit, 10))
            .skip((parseInt(page, 10) - 1) * parseInt(limit, 10))

        const count = await Poll.countDocuments(query)

        res.json({
            polls,
            totalPages: Math.ceil(count / parseInt(limit, 10)),
            currentPage: parseInt(page, 10)
        })
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message })
    }
})

// Get single poll
router.get('/:id', async (req, res) => {
    try {
        const poll = await Poll.findById(req.params.id).populate('createdBy', 'name email')
        if (!poll) {
            return res.status(404).json({ message: 'Poll not found' })
        }
        res.json(poll)
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message })
    }
})

// Create poll
router.post('/', authenticateToken, async (req, res) => {
    try {
        const { question, options } = req.body

        if (!question || !options || options.length < 2) {
            return res.status(400).json({ message: 'Question and at least 2 options are required' })
        }

        const poll = new Poll({
            question,
            options: options.map(text => ({ text, votes: 0 })),
            createdBy: req.user.userId
        })

        await poll.save()
        await poll.populate('createdBy', 'name email')

        res.status(201).json(poll)
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message })
    }
})

// Delete poll (creator only)
router.delete('/:id', authenticateToken, async (req, res) => {
    try {
        const poll = await Poll.findById(req.params.id)
        if (!poll) {
            return res.status(404).json({ message: 'Poll not found' })
        }
        if (poll.createdBy.toString() !== req.user.userId) {
            return res.status(403).json({ message: 'Only the creator can delete this poll' })
        }

        await Promise.all([
            Poll.findByIdAndDelete(req.params.id),
            Vote.deleteMany({ poll: req.params.id }),
            Comment.deleteMany({ poll: req.params.id })
        ])

        res.json({ message: 'Poll deleted successfully' })
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message })
    }
})

// Edit poll (creator only — updates question and option text)
router.put('/:id', authenticateToken, async (req, res) => {
    try {
        const { question, options } = req.body
        const poll = await Poll.findById(req.params.id)

        if (!poll) {
            return res.status(404).json({ message: 'Poll not found' })
        }
        if (poll.createdBy.toString() !== req.user.userId) {
            return res.status(403).json({ message: 'Only the creator can edit this poll' })
        }

        if (question) poll.question = question

        // Only update option text if the count matches (preserves vote counts)
        if (options && options.length === poll.options.length) {
            options.forEach((optText, index) => {
                poll.options[index].text = optText
            })
        }

        await poll.save()
        res.json(poll)
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message })
    }
})

// Get vote status
router.get('/:id/vote-status', authenticateToken, async (req, res) => {
    try {
        const vote = await Vote.findOne({ poll: req.params.id, user: req.user.userId })
        if (vote) {
            const poll = await Poll.findById(req.params.id)
            const votedOption = poll.options[vote.optionIndex]._id
            res.json({ hasVoted: true, votedOption })
        } else {
            res.json({ hasVoted: false })
        }
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message })
    }
})

// Cast a vote
router.post('/:id/vote', authenticateToken, async (req, res) => {
    try {
        const { optionId } = req.body
        const userId = req.user.userId

        const existingVote = await Vote.findOne({ poll: req.params.id, user: userId })
        if (existingVote) {
            return res.status(400).json({ message: 'You have already voted on this poll' })
        }

        const poll = await Poll.findById(req.params.id)
        if (!poll) return res.status(404).json({ message: 'Poll not found' })
        if (!poll.isOpen) {
            return res.status(400).json({ message: 'This poll is closed and no longer accepting votes' })
        }

        const optionIndex = poll.options.findIndex(o => o._id.toString() === optionId)
        if (optionIndex === -1) return res.status(400).json({ message: 'Invalid option' })

        poll.options[optionIndex].votes += 1
        poll.voters.push(userId)

        const vote = new Vote({ poll: req.params.id, user: userId, optionIndex })

        await Promise.all([poll.save(), vote.save()])
        res.json({ message: 'Vote recorded successfully' })
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message })
    }
})

// Close poll (creator only)
router.patch('/:id/close', authenticateToken, async (req, res) => {
    try {
        const poll = await Poll.findById(req.params.id)
        if (!poll) return res.status(404).json({ message: 'Poll not found' })
        if (poll.createdBy.toString() !== req.user.userId) {
            return res.status(403).json({ message: 'Only the poll creator can close this poll' })
        }
        if (!poll.isOpen) return res.status(400).json({ message: 'Poll is already closed' })

        poll.isOpen = false
        await poll.save()
        res.json({ message: 'Poll closed successfully', poll })
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message })
    }
})

// Get comments
router.get('/:id/comments', async (req, res) => {
    try {
        const comments = await Comment.find({ poll: req.params.id })
            .populate('user', 'name')
            .sort({ createdAt: 1 })
        res.json(comments)
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message })
    }
})

// Post a comment
router.post('/:id/comments', authenticateToken, async (req, res) => {
    try {
        const { text } = req.body
        if (!text || !text.trim()) {
            return res.status(400).json({ message: 'Comment text is required' })
        }

        const poll = await Poll.findById(req.params.id)
        if (!poll) return res.status(404).json({ message: 'Poll not found' })

        const comment = new Comment({ poll: req.params.id, user: req.user.userId, text: text.trim() })
        await comment.save()
        await comment.populate('user', 'name')

        res.status(201).json(comment)
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message })
    }
})

export default router
