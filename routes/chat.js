const express = require('express');
const router = express.Router();
const Groq = require('groq-sdk');
const Chat = require('../models/Chat');

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

router.post('/', async (req, res) => {
  const { message } = req.body;
  try {
    const completion = await groq.chat.completions.create({
      messages: [{ role: 'user', content: message }],
      model: 'llama-3.3-70b-versatile',
    });

    const aiResponse = completion.choices[0].message.content;

    const chat = new Chat({ userMessage: message, aiResponse });
    await chat.save();

    res.json({ reply: aiResponse });
  } catch (error) {
    console.log('Groq Error:', error);
    res.status(500).json({ error: 'Something went wrong' });
  }
});

router.delete('/clear', async (req, res) => {
  await Chat.deleteMany({});
  res.json({ message: 'Chat cleared' });
});

router.get('/history', async (req, res) => {
  const chats = await Chat.find().sort({ timestamp: -1 }).limit(20);
  res.json(chats);
});

module.exports = router;