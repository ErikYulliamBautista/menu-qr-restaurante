import { useState } from 'react'
import {
  INITIAL_MESSAGES,
  addExchange,
  answerQuestion,
  type BotContext,
  type ChatMessage,
} from '../utils/chatbot'

export function useChatbot(context: BotContext) {
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES)

  function ask(question: string) {
    if (question.trim() === '') return
    const answer = answerQuestion(question, context)
    setMessages((current) => addExchange(current, question, answer))
  }

  return { messages, ask }
}
