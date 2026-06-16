import { useEffect, useMemo, useState } from "react";
import type { Fragment, Reflection } from "./lib/types";
import {
  loadFragments,
  saveFragments,
  loadReflections,
  saveReflections,
} from "./lib/store";
import { detectPatterns, type Pattern } from "./lib/patterns";
import PoolView from "./components/PoolView";
import PatternsView, { PatternDetailView } from "./components/PatternsView";
import DiscoverView from "./components/DiscoverView";
import AddSheet from "./components/AddSheet";
import BottomNav from "./components/BottomNav";

type Tab = "pool" | "patterns" | "discover";

export default function App() {
  const [fragments, setFragments] = useState<Fragment[]>([]);
  const [reflections, setReflections] = useState<Reflection[]>([]);
  const [tab, setTab] = useState<Tab>("pool");
  const [loaded, setLoaded] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [selectedPattern, setSelectedPattern] = useState<Pattern | null>(null);
  const [shown, setShown] = useState<Set<string>>(new Set());

  useEffect(() => {
    (async () => {
      try {
        const [f, r] = await Promise.all([loadFragments(), loadReflections()]);
        setFragments(f);
        setReflections(r);
      } catch (err) {
        console.error("Failed to load saved data", err);
      } finally {
        setLoaded(true);
      }
    })();
  }, []);

  useEffect(() => {
    if (!loaded) return;
    saveFragments(fragments).catch((err) => {
      console.error("Failed to save fragments", err);
    });
  }, [fragments, loaded]);

  useEffect(() => {
    if (loaded) saveReflections(reflections);
  }, [reflections, loaded]);

  const patterns = useMemo(() => detectPatterns(fragments), [fragments]);

  const momentCount = useMemo(
    () => reflections.filter((r) => r.reaction === "moment").length,
    [reflections]
  );

  function handleAdd(added: Fragment[]) {
    if (added.length === 0) return;
    setFragments((prev) => [...prev, ...added]);
  }

  function handleRemove(id: string) {
    setFragments((prev) => prev.filter((f) => f.id !== id));
    setSelectedPattern((p) => {
      if (!p) return null;
      const nextIds = p.fragmentIds.filter((fid) => fid !== id);
      if (nextIds.length < 2) {
        setTab("patterns");
        return null;
      }
      return { ...p, fragmentIds: nextIds, count: nextIds.length };
    });
  }

  function handleReflect(reflection: Reflection) {
    setReflections((prev) => [...prev, reflection]);
  }

  function handleShown(key: string) {
    setShown((prev) => new Set(prev).add(key));
  }

  function selectPattern(p: Pattern) {
    setSelectedPattern(p);
  }

  function goToTab(next: Tab) {
    setSelectedPattern(null);
    setTab(next);
  }

  return (
    <div className="shell">
      <div className="app">
        <header className="masthead">
          <h1 className="wordmark">Echoes</h1>
          <p className="tagline">your inspiration, reflected back</p>
        </header>

        <main>
          {!loaded ? (
            <p className="muted center">Opening your pool…</p>
          ) : selectedPattern ? (
            <PatternDetailView
              pattern={selectedPattern}
              fragments={fragments}
              onBack={() => setSelectedPattern(null)}
              onRemove={handleRemove}
            />
          ) : tab === "pool" ? (
            <PoolView
              fragments={fragments}
              patterns={patterns}
              onSelectPattern={selectPattern}
              onViewPatterns={() => goToTab("patterns")}
              onDiscover={() => goToTab("discover")}
              onAdd={() => setAddOpen(true)}
            />
          ) : tab === "patterns" ? (
            <PatternsView
              fragments={fragments}
              patterns={patterns}
              onSelectPattern={selectPattern}
            />
          ) : (
            <DiscoverView
              fragments={fragments}
              shown={shown}
              onReflect={handleReflect}
              onShown={handleShown}
            />
          )}
        </main>

        {!selectedPattern && (
          <footer className="footer">
            {momentCount > 0 && (
              <span>
                {momentCount} {momentCount === 1 ? "moment" : "moments"} so far.{" "}
              </span>
            )}
            <span className="quiet">Everything lives only on this device.</span>
          </footer>
        )}

        {!selectedPattern && (
          <BottomNav
            tab={tab}
            onTab={goToTab}
            onAdd={() => setAddOpen(true)}
            pieceCount={fragments.length}
          />
        )}
      </div>

      <AddSheet
        open={addOpen}
        count={fragments.length}
        onClose={() => setAddOpen(false)}
        onAdd={handleAdd}
      />
    </div>
  );
}
