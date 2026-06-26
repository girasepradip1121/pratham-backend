const express = require('express');
const router = express.Router();
const Student = require('../models/Student');

// @route   POST /api/inquiry (Reused for student registration)
// @desc    Submit a new inquiry/student registration
router.post('/inquiry', async (req, res) => {
    try {
        const { name, phone, cetScore, message } = req.body;
        
        if (!name || !phone) {
            return res.status(400).json({ message: 'Name and phone are required' });
        }

        const newStudent = await Student.create({
            name,
            phone,
            cetScore,
            message
        });

        res.status(201).json(newStudent);
    } catch (error) {
        console.error(error.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
