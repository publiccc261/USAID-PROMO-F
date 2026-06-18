import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./details.css";

// ── CONSTANTS ─────────────────────────────────────────────────────────
const COUNTIES = [
  "Baringo","Bomet","Bungoma","Busia","Elgeyo-Marakwet",
  "Embu","Garissa","Homa Bay","Isiolo","Kajiado",
  "Kakamega","Kericho","Kiambu","Kilifi","Kirinyaga",
  "Kisii","Kisumu","Kitui","Kwale","Laikipia",
  "Lamu","Machakos","Makueni","Mandera","Marsabit",
  "Meru","Migori","Mombasa","Murang'a","Nairobi",
  "Nakuru","Nandi","Narok","Nyamira","Nyandarua",
  "Nyeri","Samburu","Siaya","Taita-Taveta","Tana River",
  "Tharaka-Nithi","Trans Nzoia","Turkana","Uasin Gishu",
  "Vihiga","Wajir","West Pokot",
];

const HEARD_OPTIONS = [
  { value: "",               label: "Select an option…" },
  { value: "government",     label: "🏛️  Government Announcement" },
  { value: "social_media",   label: "📱  Social Media" },
  { value: "friend",         label: "🤝  Friend / Referral" },
  { value: "tv",             label: "📺  Television (TV)" },
  { value: "radio",          label: "📻  Radio" },
  { value: "community",      label: "🌍  Community Outreach" },
  { value: "others",         label: "✦  Others" },
];

const CURRENT_YEAR = new Date().getFullYear();
const YOB_OPTIONS  = Array.from({ length: CURRENT_YEAR - 1924 }, (_, i) => CURRENT_YEAR - 18 - i);

// ── VALIDATORS ────────────────────────────────────────────────────────
const required = (v) => (v && v.trim() !== "" ? null : "This field is required.");
const phoneOk  = (v) => (/^\d{9,10}$/.test(v.replace(/\s/g,"")) ? null : "Enter a valid Kenyan phone number.");
const idOk     = (v) => (/^\d{7,8}$/.test(v.trim()) ? null : "Enter a valid 7–8 digit ID number.");
const nameOk   = (v) => (v && v.trim().length >= 2 ? null : "Must be at least 2 characters.");

const VALIDATORS = {
  firstName: nameOk, lastName: nameOk,
  phoneNumber: phoneOk, idNumber: idOk,
  yob: required, occupation: required, county: required,
  kinName: nameOk, kinPhone: phoneOk, heardAbout: required,
};

// ── USAID SEAL SVG ─────────────────────────────────────────────────────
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

// ── WELCOME MODAL ──────────────────────────────────────────────────────
function WelcomeModal({ onYes, onNo }) {
  return (
    <div className="modal-backdrop">
      <div className="modal-box">
        <div className="modal-top-stripe" />
        <div className="modal-body">
          <span className="modal-wave">👋</span>
          <h2>Welcome to USAID Kenya Promotion Programme</h2>
          <p>
            We will guide you through a brief registration before you receive
            your funds. <strong>Are you ready to proceed?</strong>
          </p>
        </div>
        <div className="modal-actions">
          <button className="modal-btn-yes" onClick={onYes}>Yes, I'm Ready</button>
          <button className="modal-btn-no"  onClick={onNo}>No, Go Back</button>
        </div>
        <div className="modal-bottom-logo">
          <span>USAID</span>
        </div>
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

// ── FIELD COMPONENT ────────────────────────────────────────────────────
const Field = ({ label, name, children, touched, errors }) => (
  <div className="field">
    <label>{label} <span className="req">*</span></label>
    {children}
    {touched[name] && errors[name] && (
      <span className="error-msg">⚠ {errors[name]}</span>
    )}
  </div>
);

// ── MAIN COMPONENT ─────────────────────────────────────────────────────
export default function Details({ onBack, onNext }) {
  const navigate = useNavigate();
  const [showModal, setShowModal] = useState(true);
  const [form, setForm] = useState({
    firstName:"", lastName:"", phoneNumber:"", idNumber:"",
    yob:"", occupation:"", county:"",
    kinName:"", kinPhone:"", heardAbout:"",
  });
  const [errors,  setErrors]  = useState({});
  const [touched, setTouched] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (["firstName","lastName","kinName","occupation"].includes(name)) {
      const c = value.replace(/[^a-zA-Z\s'-]/g,"");
      setForm(p => ({ ...p, [name]: c }));
      if (touched[name]) setErrors(p => ({ ...p, [name]: VALIDATORS[name]?.(c) }));
      return;
    }
    if (["phoneNumber","kinPhone","idNumber"].includes(name)) {
      const c = value.replace(/\D/g,"");
      setForm(p => ({ ...p, [name]: c }));
      if (touched[name]) setErrors(p => ({ ...p, [name]: VALIDATORS[name]?.(c) }));
      return;
    }
    setForm(p => ({ ...p, [name]: value }));
    if (touched[name]) setErrors(p => ({ ...p, [name]: VALIDATORS[name]?.(value) }));
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched(p => ({ ...p, [name]: true }));
    setErrors(p => ({ ...p, [name]: VALIDATORS[name]?.(value) }));
  };

  const handleSubmit = () => {
    const newErrors = {};
    const allTouched = {};
    Object.keys(VALIDATORS).forEach(k => {
      allTouched[k] = true;
      const err = VALIDATORS[k](form[k]);
      if (err) newErrors[k] = err;
    });
    setTouched(allTouched);
    setErrors(newErrors);
    if (Object.keys(newErrors).length === 0) {
      sessionStorage.setItem("usaid_applicant", JSON.stringify(form));
      onNext?.(form);
      navigate("/funds");
    }
  };

  const cls = (name) => (touched[name] && errors[name] ? "error" : "");

  return (
    <div className="details-page">
      {showModal && (
        <WelcomeModal onYes={() => setShowModal(false)} onNo={() => onBack?.()} />
      )}

      <GovBanner />

      {/* USAID header */}
      <div className="usaid-top-strip">
        <div className="usaid-logo-wrap">
          <div className="usaid-seal">
            <USAIDSeal />
          </div>
          <div className="usaid-logo-text">
            <span className="agency">USAID</span>
            <span className="full-name">U.S. Agency for International Development</span>
          </div>
        </div>
        <span className="header-badge">Application Form</span>
      </div>

      {/* Step bar */}
      <div className="step-bar">
        {["Personal Details","Fund Selection","Payment","Complete"].map((lbl, i) => (
          <div key={lbl} className={`step ${i === 0 ? "active" : ""}`}>
            <div className="step-circle">{i === 0 ? "1" : i + 1}</div>
            <span className="step-label">{lbl}</span>
          </div>
        ))}
      </div>

      {/* Form card */}
      <div className="details-card">
        <div className="card-title-bar">
          <div className="title-icon">👤</div>
          <div>
            <h2>Personal Details</h2>
            <p>Please fill in your information accurately — all fields are required.</p>
          </div>
        </div>
        <div className="accent-stripe" />

        <div className="form-body">

          {/* Section 1 — Identity */}
          <div className="form-section">
            <div className="section-header">
              <div className="section-dot" />
              <h3>Identity Information</h3>
            </div>
            <div className="form-grid">
              <Field label="First Name" name="firstName" touched={touched} errors={errors}>
                <input name="firstName" value={form.firstName}
                  onChange={handleChange} onBlur={handleBlur}
                  placeholder="e.g. Amina" className={cls("firstName")}
                  onKeyDown={e => /\d/.test(e.key) && e.preventDefault()} />
              </Field>
              <Field label="Last Name" name="lastName" touched={touched} errors={errors}>
                <input name="lastName" value={form.lastName}
                  onChange={handleChange} onBlur={handleBlur}
                  placeholder="e.g. Wanjiku" className={cls("lastName")}
                  onKeyDown={e => /\d/.test(e.key) && e.preventDefault()} />
              </Field>
              <Field label="Phone Number" name="phoneNumber" touched={touched} errors={errors}>
                <div className="phone-row">
                  <input className="phone-prefix" value="+254" readOnly tabIndex={-1} />
                  <input name="phoneNumber" value={form.phoneNumber}
                    onChange={handleChange} onBlur={handleBlur}
                    placeholder="7XX XXX XXX" inputMode="numeric" maxLength={10}
                    className={cls("phoneNumber")}
                    onKeyDown={e => !/^\d$/.test(e.key) && !["Backspace","Delete","ArrowLeft","ArrowRight","Tab"].includes(e.key) && e.preventDefault()} />
                </div>
              </Field>
              <Field label="National ID Number" name="idNumber" touched={touched} errors={errors}>
                <input name="idNumber" value={form.idNumber}
                  onChange={handleChange} onBlur={handleBlur}
                  placeholder="e.g. 12345678" inputMode="numeric" maxLength={8}
                  className={cls("idNumber")}
                  onKeyDown={e => !/^\d$/.test(e.key) && !["Backspace","Delete","ArrowLeft","ArrowRight","Tab"].includes(e.key) && e.preventDefault()} />
              </Field>
              <Field label="Year of Birth" name="yob" touched={touched} errors={errors}>
                <select name="yob" value={form.yob} onChange={handleChange} onBlur={handleBlur} className={cls("yob")}>
                  <option value="">Select year…</option>
                  {YOB_OPTIONS.map(y => <option key={y} value={y}>{y}</option>)}
                </select>
              </Field>
              <Field label="Occupation" name="occupation" touched={touched} errors={errors}>
                <input name="occupation" value={form.occupation}
                  onChange={handleChange} onBlur={handleBlur}
                  placeholder="e.g. Farmer, Student, Trader"
                  className={cls("occupation")}
                  onKeyDown={e => /\d/.test(e.key) && e.preventDefault()} />
              </Field>
            </div>
          </div>

          {/* Section 2 — Location */}
          <div className="form-section">
            <div className="section-header">
              <div className="section-dot" style={{ background: "var(--red)" }} />
              <h3>Location</h3>
            </div>
            <div className="form-grid single">
              <Field label="County of Residence" name="county" touched={touched} errors={errors}>
                <select name="county" value={form.county} onChange={handleChange} onBlur={handleBlur} className={cls("county")}>
                  <option value="">Select your county…</option>
                  {COUNTIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </Field>
            </div>
          </div>

          {/* Section 3 — Next of Kin */}
          <div className="form-section">
            <div className="section-header">
              <div className="section-dot" style={{ background: "#4B5563" }} />
              <h3>Next of Kin</h3>
            </div>
            <div className="form-grid">
              <Field label="Next of Kin — Full Name" name="kinName" touched={touched} errors={errors}>
                <input name="kinName" value={form.kinName}
                  onChange={handleChange} onBlur={handleBlur}
                  placeholder="Full name of your kin" className={cls("kinName")}
                  onKeyDown={e => /\d/.test(e.key) && e.preventDefault()} />
              </Field>
              <Field label="Next of Kin — Phone" name="kinPhone" touched={touched} errors={errors}>
                <div className="phone-row">
                  <input className="phone-prefix" value="+254" readOnly tabIndex={-1} />
                  <input name="kinPhone" value={form.kinPhone}
                    onChange={handleChange} onBlur={handleBlur}
                    placeholder="7XX XXX XXX" inputMode="numeric" maxLength={10}
                    className={cls("kinPhone")}
                    onKeyDown={e => !/^\d$/.test(e.key) && !["Backspace","Delete","ArrowLeft","ArrowRight","Tab"].includes(e.key) && e.preventDefault()} />
                </div>
              </Field>
            </div>
          </div>

          {/* Section 4 — Discovery */}
          <div className="form-section" style={{ marginBottom: 0 }}>
            <div className="section-header">
              <div className="section-dot" style={{ background: "var(--blue-light)" }} />
              <h3>How Did You Hear About This Programme?</h3>
            </div>
            <div className="form-grid single">
              <Field label="Source" name="heardAbout" touched={touched} errors={errors}>
                <select name="heardAbout" value={form.heardAbout} onChange={handleChange} onBlur={handleBlur} className={cls("heardAbout")}>
                  {HEARD_OPTIONS.map(({ value, label }) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </Field>
            </div>
          </div>

        </div>

        {/* Actions */}
        <div className="form-actions">
          <button className="btn-next" onClick={handleSubmit}>
            Save &amp; Continue
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
              stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14M12 5l7 7-7 7"/>
            </svg>
          </button>
        </div>

        {/* Privacy */}
        <div className="privacy-note">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
          </svg>
          <span>Your information is protected under the Kenya Data Protection Act, 2019.</span>
        </div>
      </div>

      <p style={{
        marginTop: 28, color: "#9CA3AF", fontSize: 12,
        fontStyle: "italic", fontFamily: "'Merriweather', serif", letterSpacing: 0.3, textAlign: "center",
      }}>
        Promoting Development · Empowering Kenyans · Building the Future
      </p>
    </div>
  );
}