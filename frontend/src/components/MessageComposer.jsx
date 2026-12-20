import Icon from './Icon'

function MessageComposer({
  input,
  isBusy,
  onInputChange,
  onInputKeyDown,
  onSubmit,
}) {
  return (
    <div className="composer-wrap">
      <form className="composer" onSubmit={onSubmit}>
        <textarea
          aria-label="Message Chatly"
          placeholder="Message Chatly"
          rows="1"
          value={input}
          disabled={isBusy}
          onChange={onInputChange}
          onKeyDown={onInputKeyDown}
        />
        <div className="composer-actions">
          <span className="composer-hint">
            {isBusy ? 'Chatly is thinking…' : 'AI responses may not always be accurate.'}
          </span>
          <button
            className="send-button"
            type="submit"
            disabled={!input.trim() || isBusy}
            aria-label={isBusy ? 'Waiting for AI response' : 'Send message'}
          >
            <Icon name="send" size={18} />
          </button>
        </div>
      </form>
    </div>
  )
}

export default MessageComposer
