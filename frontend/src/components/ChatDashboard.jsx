import { useEffect, useRef, useState } from 'react'
import ChatArea from './ChatArea'
import MessageComposer from './MessageComposer'
import Sidebar from './Sidebar'
import Topbar from './Topbar'
import { apiRequest, streamRequest } from '../api'

function ChatDashboard({ user, onLogout, onSessionExpired }) {
  const [conversations, setConversations] = useState([])
  const [activeConversationId, setActiveConversationId] = useState(null)
  const [input, setInput] = useState('')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [isLoadingConversations, setIsLoadingConversations] = useState(true)
  const [loadingConversationId, setLoadingConversationId] = useState(null)
  const [isSending, setIsSending] = useState(false)
  const [notice, setNotice] = useState('')
  const messagesEndRef = useRef(null)
  const selectionVersion = useRef(0)

  const activeConversation = conversations.find(
    (conversation) => conversation.id === activeConversationId,
  )

  useEffect(() => {
    let isCurrent = true

    apiRequest('/api/conversations')
      .then(({ conversations: savedConversations }) => {
        if (!isCurrent) return

        setConversations((current) => {
          const currentById = new Map(current.map((conversation) => [conversation.id, conversation]))
          const serverIds = new Set(savedConversations.map((conversation) => conversation.id))
          return [
            ...savedConversations.map(
              (conversation) => currentById.get(conversation.id) || conversation,
            ),
            ...current.filter((conversation) => !serverIds.has(conversation.id)),
          ]
        })
      })
      .catch((error) => {
        if (!isCurrent) return
        setNotice(error.message)
        if (error.status === 401) onSessionExpired()
      })
      .finally(() => {
        if (isCurrent) setIsLoadingConversations(false)
      })

    return () => {
      isCurrent = false
    }
  }, [onSessionExpired])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [activeConversation?.messages])

  function startNewChat() {
    selectionVersion.current += 1
    setActiveConversationId(null)
    setLoadingConversationId(null)
    setInput('')
    setNotice('')
    setSidebarOpen(false)
  }

  async function selectConversation(id) {
    const requestVersion = ++selectionVersion.current
    setActiveConversationId(id)
    setSidebarOpen(false)
    setNotice('')

    const cachedConversation = conversations.find((conversation) => conversation.id === id)
    if (cachedConversation?.messages) return

    setLoadingConversationId(id)
    try {
      const { conversation } = await apiRequest(
        `/api/conversations/${encodeURIComponent(id)}`,
      )
      setConversations((current) =>
        current.map((item) => (item.id === conversation.id ? conversation : item)),
      )
    } catch (error) {
      if (requestVersion === selectionVersion.current) {
        setNotice(error.message)
        if (error.status === 401) onSessionExpired()
      }
    } finally {
      if (requestVersion === selectionVersion.current) {
        setLoadingConversationId(null)
      }
    }
  }

  async function sendMessage(event) {
    event.preventDefault()
    const message = input.trim()
    if (
      !message ||
      isSending ||
      loadingConversationId ||
      (activeConversationId !== null && !Array.isArray(activeConversation?.messages))
    ) {
      return
    }

    const conversationId = activeConversationId
    const requestVersion = selectionVersion.current
    const pendingId = Date.now()
    let streamedConversationId = conversationId

    if (conversationId) {
      setConversations((current) =>
        current.map((conversation) =>
          conversation.id === conversationId
            ? {
                ...conversation,
                messages: [
                  ...conversation.messages,
                  { id: `pending-user-${pendingId}`, role: 'user', content: message },
                  {
                    id: `pending-assistant-${pendingId}`,
                    role: 'assistant',
                    content: '',
                    streaming: true,
                  },
                ],
              }
            : conversation,
        ),
      )
    }

    setIsSending(true)
    setNotice('')

    try {
      const path = conversationId
        ? `/api/conversations/${encodeURIComponent(conversationId)}/messages`
        : '/api/conversations'
      await streamRequest(path, {
        body: { message },
        onEvent: (event, data) => {
          if (event === 'conversation' && !streamedConversationId) {
            const summary = data.conversation
            streamedConversationId = summary.id
            setConversations((current) => [
              {
                ...summary,
                messages: [
                  { id: `pending-user-${pendingId}`, role: 'user', content: message },
                  {
                    id: `pending-assistant-${pendingId}`,
                    role: 'assistant',
                    content: '',
                    streaming: true,
                  },
                ],
              },
              ...current.filter((item) => item.id !== summary.id),
            ])
            if (requestVersion === selectionVersion.current) {
              setActiveConversationId(summary.id)
            }
          } else if (event === 'token' && streamedConversationId) {
            setConversations((current) =>
              current.map((conversation) => {
                if (conversation.id !== streamedConversationId) return conversation

                const messages = [...conversation.messages]
                const lastMessage = messages[messages.length - 1]
                if (lastMessage?.role === 'assistant') {
                  messages[messages.length - 1] = {
                    ...lastMessage,
                    content: lastMessage.content + data.token,
                  }
                }
                return { ...conversation, messages }
              }),
            )
          } else if (event === 'done') {
            const { conversation } = data
            streamedConversationId = conversation.id
            setConversations((current) => [
              conversation,
              ...current.filter((item) => item.id !== conversation.id),
            ])
            if (requestVersion === selectionVersion.current) {
              setActiveConversationId(conversation.id)
            }
          }
        },
      })

      setInput('')
    } catch (error) {
      if (streamedConversationId) {
        try {
          const { conversation } = await apiRequest(
            `/api/conversations/${encodeURIComponent(streamedConversationId)}`,
          )
          setConversations((current) => [
            conversation,
            ...current.filter((item) => item.id !== conversation.id),
          ])
        } catch (reloadError) {
          if (reloadError.status === 401) onSessionExpired()
        }
      }

      setNotice(error.message)
      if (error.status === 401) onSessionExpired()
    } finally {
      setIsSending(false)
    }
  }

  async function handleLogout() {
    setNotice('')
    try {
      await onLogout()
    } catch (error) {
      setNotice(error.message)
      if (error.status === 401) onSessionExpired()
    }
  }

  function handleInputKeyDown(event) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      event.currentTarget.form.requestSubmit()
    }
  }

  return (
    <div className="app-shell">
      <Sidebar
        conversations={conversations}
        activeConversationId={activeConversationId}
        isOpen={sidebarOpen}
        user={user}
        isLoadingConversations={isLoadingConversations}
        onClose={() => setSidebarOpen(false)}
        onNewChat={startNewChat}
        onSelectConversation={selectConversation}
        onLogout={handleLogout}
      />
      <main className="main-panel">
        <Topbar onOpenSidebar={() => setSidebarOpen(true)} />
        {notice && <p className="chat-notice" role="alert">{notice}</p>}
        <ChatArea
          conversation={activeConversation}
          isLoading={loadingConversationId === activeConversationId && loadingConversationId !== null}
          messagesEndRef={messagesEndRef}
          onSuggestionClick={setInput}
        />
        <MessageComposer
          input={input}
          isBusy={
            isSending ||
            (loadingConversationId !== null &&
              loadingConversationId === activeConversationId) ||
            (activeConversationId !== null &&
              !Array.isArray(activeConversation?.messages))
          }
          onInputChange={(event) => setInput(event.target.value)}
          onInputKeyDown={handleInputKeyDown}
          onSubmit={sendMessage}
        />
      </main>
    </div>
  )
}

export default ChatDashboard
