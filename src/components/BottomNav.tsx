type Tab = "pool" | "patterns" | "discover";

interface Props {
  tab: Tab;
  onTab: (t: Tab) => void;
  onAdd: () => void;
  pieceCount: number;
}

export default function BottomNav({ tab, onTab, onAdd, pieceCount }: Props) {
  return (
    <nav className="bottom-nav">
      <button
        className={tab === "pool" ? "nav-item is-active" : "nav-item"}
        onClick={() => onTab("pool")}
      >
        <span className="nav-icon">◉</span>
        <span className="nav-label">Pool</span>
      </button>
      <button
        className={tab === "patterns" ? "nav-item is-active" : "nav-item"}
        onClick={() => onTab("patterns")}
      >
        <span className="nav-icon">◎</span>
        <span className="nav-label">Patterns</span>
      </button>
      <button
        className={tab === "discover" ? "nav-item is-active" : "nav-item"}
        onClick={() => onTab("discover")}
      >
        <span className="nav-icon">∞</span>
        <span className="nav-label">Discover</span>
      </button>
      <button className="nav-item nav-add" onClick={onAdd} aria-label="Add">
        <span className="nav-add-btn">+</span>
        {pieceCount > 0 && (
          <span className="nav-badge">{pieceCount > 99 ? "99+" : pieceCount}</span>
        )}
      </button>
    </nav>
  );
}
