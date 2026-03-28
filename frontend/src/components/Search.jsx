import { useState, useRef } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "motion/react";
import "./Search.css";

export default function Search() {
  const [location, setLocation] = useState("");
  const [places, setPlaces] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sentMap, setSentMap] = useState({});
  const inputRef = useRef(null);

  const handleSubmit = async () => {
    if (!location.trim()) return;
    setLoading(true);
    try {
      const response = await axios.post("http://localhost:3000/search", { location });
      if (response.data.status === 200) {
        const placesWithMessage = response.data.places.map((p) => ({
          ...p,
          message: p.message || "",
        }));
        setPlaces(placesWithMessage);
        setSentMap({});
      } else {
        alert("Error from backend");
      }
    } catch (e) {
      alert("Network error");
    }
    setLoading(false);
  };

  const handleMessageChange = (index, value) => {
    const updatedPlaces = [...places];
    updatedPlaces[index].message = value;
    setPlaces(updatedPlaces);
  };

  const handleSendOne = async (index) => {
    const place = places[index];
    await axios.post("http://localhost:3000/send-message", {
      phone: place.internationalPhoneNumber,
      message: place.message,
    });
    setSentMap((prev) => ({ ...prev, [index]: true }));
  };

  const handleSendAll = async () => {
    for (let i = 0; i < places.length; i++) {
      const place = places[i];
      await axios.post("http://localhost:3000/send-message", {
        phone: place.internationalPhoneNumber,
        message: place.message,
      });
      setSentMap((prev) => ({ ...prev, [i]: true }));
    }
  };

  return (
    <div className="search-root">
      {/* Header */}
      <motion.header
        className="search-header"
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="header-eyebrow">
          <span className="dot" />
          MARKET CONNECT
          <span className="version">v2.0</span>
        </div>
        <h1 className="header-title">Reach Every<br /><em>Local Business</em></h1>
        <p className="header-sub">Search any location. Message every shop. At once.</p>
      </motion.header>

      {/* Search bar */}
      <motion.div
        className="search-bar-wrap"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="search-bar">
          <span className="search-icon">⌕</span>
          <input
            ref={inputRef}
            type="text"
            placeholder="Enter location, city, or area..."
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            className="search-input"
          />
          <button
            onClick={handleSubmit}
            className={`search-btn ${loading ? "loading" : ""}`}
            disabled={loading}
          >
            {loading ? <span className="spinner" /> : "SCAN"}
          </button>
        </div>
        {places.length > 0 && (
          <div className="result-count">
            <span className="dot green" />
            {places.length} businesses found in <strong>{location}</strong>
          </div>
        )}
      </motion.div>

      {/* Cards Grid */}
      <AnimatePresence>
        {places.length > 0 && (
          <motion.div
            className="cards-grid"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
          >
            {places.map((place, index) => (
              <motion.div
                key={index}
                className={`place-card ${sentMap[index] ? "sent" : ""}`}
                initial={{ opacity: 0, y: 24, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: index * 0.04, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                whileHover={{ y: -2 }}
              >
                <div className="card-index">#{String(index + 1).padStart(2, "0")}</div>

                {sentMap[index] && (
                  <div className="sent-badge">✓ SENT</div>
                )}

                <h2 className="card-name">{place.displayName?.text}</h2>
                <p className="card-phone">{place.internationalPhoneNumber || "No phone"}</p>

                <div className="card-divider" />

                <label className="card-label">MESSAGE</label>
                <textarea
                  value={place.message}
                  onChange={(e) => handleMessageChange(index, e.target.value)}
                  className="card-textarea"
                  placeholder="Type your message..."
                  rows={3}
                />

                <button
                  onClick={() => handleSendOne(index)}
                  className={`card-btn ${sentMap[index] ? "btn-sent" : ""}`}
                  disabled={sentMap[index]}
                >
                  {sentMap[index] ? "✓ Message Sent" : "Send Message →"}
                </button>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Send All */}
      <AnimatePresence>
        {places.length > 0 && (
          <motion.div
            className="send-all-wrap"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ delay: 0.3 }}
          >
            <button className="send-all-btn" onClick={handleSendAll}>
              <span>⚡</span>
              Broadcast to All {places.length} Businesses
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Empty state */}
      {places.length === 0 && !loading && (
        <motion.div
          className="empty-state"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <div className="empty-icon">◎</div>
          <p>Enter a location above to discover businesses</p>
        </motion.div>
      )}
    </div>
  );
}