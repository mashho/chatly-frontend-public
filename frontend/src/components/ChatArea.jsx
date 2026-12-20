import Icon from './Icon'

const suggestions = [
  { title: 'Get inspired', prompt: 'Give me a few ideas for a creative project' },
  { title: 'Learn something', prompt: 'Explain a new topic in a simple way' },
  { title: 'Get it done', prompt: 'Help me make a plan for my week' },
  { title: 'Write something', prompt: 'Help me write a thoughtful message' },
]

function Welcome({ onSuggestionClick }) {
  return (
    <div className="welcome">
      <div className="welcome-mark"><Icon name="spark" size={22} /></div>
      <h1>What can I help with?</h1>
      <p>Start a conversation and bring your ideas to life.</p>
      <div className="suggestion-grid">
        {suggestions.map((suggestion) => (
          <button
            className="suggestion-card"
            key={suggestion.title}
            type="button"
            onClick={() => onSuggestionClick(suggestion.prompt)}
          >
            <span>{suggestion.title}</span>
            <span className="suggestion-prompt">{suggestion.prompt}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

function MessageList({ messages, messagesEndRef }) {
  return (
    <div className="messages">
      {messages.map((message) => (
        <article className={`message message-${message.role}`} key={message.id}>
          {message.role === 'assistant' && (
            <span className="assistant-mark"><Icon name="spark" size={17} /></span>
          )}
          <p>{message.content || (message.streaming ? 'Thinking…' : '')}</p>
        </article>
      ))}
      <div ref={messagesEndRef} />
    </div>
  )
}

function ChatArea({ conversation, isLoading, messagesEndRef, onSuggestionClick }) {
  const hasMessages = Array.isArray(conversation?.messages)

  return (
    <section className={`chat-area${hasMessages ? ' has-messages' : ''}`}>
      {isLoading ? (
        <p className="conversation-loading" role="status">Loading conversation…</p>
      ) : hasMessages ? (
        <MessageList messages={conversation.messages} messagesEndRef={messagesEndRef} />
      ) : conversation ? (
        <p className="conversation-loading conversation-error" role="alert">
          This conversation’s messages could not be loaded.
        </p>
      ) : (
        <Welcome onSuggestionClick={onSuggestionClick} />
      )}
    </section>
  )
}

export default ChatArea
