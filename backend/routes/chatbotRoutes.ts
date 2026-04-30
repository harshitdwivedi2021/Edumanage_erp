import { Router, Request, Response } from 'express';
import { generateChatResponse } from '../utils/aiChatbot';
import { authMiddleware } from '../middleware/authMiddleware';
import { tenantMiddleware } from '../middleware/tenantMiddleware';

const router = Router();

router.use(authMiddleware, tenantMiddleware);

router.post('/chat', async (req: Request, res: Response) => {
  try {
    const { message, context } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Message is required.' });
    }

    const reply = await generateChatResponse(message, context);
    res.json({ reply });
  } catch (err) {
    res.status(500).json({ error: 'Chatbot failed to respond.' });
  }
});

export default router;
