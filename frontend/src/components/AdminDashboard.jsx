import { useEffect, useState } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "motion/react";
import "./AdminDashboard.css";

export default function AdminDashboard() {
  const [places, setPlaces] = useState([]);
  const [selected, setSelected] = useState([]);
  const [sending, setSending] = useState(false);
  const [sentMap, setSentMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");

  useEffect(() => {
    async function fetchPlaces() {
      try {
        const res = await axios.get("http://localhost:3000/places");
        if (res.data.status === 200) setPlaces(res.data.places);
      } catch (e) {
        console.error(e);
      }
      setLoading(false);
    }
    fetchPlaces();
  }, []);

  const handleSelect = (idx) => {
    setSelected((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const handleSelectAll = () => {
    if (selected.length === filtered.length) {
      setSelected([]);
    } else {
      setSelected(filtered.map((_, i) => filteredIndices[i]));
    }
  };

  const handleSendSelected = async () => {
    setSending(true);
    for (const idx of selected) {
      const place = places[idx];
      await axios.post("http://localhost:3000/send-message", {
        phone: place.internationalPhoneNumber,
        message: place.message,
      });
      setSentMap((prev) => ({ ...prev, [idx]: true }));
    }
    setSending(false);
    setSelected([]);
  };

  const handleDeleteSelected = async () => {
    setSending(true);
    const phones = selected.map(idx => places[idx].internationalPhoneNumber);
    await axios.delete("http://localhost:3000/places", { data: { phones } });
    // Remove from local state
    setPlaces(prev => prev.filter((p, i) => !selected.includes(i)));
    setSelected([]);
    setSending(false);
  };

  const filtered = places.filter((p) =>
    filter === "" ||
    p.displayName?.text?.toLowerCase().includes(filter.toLowerCase()) ||
    p.internationalPhoneNumber?.includes(filter)
  );

  const filteredIndices = places.reduce((acc, p, i) => {
    if (
      filter === "" ||
      p.displayName?.text?.toLowerCase().includes(filter.toLowerCase()) ||
      p.internationalPhoneNumber?.includes(filter)
    ) acc.push(i);
    return acc;
  }, []);

  const sentCount = Object.keys(sentMap).length;
  const allSelected = selected.length === filtered.length && filtered.length > 0;

  return (
    <div className="admin-root">
      {/* Sidebar */}
      <aside className="admin-sidebar">
        <div className="sidebar-logo">
          <span className="logo-mark">MC</span>
          <div>
            <div className="logo-title">Market Connect</div>
            <div className="logo-sub">Admin Console</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section-label">NAVIGATION</div>
          <a href="/search" className="nav-item">
            <span className="nav-icon">⌕</span> Search
          </a>
          <a href="/admin" className="nav-item active">
            <span className="nav-icon">⊞</span> Dashboard
          </a>
        </nav>

        <div className="sidebar-stats">
          <div className="nav-section-label">SESSION STATS</div>
          <div className="stat-row">
            <span>Total</span>
            <span className="stat-val">{places.length}</span>
          </div>
          <div className="stat-row">
            <span>Selected</span>
            <span className="stat-val amber">{selected.length}</span>
          </div>
          <div className="stat-row">
            <span>Sent</span>
            <span className="stat-val green">{sentCount}</span>
          </div>
        </div>
      </aside>

      {/* Main */}
      <main className="admin-main">
        {/* Top bar */}
        <motion.div
          className="admin-topbar"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="topbar-left">
            <h1 className="admin-title">Business Directory</h1>
            <span className="topbar-badge">{filtered.length} records</span>
          </div>
          <div className="topbar-right">
            <div className="filter-wrap">
              <span className="filter-icon">⌕</span>
              <input
                type="text"
                placeholder="Filter businesses..."
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="filter-input"
              />
            </div>
            <button
              className="select-all-btn"
              onClick={handleSelectAll}
            >
              {allSelected ? "Deselect All" : "Select All"}
            </button>
          </div>
        </motion.div>

        {/* Progress bar */}
        {places.length > 0 && (
          <div className="progress-bar-wrap">
            <div className="progress-labels">
              <span>{sentCount} sent</span>
              <span>{places.length - sentCount} remaining</span>
            </div>
            <div className="progress-track">
              <motion.div
                className="progress-fill"
                initial={{ width: 0 }}
                animate={{ width: `${(sentCount / places.length) * 100}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </div>
        )}

        {/* Grid */}
        {loading ? (
          <div className="admin-loading">
            <div className="loading-dots">
              <span /><span /><span />
            </div>
            <p>Fetching businesses...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="admin-empty">
            <div className="empty-icon">◎</div>
            <p>{filter ? "No matching businesses" : "No businesses found"}</p>
          </div>
        ) : (
          <div className="admin-grid">
            <AnimatePresence>
              {filtered.map((place, localIdx) => {
                const idx = filteredIndices[localIdx];
                const isSelected = selected.includes(idx);
                const isSent = sentMap[idx];
                return (
                  <motion.div
                    key={idx}
                    className={`admin-card ${isSelected ? "card-selected" : ""} ${isSent ? "card-sent" : ""}`}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: localIdx * 0.03, duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    onClick={() => handleSelect(idx)}
                  >
                    {/* Checkbox */}
                    <div className={`card-checkbox ${isSelected ? "checked" : ""}`}>
                      {isSelected && <span>✓</span>}
                    </div>

                    {isSent && <div className="admin-sent-badge">✓ SENT</div>}

                    <div className="admin-card-num">#{String(idx + 1).padStart(3, "0")}</div>
                    <h2 className="admin-card-name">{place.displayName?.text}</h2>
                    <p className="admin-card-phone">{place.internationalPhoneNumber || "—"}</p>

                    <div className="card-divider" />

                    <label className="admin-label">MESSAGE</label>
                    <textarea
                      value={place.message || ""}
                      onClick={(e) => e.stopPropagation()}
                      onChange={(e) => {
                        const updated = [...places];
                        updated[idx].message = e.target.value;
                        setPlaces(updated);
                      }}
                      className="admin-textarea"
                      placeholder="Write outreach message..."
                      rows={3}
                    />
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}

        {/* Send Bar */}
        <AnimatePresence>
          {selected.length > 0 && (
            <motion.div
              className="send-bar"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 40 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="send-bar-info">
                <span className="send-bar-count">{selected.length}</span>
                <span>businesses selected</span>
              </div>
              <div className="send-bar-actions">
                <button
                  className="send-bar-cancel"
                  onClick={() => setSelected([])}
                  disabled={sending}
                >
                  Cancel
                </button>
                <button
                  className="send-bar-btn danger"
                  disabled={sending}
                  onClick={handleDeleteSelected}
                  style={{ marginRight: 12 }}
                >
                  {sending ? (
                    <><span className="btn-spinner" /> Deleting...</>
                  ) : (
                    `🗑 Delete Selected`
                  )}
                </button>
                <button
                  className="send-bar-btn"
                  disabled={sending}
                  onClick={handleSendSelected}
                >
                  {sending ? (
                    <><span className="btn-spinner" /> Sending...</>
                  ) : (
                    `⚡ Send to ${selected.length} Selected`
                  )}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}