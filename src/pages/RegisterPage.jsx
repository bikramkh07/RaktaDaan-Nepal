// src/pages/RegisterPage.jsx  — Donor Registration ONLY
import { useState } from "react";
import { BLOOD_GROUPS, PROVINCES_DATA, getDistricts, getCities } from "../data/mockData";
import { registerAPI } from "../services/api";

export default function RegisterPage({ t, handleDonorLogin, showToast, donorAvail, setDonorAvail }) {
  const [step,         setStep]         = useState(1);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [fullName,     setFullName]     = useState("");
  const [phone,        setPhone]        = useState("");
  const [email,        setEmail]        = useState("");
  const [bloodGroup,   setBloodGroup]   = useState("B+");
  const [lastDon,      setLastDon]      = useState("");
  const [password,     setPassword]     = useState("");
  const [confirmPw,    setConfirmPw]    = useState("");
  const [showPass,     setShowPass]     = useState(false);
  const [province,     setProvince]     = useState("");
  const [district,     setDistrict]     = useState("");
  const [city,         setCity]         = useState("");
  const [rememberMe,   setRememberMe]   = useState(false);

  const provinces = PROVINCES_DATA.en.map(p => p.name);
  const districts = province ? getDistricts(province) : [];
  const cities    = province && district ? getCities(province, district) : [];

  const handlePhotoChange = e => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => setPhotoPreview(ev.target.result);
    reader.readAsDataURL(file);
  };

  const validateStep1 = () => {
    if (!fullName.trim())         { showToast("Please enter your full name","error");                    return false; }
    if (!phone.trim())            { showToast("Please enter your phone number","error");                 return false; }
    if (!password)                { showToast("Please create a password","error");                       return false; }
    if (password !== confirmPw)   { showToast("Passwords do not match","error");                        return false; }
    if (password.length < 6)      { showToast("Password must be at least 6 characters","error");        return false; }
    return true;
  };

  const next = async () => {
    if (step === 1) {
      if (!validateStep1()) return;
      setStep(2);
    } else {
      try {
        const response = await registerAPI({
          role: "donor",
          name: fullName,
          phone: phone.replace(/\D/g,"").slice(-10),
          email: email.toLowerCase().trim(),
          password,
          blood: bloodGroup,
          district: district || "Kathmandu",
          city: city || district || province || "Kathmandu",
        });

        handleDonorLogin(response.user, response.token, rememberMe);
        showToast(t("tRegDone"), "success");
      } catch (e) {
        showToast("Registration failed. Try a different phone.", "error");
      }
    }
  };

  return (
    <div className="main">
      <div className="form-card">
        <div style={{ display:"flex",alignItems:"center",gap:"12px",marginBottom:"1.5rem" }}>
          <div style={{ fontSize:"2rem" }}>❤️</div>
          <div>
            <h2 className="form-title" style={{ marginBottom:0 }}>{t("regDonorTitle")}</h2>
            <p style={{ fontSize:"0.8rem",color:"var(--muted)",marginTop:2 }}>
              {t("stepLbl")} {step} {t("ofLbl")} 2 — {step===1 ? t("step1") : t("step2")}
            </p>
          </div>
        </div>

        {/* Progress bar */}
        <div style={{ height:4,background:"var(--surface)",borderRadius:4,marginBottom:"1.75rem",overflow:"hidden" }}>
          <div style={{ height:"100%",width:step===1?"50%":"100%",background:"var(--red)",borderRadius:4,transition:"width 0.4s ease" }}/>
        </div>

        <div className="form-grid">
          {step === 1 ? (
            <>
              {/* Photo */}
              <div className="form-group full">
                <label>{t("lPhoto")}</label>
                <div className="upload-box" style={{ padding:"1rem" }}
                  onClick={() => document.getElementById("reg-photo").click()}>
                  {photoPreview
                    ? <img src={photoPreview} className="photo-preview" alt="preview"/>
                    : <div className="upload-icon">📷</div>}
                  <div className="upload-text">
                    {photoPreview ? "✅ Photo uploaded — click to change" : t("photoNote")}
                    <br/><span style={{ fontSize:"0.72rem" }}>JPG, PNG up to 5MB</span>
                  </div>
                  <input id="reg-photo" type="file" accept="image/*"
                    style={{ display:"none" }} onChange={handlePhotoChange}/>
                </div>
              </div>
              <div className="form-group"><label>{t("lName")}</label>
                <input placeholder={t("namePH")} value={fullName} onChange={e=>setFullName(e.target.value)}/></div>
              <div className="form-group"><label>{t("lPhone")}</label>
                <input placeholder="+977-98XXXXXXXX" type="tel" value={phone} onChange={e=>setPhone(e.target.value)}/></div>
              <div className="form-group full"><label>{t("lEmail")}</label>
                <input placeholder={t("emailPH")} type="email" value={email} onChange={e=>setEmail(e.target.value)}/></div>
              <div className="form-group"><label>{t("lBlood2")}</label>
                <select value={bloodGroup} onChange={e=>setBloodGroup(e.target.value)}>
                  {BLOOD_GROUPS.map(b=><option key={b}>{b}</option>)}
                </select></div>
              <div className="form-group"><label>{t("lLastDon")}</label>
                <input type="date" value={lastDon} onChange={e=>setLastDon(e.target.value)}/></div>
              <div className="form-group"><label>{t("lPass")}</label>
                <div style={{ position:"relative" }}>
                  <input type={showPass?"text":"password"} placeholder="Min 6 characters"
                    value={password} onChange={e=>setPassword(e.target.value)}
                    style={{ paddingRight:"3rem",width:"100%" }}/>
                  <button type="button" onClick={()=>setShowPass(s=>!s)}
                    style={{ position:"absolute",right:"0.75rem",top:"50%",transform:"translateY(-50%)",background:"none",border:"none",cursor:"pointer",fontSize:"1rem",color:"var(--muted)" }}>
                    {showPass?"🙈":"👁️"}
                  </button>
                </div></div>
              <div className="form-group"><label>{t("lConfirmPass")}</label>
                <input type={showPass?"text":"password"} placeholder="Re-enter password"
                  value={confirmPw} onChange={e=>setConfirmPw(e.target.value)}/></div>
              <div className="form-group full">
                <label>{t("lWaVerify")}</label>
                <div style={{ display:"flex",gap:"0.5rem" }}>
                  <input placeholder={t("otpPH")} style={{ flex:1 }}/>
                  <button style={{ background:"#1A7A4A",color:"#fff",border:"none",borderRadius:8,padding:"0 0.875rem",cursor:"pointer",fontSize:"0.8rem",fontWeight:600,whiteSpace:"nowrap",fontFamily:"inherit" }}
                    onClick={() => showToast(t("tOTP"),"success")}>{t("btnSendWa")}</button>
                </div>
                <span style={{ fontSize:"0.7rem",color:"var(--muted)",marginTop:4 }}>{t("waNote")}</span>
              </div>
            </>
          ) : (
            <>
              <div className="form-group full">
                <label>{t("lProvince")}</label>
                <select value={province} onChange={e=>{ setProvince(e.target.value); setDistrict(""); setCity(""); }}>
                  <option value="">— Select Province —</option>
                  {provinces.map(p=><option key={p}>{p}</option>)}
                </select></div>
              <div className="form-group">
                <label>{t("lDistrict2")}</label>
                <select value={district} onChange={e=>{ setDistrict(e.target.value); setCity(""); }} disabled={!province}>
                  <option value="">{province?"— Select District —":"Select province first"}</option>
                  {districts.map(d=><option key={d}>{d}</option>)}
                </select></div>
              <div className="form-group">
                <label>{t("lCity")}</label>
                <select value={city} onChange={e=>setCity(e.target.value)} disabled={!district}>
                  <option value="">{district?"— Select City —":"Select district first"}</option>
                  {cities.map(c=><option key={c}>{c}</option>)}
                </select></div>
              <div className="form-group full">
                <label>{t("lAvailStatus")}</label>
                <div className="toggle-wrap">
                  <div>
                    <div className="toggle-label">{t("availOn")}</div>
                    <div style={{ fontSize:"0.76rem",color:"var(--muted)" }}>{t("availOnDesc")}</div>
                  </div>
                  <button className={`toggle ${donorAvail?"on":"off"}`} onClick={()=>setDonorAvail(a=>!a)}/>
                </div></div>
              <div className="form-group full">
                <label>{t("lGPS")}</label>
                <button style={{ background:"var(--surface)",border:"1.5px dashed var(--border)",borderRadius:8,padding:"0.875rem",cursor:"pointer",fontSize:"0.875rem",color:"var(--gray)",fontFamily:"inherit" }}
                  onClick={() => showToast(t("tGPS"),"info")}>{t("btnGPS")}</button></div>
              <div className="form-group full">
                <label style={{ display:"flex",alignItems:"center",gap:"10px",cursor:"pointer",textTransform:"none",letterSpacing:"normal",fontWeight:500 }}>
                  <input type="checkbox" checked={rememberMe} onChange={e=>setRememberMe(e.target.checked)}
                    style={{ width:16,height:16,accentColor:"var(--red)",cursor:"pointer" }}/>
                  {t("rememberMe")}
                </label></div>
            </>
          )}
        </div>

        <button className="form-submit" onClick={next} style={{ marginTop:"1.25rem" }}>
          {step===1 ? t("btnContinue") : t("btnComplete")}
        </button>

        <p style={{ textAlign:"center",marginTop:"1rem",fontSize:"0.85rem",color:"var(--muted)" }}>
          {t("alreadyReg")}{" "}
          <span style={{ color:"var(--red)",cursor:"pointer",fontWeight:600 }}
            onClick={() => { window.dispatchEvent(new CustomEvent("goto-login",{detail:"donor"})); }}>
            {t("goToLogin")}
          </span>
        </p>
      </div>
    </div>
  );
}
