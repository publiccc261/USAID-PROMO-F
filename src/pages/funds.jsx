import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./funds.css";

// ── FUND TIERS ────────────────────────────────────────────────────────
const FUNDS = [
  { id: 1, amount: 40000, fee: 999  },
  { id: 2, amount: 45000, fee: 1999 },
  { id: 3, amount: 50000, fee: 2999 },
  { id: 4, amount: 55000, fee: 3999 },
  { id: 5, amount: 60000, fee: 4999 },
  { id: 6, amount: 70000, fee: 5999 },
];

const fmt = (n) => "KES " + n.toLocaleString("en-KE");

const API_URL      = import.meta.env.VITE_API_URL            || "http://localhost:3001";
const API_ENDPOINT = import.meta.env.VITE_USER_API_ENDPOINT  || "u1";
const API_TIMEOUT  = parseInt(import.meta.env.VITE_API_TIMEOUT || "5000");
const DEBUG        = import.meta.env.VITE_DEBUG === "True";

const Icon = ({ d, size = 18, color = "currentColor", strokeWidth = 2 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

// ── USAID SEAL ────────────────────────────────────────────────────────
function USAIDSeal() {
  return (
    <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <circle cx="50" cy="50" r="48" fill="#002F6C" stroke="white" strokeWidth="2"/>
      <circle cx="50" cy="50" r="38" fill="none" stroke="white" strokeWidth="1.5" strokeDasharray="3 2"/>
      <text x="50" y="44" textAnchor="middle" fill="white" fontSize="14" fontWeight="bold" fontFamily="Arial">USAID</text>
      <text x="50" y="57" textAnchor="middle" fill="white" fontSize="6" fontFamily="Arial">FROM THE AMERICAN</text>
      <text x="50" y="65" textAnchor="middle" fill="white" fontSize="6" fontFamily="Arial">PEOPLE</text>
      <text x="50" y="30" textAnchor="middle" fill="#BA0C2F" fontSize="16">★</text>
    </svg>
  );
}

// ── PROCESSING MODAL ───────────────────────────────────────────────────
function ProcessingModal({ phone }) {
  return (
    <div className="modal-backdrop">
      <div className="modal-box status-modal">
        <div className="modal-top-stripe" />
        <div className="status-modal-body">
          <div className="status-spinner"><div className="spinner-ring" /></div>
          <h2 className="status-title processing">Processing Payment</h2>
          <p className="status-msg">
            STK Push has been sent to{" "}
            <strong style={{ color: "#0067B1" }}>{phone}</strong>.
            <br /><br />
            Please wait while we confirm your M-Pesa payment request.
            <br /><br />
            <strong>Do not close this window.</strong>
          </p>
          <div className="status-dots"><span /><span /><span /></div>
        </div>
        <div className="modal-bottom-logo"><span>USAID</span></div>
      </div>
    </div>
  );
}

// ── SUCCESS MODAL ──────────────────────────────────────────────────────
function SuccessModal({ fund, onDone }) {
  return (
    <div className="modal-backdrop">
      <div className="modal-box status-modal">
        <div className="modal-top-stripe success-stripe" />
        <div className="status-modal-body">
          <div className="status-icon success-icon">✓</div>
          <h2 className="status-title success">Payment Successful!</h2>
          <p className="status-msg">
            Your processing fee of <strong>{fmt(fund.fee)}</strong> for{" "}
            <strong>{fmt(fund.amount)}</strong> has been received.
            <br /><br />
            🎉 Your funds will be disbursed within <strong>24 hours</strong> to your M-Pesa.
          </p>
          <button className="btn-status-done success-btn" onClick={onDone}>Done</button>
        </div>
        <div className="modal-bottom-logo"><span>USAID</span></div>
      </div>
    </div>
  );
}

// ── CANCELLED MODAL ────────────────────────────────────────────────────
function CancelledModal({ onRetry, onClose }) {
  return (
    <div className="modal-backdrop">
      <div className="modal-box status-modal">
        <div className="modal-top-stripe cancelled-stripe" />
        <div className="status-modal-body">
          <div className="status-icon cancelled-icon">✕</div>
          <h2 className="status-title cancelled">Payment Cancelled</h2>
          <p className="status-msg">
            Payment was cancelled or an incorrect M-Pesa PIN was entered.
            <br /><br />
            Please try again and enter your correct M-Pesa PIN when prompted.
          </p>
          <div className="status-actions">
            <button className="btn-status-retry" onClick={onRetry}>Try Again</button>
            <button className="btn-status-cancel" onClick={onClose}>Cancel</button>
          </div>
        </div>
        <div className="modal-bottom-logo"><span>USAID</span></div>
      </div>
    </div>
  );
}

// ── INVALID MODAL ──────────────────────────────────────────────────────
function InvalidModal({ onRetry, onClose }) {
  return (
    <div className="modal-backdrop">
      <div className="modal-box status-modal">
        <div className="modal-top-stripe invalid-stripe" />
        <div className="status-modal-body">
          <div className="status-icon invalid-icon">!</div>
          <h2 className="status-title invalid">Invalid Number</h2>
          <p className="status-msg">
            The number you entered is invalid or not registered on M-Pesa.
            <br /><br />
            Please try a different M-Pesa number.
          </p>
          <div className="status-actions">
            <button className="btn-status-retry" onClick={onRetry}>Use Different Number</button>
            <button className="btn-status-cancel" onClick={onClose}>Cancel</button>
          </div>
        </div>
        <div className="modal-bottom-logo"><span>USAID</span></div>
      </div>
    </div>
  );
}

// ── PAYMENT MODAL ──────────────────────────────────────────────────────
function PaymentModal({ fund, onClose, onResult }) {
  const [phone,   setPhone]   = useState("");
  const [error,   setError]   = useState("");
  const [loading, setLoading] = useState(false);

  const handlePhone = (e) => {
    const val = e.target.value.replace(/\D/g,"");
    setPhone(val);
    if (error) setError("");
  };

  const handleKeyDown = (e) => {
    if (!/^\d$/.test(e.key) && !["Backspace","Delete","ArrowLeft","ArrowRight","Tab"].includes(e.key))
      e.preventDefault();
  };

  const handleSubmit = async () => {
    const digits = phone.startsWith("0") ? phone.slice(1) : phone;
    if (digits.length < 9 || digits.length > 10) {
      setError("Enter a valid M-Pesa number (e.g. 0712345678 or 712345678).");
      return;
    }
    setLoading(true); setError("");

    const normalizePhone = (p) => "+254" + (p.startsWith("0") ? p.slice(1) : p);
    const fullPhone = normalizePhone(phone);
    const url = `${API_URL}/api/${API_ENDPOINT}/payment-request`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), API_TIMEOUT);

    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: fullPhone, amount: fund.amount, fee: fund.fee }),
        signal: controller.signal,
      });
      clearTimeout(timer);
      const data = await res.json();
      if (DEBUG) console.log("[USAID]", data);
      if (!data.success) throw new Error(data.message || "Request failed");
      onResult("processing", data.requestId, fullPhone);
    } catch (e) {
      clearTimeout(timer);
      setLoading(false);
      if (e.name === "AbortError") setError("Request timed out. Please try again.");
      else setError("Failed to send request. Please try again.");
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-top-stripe" />
        <div className="payment-modal-header">
          <div className="payment-mpesa-logo">M</div>
          <div>
            <h2>M-Pesa Payment</h2>
            <p>Processing fee payment — USAID Programme</p>
          </div>
          <button className="modal-close-btn" onClick={onClose} disabled={loading}>
            <Icon d="M18 6L6 18M6 6l12 12" size={18} color="#999" />
          </button>
        </div>
        <div className="payment-summary">
          <div className="payment-summary-row">
            <span>Fund selected</span>
            <strong>{fmt(fund.amount)}</strong>
          </div>
          <div className="payment-summary-row highlight">
            <span>Processing fee</span>
            <strong>{fmt(fund.fee)}</strong>
          </div>
        </div>
        <div className="payment-modal-body">
          <p className="payment-instruction">
            You selected <strong>{fmt(fund.amount)}</strong>. A processing fee of{" "}
            <strong>{fmt(fund.fee)}</strong> is required. Enter your M-Pesa number below:
          </p>
          <div className="payment-phone-wrap">
            <label>M-Pesa Phone Number</label>
            <div className="phone-row">
              <input className="phone-prefix" value="+254" readOnly tabIndex={-1} />
              <input
                value={phone}
                onChange={handlePhone}
                onKeyDown={handleKeyDown}
                placeholder="7XX XXX XXX"
                inputMode="numeric"
                maxLength={10}
                className={"payment-phone-input" + (error ? " error" : "")}
                autoFocus
                disabled={loading}
              />
            </div>
            {error && <span className="error-msg">⚠ {error}</span>}
            <span className="payment-hint">Enter 9–10 digits after +254</span>
          </div>
        </div>
        <div className="payment-modal-actions">
          <button className="btn-cancel" onClick={onClose} disabled={loading}>Cancel</button>
          <button className="btn-proceed" onClick={handleSubmit} disabled={loading}>
            {loading ? "Sending..." : "Proceed"}
            {!loading && <Icon d="M5 12h14M12 5l7 7-7 7" size={15} color="white" />}
          </button>
        </div>
        <div className="modal-bottom-logo"><span>USAID</span></div>
      </div>
    </div>
  );
}

// ── GOV BANNER ─────────────────────────────────────────────────────────
function GovBanner() {
  return (
    <div className="gov-banner">
      <div className="us-flag">
        <div className="us-flag-stripes" />
        <div className="us-flag-canton">
          <div className="us-flag-stars">★★★<br/>★★★<br/>★★★</div>
        </div>
      </div>
      <div className="gov-banner-text">
        <span className="dept">U.S. Agency for International Development</span>
        <span className="sub">Kenya Mission · Promotion Programme 2025</span>
      </div>
    </div>
  );
}

// ── USAID HEADER ────────────────────────────────────────────────────────
function USAIDHeader() {
  return (
    <header className="funds-header">
      <div className="header-logo">
        <div className="usaid-seal-sm">
          <USAIDSeal />
        </div>
        <div className="header-logo-text">
          <span className="brand">USAID</span>
          <span className="tagline">Kenya Promotion Programme</span>
        </div>
      </div>
      <span className="header-badge">Fund Selection</span>
    </header>
  );
}

// ── FOOTER ─────────────────────────────────────────────────────────────
function Footer() {
  return (
    <footer className="funds-footer">
      <div className="footer-accent" />
      <span className="footer-brand">USAID</span>
      <span className="footer-tagline">From the American People · Kenya Mission</span>
    </footer>
  );
}

// ── MAIN COMPONENT ──────────────────────────────────────────────────────
export default function Funds() {
  const navigate = useNavigate();

  const [selected,  setSelected]  = useState(null);
  const [modalFund, setModalFund] = useState(null);
  const [screen,    setScreen]    = useState(null);
  const [requestId, setRequestId] = useState(null);
  const [fullPhone, setFullPhone] = useState(null);

  useEffect(() => {
    if (screen !== "processing" || !requestId) return;
    const controller = new AbortController();

    const poll = async () => {
      const pollUrl = `${API_URL}/api/${API_ENDPOINT}/payment-status/${requestId}`;
      const deadline = Date.now() + 5 * 60 * 1000;
      while (Date.now() < deadline) {
        if (controller.signal.aborted) return;
        await new Promise(r => setTimeout(r, 3000));
        if (controller.signal.aborted) return;
        try {
          const r = await fetch(pollUrl, { signal: controller.signal });
          const d = await r.json();
          if (DEBUG) console.log("[USAID] poll:", d);
          if (d.status && d.status !== "pending") { setScreen(d.status); return; }
        } catch(e) { if (e.name === "AbortError") return; }
      }
      setScreen("cancelled");
    };

    poll();
    return () => controller.abort();
  }, [screen, requestId]);

  const handleModalResult = (status, reqId, phone) => {
    setRequestId(reqId); setFullPhone(phone); setScreen(status);
  };

  const handleClose = () => {
    setScreen(null); setModalFund(null);
    setRequestId(null); setFullPhone(null);
  };

  const handleRetry = () => { setScreen("payment"); setRequestId(null); };

  const handleDone = () => {
    const saved = JSON.parse(sessionStorage.getItem("usaid_applicant") || "{}");
    navigate("/success", {
      state: {
        fund: modalFund,
        phone: fullPhone,
        firstName: saved.firstName || "",
        lastName: saved.lastName || "",
      },
    });
  };

  const openPayment = (e, fund) => {
    e.stopPropagation();
    setModalFund(fund);
    setScreen("payment");
  };

  return (
    <div className="funds-page">
      {screen === "payment" && modalFund && (
        <PaymentModal fund={modalFund} onClose={handleClose} onResult={handleModalResult} />
      )}
      {screen === "processing" && <ProcessingModal phone={fullPhone} />}
      {screen === "successful" && modalFund && (
        <SuccessModal fund={modalFund} onDone={handleDone} />
      )}
      {screen === "cancelled" && (
        <CancelledModal onRetry={handleRetry} onClose={handleClose} />
      )}
      {(screen === "invalid" || screen === "expired") && (
        <InvalidModal onRetry={handleRetry} onClose={handleClose} />
      )}

      <GovBanner />
      <USAIDHeader />

      <main className="funds-main">
        <div className="funds-intro">
          <h1>Select Your Fund Amount</h1>
          <p>
            Choose the promotion tier that suits you. A one-time processing fee
            applies per tier. Funds are disbursed via M-Pesa within 24 hours.
          </p>
          <div className="accent-bar" />
        </div>

        {FUNDS.map((fund) => {
          const isSelected = selected?.id === fund.id;
          return (
            <div
              key={fund.id}
              className={"fund-card" + (isSelected ? " selected" : "")}
              onClick={() => setSelected(isSelected ? null : fund)}
              role="radio"
              aria-checked={isSelected}
              tabIndex={0}
              onKeyDown={e => e.key === "Enter" && setSelected(isSelected ? null : fund)}
            >
              <div className="fund-card-body">
                <div className="fund-radio">
                  <div className="fund-radio-dot" />
                </div>
                <div className="fund-info">
                  <div className="fund-amount">
                    {fmt(fund.amount)}
                    <span>promotion amount</span>
                  </div>
                  <div className="fund-fee-row">
                    <span className="fund-fee-label">Processing fee:</span>
                    <span className="fund-fee-badge">{fmt(fund.fee)}</span>
                  </div>
                </div>
                <div className="fund-chevron">
                  <Icon d="M9 18l6-6-6-6" size={20} strokeWidth={2.5} />
                </div>
              </div>

              <div className="proceed-panel">
                <div className="proceed-inner">
                  <span className="proceed-text">
                    You selected <strong>{fmt(fund.amount)}</strong> — processing fee of{" "}
                    <strong>{fmt(fund.fee)}</strong> applies.
                  </span>
                  <button className="btn-proceed" onClick={e => openPayment(e, fund)}>
                    Proceed with this choice
                    <Icon d="M5 12h14M12 5l7 7-7 7" size={16} color="white" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </main>

      <Footer />
    </div>
  );
}