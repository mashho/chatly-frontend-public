import Icon from './Icon'

function Topbar({ onOpenSidebar }) {
  return (
    <header className="topbar">
      <button
        className="icon-button mobile-menu"
        type="button"
        aria-label="Open conversation menu"
        onClick={onOpenSidebar}
      >
        <Icon name="menu" />
      </button>
      <span className="model-label">Chatly <span>·</span> AI</span>
      <span className="mode-pill">AI assistant</span>
    </header>
  )
}

export default Topbar
