import Icon from './Icon'

function Sidebar({
  conversations,
  activeConversationId,
  isOpen,
  user,
  isLoadingConversations,
  onClose,
  onNewChat,
  onSelectConversation,
  onLogout,
}) {
  return (
    <>
      {isOpen && (
        <button
          className="sidebar-backdrop"
          type="button"
          aria-label="Close conversation menu"
          onClick={onClose}
        />
      )}
      <aside className={`sidebar${isOpen ? ' sidebar-open' : ''}`}>
        <div className="sidebar-top">
          <button className="brand" type="button" onClick={onNewChat} aria-label="Chatly home">
            <span className="brand-mark"><Icon name="spark" size={19} /></span>
            <span>chatly</span>
          </button>
          <button
            className="icon-button sidebar-toggle"
            type="button"
            aria-label="Close menu"
            onClick={onClose}
          >
            <Icon name="menu" />
          </button>
        </div>

        <button className="new-chat-button" type="button" onClick={onNewChat}>
          <Icon name="plus" size={19} />
          <span>New chat</span>
          <span className="shortcut">⌘ K</span>
        </button>

        <div className="conversation-section">
          <p className="section-label">Your chats</p>
          {conversations.length > 0 ? (
            <div className="conversation-list">
              {conversations.map((conversation) => (
                <button
                  className={`conversation-item${conversation.id === activeConversationId ? ' active' : ''}`}
                  key={conversation.id}
                  type="button"
                  title={conversation.title}
                  onClick={() => onSelectConversation(conversation.id)}
                >
                  <Icon name="chat" size={17} />
                  <span>{conversation.title}</span>
                </button>
              ))}
            </div>
          ) : (
            <p className="empty-history">
              {isLoadingConversations
                ? 'Loading your conversations…'
                : 'Your conversations will show up here.'}
            </p>
          )}
        </div>

        <div className="sidebar-footer">
          <div className="avatar">{user.name.charAt(0).toUpperCase()}</div>
          <div className="profile-copy">
            <span className="profile-name">{user.name}</span>
            <span className="profile-plan">{user.email}</span>
          </div>
          <button className="logout-button" type="button" onClick={onLogout}>
            Log out
          </button>
        </div>
      </aside>
    </>
  )
}

export default Sidebar
