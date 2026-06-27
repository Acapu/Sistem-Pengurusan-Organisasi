import { Response } from 'express'
import { getChatReply, ChatMessage } from '../services/chat.service.js'
import { AuthRequest } from '../middleware/auth.js'

export async function postMessage(req: AuthRequest, res: Response): Promise<void> {
  const { messages } = req.body as { messages?: ChatMessage[] }

  if (!Array.isArray(messages) || messages.length === 0) {
    res.status(400).json({ success: false, error: 'Senarai mesej diperlukan' })
    return
  }

  const isValid = messages.every(
    (m) => (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string'
  )
  if (!isValid) {
    res.status(400).json({ success: false, error: 'Format mesej tidak sah' })
    return
  }

  try {
    const reply = await getChatReply(messages, req.user?.role)
    res.json({ success: true, data: { reply } })
  } catch (err) {
    console.error('[Chat] Ralat Chatbot:', err)
    res.status(500).json({
      success: false,
      error: 'Pembantu tidak dapat membalas pada masa ini. Sila cuba lagi.',
    })
  }
}
