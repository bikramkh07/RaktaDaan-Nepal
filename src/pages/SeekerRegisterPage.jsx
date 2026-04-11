// src/pages/SeekerRegisterPage.jsx — Seeker Registration
import { useState } from "react";
import { PROVINCES_DATA, getDistricts, getCities } from "../data/mockData";
import { registerAPI } from "../services/api";

export default function SeekerRegisterPage({ t, setPage, handleSeekerLogin, showToast }) {
  const [step,         setStep]         = useState(1);
  const [fullName,     setFullName]     = useState("");
  const [phone,        setPhone]        = useState("");
  const [email,        setEmail]        = useState("");
  const [password,     setPassword]     = useState("");
  const [confirmPw,    setConfirmPw]    = useState("");
  const [showPass,     setShowPass]     = useState(false);
  const [province,     setProvince]     = useState("");
  const [district,     setDistrict]     = useState("");
  const [city,         setCity]         = useState("");
  const [patientWard,  setPatientWard]  = useState("");
  const [rememberMe,   setRememberMe]   = useState(false);

  const provinces = PROVINCES_DATA.en.map(p => p.name);
  const districts = province ? getDistricts(province) : [];
  const cities    = province && district ? getCities(province, district) : [];

  const validateStep1 = () => {
    if (!fullName.trim())       { showToast("Please enter your full name","error");               return false; }
    if (!phone.trim())          { showToast("Please enter your phone number","error");            return false; }
    if (!password)              { showToast("Please create a password","error");                  return false; }
    if (password !== confirmPw) { showToast("Passwords do not match","error");                   return false; }
    if (password.length < 6)    { showToast("Password must be at least 6 characters","error");   return false; }
    return true;
  };

  const next = async () => {
    if (step === 1) {
      if (!validateStep1()) return;
      setStep(2);
    } else if (step === 2) {
      if (!province)    { showToast("Please select a province", "error"); return; }
      if (!district)    { showToast("Please select a district", "error"); return; }
      if (!city)        { showToast("Please select a city", "error");     return; }
      setStep(3);
    } else {
      if (!patientWard.trim()) { showToast("Please enter the patient ward", "error"); return; }

      try {
          const response = await registerAPI({
            role: "seeker",
            name: fullName,
            phone: phone.replace(/\D/g,"").slice(-10),
            email: email.toLowerCase().trim(),
            password,
            district: district || "Kathmandu",
            city: city || district || province || "Kathmandu",
            patient_ward: patientWard.trim(),
          });
          
          handleSeekerLogin(response.user, response.token, rememberMe, "home");
          showToast("✅ Registration complete! You can now find blood or post requests.", "success");
      } catch (e) {
          showToast("Registration failed. Try a different phone.", "error");
      }
    }
  };


  return (
    <div className="main">
      <div className="form-card">
        {/* Header */}
        <div style={{ display:"flex",alignItems:"center",gap:"12px",marginBottom:"1.5rem" }}>
          <div style={{ fontSize:"2rem" }}>🏥</div>
          <div>
            <h2 className="form-title" style={{ marginBottom:0 }}>Register as Seeker</h2>
            <p style={{ fontSize:"0.8rem",color:"var(--muted)",marginTop:2 }}>
              Step {step} of 3 — {step===1 ? "Account Details" : step===2 ? "Location" : "Patient Ward"}
            </p>
          </div>
        </div>

        {/* Progress bar */}
        <div style={{ height:4,background:"var(--surface)",borderRadius:4,marginBottom:"1.75rem",overflow:"hidden" }}>
          <div style={{ height:"100%",width:step===1?"33%":step===2?"66%":"100%",background:"var(--red)",borderRadius:4,transition:"width 0.4s ease" }}/>
        </div>

        <div className="form-grid">
          {step === 1 ? (
            <>
              <div className="form-group"><label>Full Name *</label>
                <input placeholder="e.g. Bikram Khadka"
                  value={fullName} onChange={e=>setFullName(e.target.value)}/></div>
              <div className="form-group"><label>Phone Number *</label>
                <input placeholder="+977-98XXXXXXXX" type="tel"
                  value={phone} onChange={e=>setPhone(e.target.value)}/></div>
              <div className="form-group full"><label>Email (optional)</label>
                <input placeholder="your@email.com" type="email"
                  value={email} onChange={e=>setEmail(e.target.value)}/></div>
              <div className="form-group"><label>Password *</label>
                <div style={{ position:"relative" }}>
                  <input type={showPass?"text":"password"} placeholder="Min 6 characters"
                    value={password} onChange={e=>setPassword(e.target.value)}
                    style={{ paddingRight:"3rem",width:"100%" }}/>
                  <button type="button" onClick={()=>setShowPass(s=>!s)}
                    style={{ position:"absolute",right:"0.75rem",top:"50%",transform:"translateY(-50%)",background:"none",border:"none",cursor:"pointer",fontSize:"1rem",color:"var(--muted)" }}>
                    {showPass?"🙈":"👁️"}</button></div></div>
              <div className="form-group"><label>Confirm Password *</label>
                <input type={showPass?"text":"password"} placeholder="Re-enter password"
                  value={confirmPw} onChange={e=>setConfirmPw(e.target.value)}/></div>
            </>
          ) : step === 2 ? (
            <>
              <div className="form-group full"><label>Province *</label>
                <select value={province} onChange={e=>{ setProvince(e.target.value); setDistrict(""); setCity(""); }}>
                  <option value="">— Select Province —</option>
                  {provinces.map(p=><option key={p}>{p}</option>)}
                </select></div>
              <div className="form-group"><label>District *</label>
                <select value={district} onChange={e=>{ setDistrict(e.target.value); setCity(""); }} disabled={!province}>
                  <option value="">{province?"— Select District —":"Select province first"}</option>
                  {districts.map(d=><option key={d}>{d}</option>)}
                </select></div>
              <div className="form-group"><label>City / Area *</label>
                <select value={city} onChange={e=>setCity(e.target.value)} disabled={!district}>
                  <option value="">{district?"— Select City —":"Select district first"}</option>
                  {cities.map(c=><option key={c}>{c}</option>)}
                </select></div>
            </>
          ) : (
            <>
              <div className="form-group full">
                <label>Patient Ward *</label>
                <input placeholder="e.g. Ward 12, ICU, Maternity Ward"
                  value={patientWard} onChange={e=>setPatientWard(e.target.value)}/>
                <span style={{ fontSize:"0.7rem", color:"var(--muted)", marginTop:4, display:"block" }}>
                  Ward where the patient is admitted (required for blood requests)
                </span>
              </div>

              <div className="form-group full">
                <label style={{ display:"flex",alignItems:"center",gap:"10px",cursor:"pointer",textTransform:"none",letterSpacing:"normal",fontWeight:500 }}>
                  <input type="checkbox" checked={rememberMe} onChange={e=>setRememberMe(e.target.checked)}
                    style={{ width:16,height:16,accentColor:"var(--red)",cursor:"pointer" }}/>
                  Remember Me
                </label></div>
            </>
          )}
        </div>

        <button className="form-submit" onClick={next} style={{ marginTop:"1.25rem" }}>
          {step===3 ? "✅ Complete Registration" : "Continue →"}
        </button>

        <p style={{ textAlign:"center",marginTop:"1rem",fontSize:"0.85rem",color:"var(--muted)" }}>
          Already have an account?{" "}
          <span style={{ color:"var(--red)",cursor:"pointer",fontWeight:600 }}
            onClick={() => setPage("login")}>Login here</span>
        </p>
      </div>
    </div>
  );
}
