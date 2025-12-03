"use client";
import { useEffect, useState } from "react";
import kindly from "./stuff/kindly.png";
import logo from "./stuff/apple-touch-icon.png"
import Image from "next/image";

export default function Home() {
  const taglines = [
    "One simple action can change a moment.",
    "Give. Receive. Repeat.",
    "Your small act can make someone’s day.",
    "Find numbers. Send tokens. Make someone smile.",
    "Send a token. Spread kindness.",
  ];
  const [numbers, setNumbers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [phone, setPhone] = useState("");
  const [network, setNetwork] = useState("");
  const [toast, setToast] = useState("");
  const [showSplash, setShowSplash] = useState(true);
  const [dialog1, setDialog1] = useState(false);
  const [dialog2, setDialog2] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [processingMessage, setProcessingMessage] = useState("Processing…");
  const [currentTagline, setCurrentTagline] = useState(taglines[0]);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTagline((prev) => {
        const currentIndex = taglines.indexOf(prev);
        const nextIndex = (currentIndex + 1) % taglines.length;
        return taglines[nextIndex];
      });
    }, 7000); // 5000ms = 5 seconds

    return () => clearInterval(interval); // cleanup on unmount
  }, []);


  


  const logos = {
    MTN: "/img/new-mtn.png",
    Airtel: "/img/airtel.png",
    Glo: "/img/glo.jpg",
    "9Mobile": "/img/9mobile.png",
  };

  // --- Fetch numbers from API ---
  const loadNumbers = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/numbers"); // your backend endpoint
      const data = await res.json();
      setNumbers(data);
    } catch (err) {
      console.error(err);
      showToast("Failed to load numbers.");
    } finally {
      setLoading(false);
    }
  };

  // Splash & Dialog logic
  useEffect(() => {
    const skipOnce = sessionStorage.getItem("skipOnboardingOnce") === "yes";
    if (skipOnce) {
      sessionStorage.removeItem("skipOnboardingOnce");
      setShowSplash(false);
      loadNumbers();
      return;
    }

    setTimeout(() => {
      setShowSplash(false);
      if (!localStorage.getItem("visited")) {
        setDialog1(true);
      } else {
        loadNumbers();
      }
    }, 3000);
  }, []);

  // Dialog handlers
  const agree1 = () => {
    setDialog1(false);
    setDialog2(true);
  };
  const disagree = () => {
    alert("You must agree to continue.");
    window.location.href = "about:blank";
  };
  const agree2 = () => {
    setDialog2(false);
    localStorage.setItem("visited", "yes");
    loadNumbers();
  };

  // Toast
  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2000);
  };

  // Form validation
  const validPhone = /^\d{11}$/.test(phone);
  const validNetwork = Object.keys(logos).includes(network);
  const canSubmit = validPhone && validNetwork && !processing;

  // Submit number to API
  const submitNumber = async () => {
    if (!canSubmit) return;

    setProcessing(true);
    setProcessingMessage("Processing…");

    try {
      const res = await fetch("/api/numbers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ number: phone, network }),
      });

      const data = await res.json();

      if (data.error) {
        showToast(data.error);
      } else {
        setPhone("");
        setNetwork("");
        setProcessingMessage("Done!");
        showToast("Number added successfully!");
        loadNumbers(); // refresh list
      }
    } catch (err) {
      console.error(err);
      showToast("Failed to add number.");
    } finally {
      setTimeout(() => {
        setProcessing(false);
        setProcessingMessage("Processing…");
      }, 1000);
    }
  };

  return (
    <main
      style={{
        fontFamily: "Arial, sans-serif",
        position: "relative",
        padding: 20,
      }}
    >
      {/* Splash */}
      {showSplash && (
        <div style={splashStyle}>
          <Image src={kindly} alt="Kindly logo" width={180} height={180} />
          <h2 style={{ position: "fixed", bottom: 100 }}>Kindly</h2>
        </div>
      )}

      {/* Dialogs */}
      {dialog1 && (
        <div style={dialogStyle}>
          <h2>Terms & Conditions</h2>
          <p>By using this platform, you agree to the following:</p>
          <ol style={{ marginBottom: "12px" }}>
            {" "}
            <br />
            <li>Numbers are public and can be viewed and copied by anyone.</li>
            <li>Only submit numbers you own and have permission to share.</li>
            <li>We may remove abusive or suspicious numbers at any time.</li>
            <li>Numbers automatically disappear after 24 hours.</li>
            <li>
              We are not responsible for how others use the numbers listed.
            </li>
          </ol>{" "}
          <br />
          <button onClick={agree1} style={Button}>
            I Agree
          </button>
          <button onClick={disagree} style={Button}>
            I Disagree
          </button>
        </div>
      )}
      {dialog2 && (
        <div style={dialogStyle}>
          <h2>Help Spread Kindness</h2>
          <p style={{ marginBottom: "5px" }}>
            If you receive any token or benefit from this platform, we encourage
            you to share your experience and tell others about it. <br /> Your
            posts and recommendations help more people discover the platform and
            keep the kindness going. <br />
            <br /> Will you help us inspire more kindness?
          </p>
          <button onClick={agree2} style={Button}>
            Yes, I Will
          </button>
          <button onClick={agree2} style={Button}>
            Maybe Later
          </button>
        </div>
      )}

      {/* Loading modal */}
      {loading && !showSplash && !dialog1 && !dialog2 && (
        <div style={loadingModalStyle}>Syncing data…</div>
      )}

      {/* Processing modal */}
      {processing && (
        <div style={processingModalStyle}>{processingMessage}</div>
      )}

      {/* Listing page */}
      {!showSplash && !dialog1 && !dialog2 && !loading && (
        <div>
          <Image src={logo} alt="Kindly logo" width={40} />

          <p style={{ marginBottom: "30px" }}>{currentTagline}</p>
          {[...numbers].reverse().map((item, idx) => (
            <div key={idx} style={numberItemStyle}>
              <img
                src={logos[item.network]}
                width={38}
                style={{ borderRadius: 50 }}
              />
              <span>{item.number}</span>
              <button
                style={{ padding: "10px", borderRadius: 50, border: 0 }}
                onClick={() => {
                  navigator.clipboard.writeText(item.number);
                  showToast("Phone number copied!");
                }}
              >
                <i className="fas fa-copy"></i>
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Floating add button */}
      <div style={addBtnStyle} onClick={() => setShowForm(!showForm)}>
        +
      </div>

      {/* Add form */}
      {showForm && (
        <div style={addFormStyle}>
          <label>Phone number:</label>
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            style={{
              width: "100%",
              marginTop: 5,
              padding: "6px 8px", // smaller padding
              fontSize: 14, // slightly smaller text
              borderRadius: 4, // subtle rounded corners
              border: "1px solid #ccc", // light border
              outline: "none", // remove default focus outline
              boxSizing: "border-box", // ensure proper sizing
            }}
          />

          {!validPhone && phone && (
            <small style={{ color: "red" }}>Must be exactly 11 digits</small>
          )}
          <br />
          <br />
          <label>Network:</label>
          <input
            list="networks"
            value={network}
            onChange={(e) => setNetwork(e.target.value)}
            style={{
              width: "100%",
              marginTop: 5,
              padding: "6px 8px",
              fontSize: 14,
              borderRadius: 4,
              border: "1px solid #ccc",
              outline: "none",
              boxSizing: "border-box",
            }}
          />

          <datalist id="networks">
            <option value="MTN" />
            <option value="Airtel" />
            <option value="Glo" />
            <option value="9Mobile" />
          </datalist>
          <div
            style={{
              width: 40,
              height: 40,
              marginTop: 10,
              backgroundSize: "cover",
              backgroundImage: `url(${logos[network] || ""})`,
              borderRadius: 50,
            }}
          />
          <br />
          <button
            onClick={submitNumber}
            disabled={!canSubmit}
            style={{
              width: "100%",
              padding: 10,
              background: canSubmit ? "#007bff" : "#ccc",
              color: "white",
              border: "none",
              borderRadius: 6,
            }}
          >
            {processing ? "Processing…" : "Kindly!"}
          </button>
        </div>
      )}

      {/* Toast */}
      {toast && <div style={toastStyle}>{toast}</div>}
    </main>
  );
}

/* --- Styles --- */
const splashStyle = {
  position: "fixed",
  inset: 0,
  background: "#fff",
  display: "flex",
  flexDirection: "column",
  justifyContent: "center",
  alignItems: "center",
  zIndex: 3000,
};

const dialogStyle = {
  position: "fixed",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  background: "white",
  width: "88%",
  maxWidth: 400,
  padding: 20,
  borderRadius: 10,
  boxShadow: "0 0 20px rgba(0,0,0,0.25)",
  zIndex: 2500,
  display: "flex",
  flexDirection: "column",
  gap: 10,
};

const loadingModalStyle = {
  position: "fixed",
  inset: 0,
  background: "rgba(255,255,255,0.7)",
  backdropFilter: "blur(6px)",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  zIndex: 2000,
  fontSize: 28,
  fontWeight: "bold",
};

const processingModalStyle = {
  ...loadingModalStyle,
  zIndex: 4000,
};

const numberItemStyle = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  background: "#f6f6f6",
  padding: 10,
  margin: "10px 0",
  borderRadius: 8,
};

const addBtnStyle = {
  position: "fixed",
  bottom: 20,
  right: 20,
  width: 40,
  height: 40,
  borderRadius: "30%",
  background: "orange",
  color: "white",
  fontSize: 20,
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  cursor: "pointer",
  // zIndex: ,
};

const addFormStyle = {
  position: "fixed",
  bottom: 90,
  right: 20,
  background: "white",
  padding: 20,
  borderRadius: 12,
  width: 260,
  boxShadow: "0 0 15px rgba(0,0,0,0.25)",
  zIndex: 1000,
};

const toastStyle = {
  position: "fixed",
  width: "300px",
  bottom: 30,
  left: "50%",
  transform: "translateX(-50%)",
  padding: "12px 20px",
  background: "#333",
  color: "white",
  borderRadius: 6,
  fontSize: 15,
  zIndex: 5000,
  textAlign: "center",
};

const Button = {
  padding: "10px",
  fontSize: "15px",
  border: "none",
  background: "orange",
  borderRadius: 50,
  cursor: "pointer",
};
