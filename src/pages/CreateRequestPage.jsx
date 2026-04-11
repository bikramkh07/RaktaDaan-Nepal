// src/pages/CreateRequestPage.jsx
import { useState } from "react";
import { BLOOD_GROUPS } from "../data/mockData";
import { HOSPITALS } from "../data/hospitalsData";

export default function CreateRequestPage({ t, setPage, addRequest, showToast, currentUser }) {
  const [fd, setFd] = useState({
    seekerName:  currentUser?.name || "",
    patientName: "",
    patientWard: currentUser?.patientWard || "",
    blood:       "B+",
    type:        "urgent",
    hours:       "5",
    hospital:    "",
    location:    "",
    condition:   "",
    units:       "2",
    compensation:"",
    contact:     currentUser?.phone ? `+977-${currentUser.phone}` : "",
    reportPhoto: null,
  });
  const up = (k, v) => setFd(p => ({ ...p, [k]: v }));

  const handlePhotoChange = e => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => up("reportPhoto", ev.target.result);
    reader.readAsDataURL(file);
  };

  // Find matching hospital coordinates
  const getHospitalCoords = (hospitalName) => {
    const match = HOSPITALS.find(h =>
      h.name.toLowerCase().includes(hospitalName.toLowerCase()) ||
      hospitalName.toLowerCase().includes(h.name.toLowerCase())
    );
    return match ? { lat: match.lat, lng: match.lng } : { lat: null, lng: null };
  };

  const submit = () => {
    // Strict Mandatory Check
    if (!fd.seekerName.trim())  { showToast("Seeker name is required", "error"); return; }
    if (!fd.patientName.trim()) { showToast("Patient name is required", "error"); return; }
    if (!fd.patientWard.trim()) { showToast("Patient ward is required", "error"); return; }
    if (!fd.hospital.trim())    { showToast("Hospital name is required", "error"); return; }
    if (!fd.location.trim())    { showToast("Hospital location is required", "error"); return; }
    if (!fd.hours)              { showToast("Time limit is required", "error"); return; }
    if (!fd.units)              { showToast("Units are required", "error"); return; }
    if (!fd.contact.trim())     { showToast("Contact number is required", "error"); return; }
    if (!fd.reportPhoto)        { showToast("Medical report photo is required", "error"); return; }

    const coords = getHospitalCoords(fd.hospital);

    addRequest({
      blood:        fd.blood,
      type:         fd.type,
      hospital:     fd.hospital,
      location:     fd.location,
      hours_left:   Number(fd.hours),
      patient_name: fd.patientName,
      patient_ward: fd.patientWard,
      compensation: Number(fd.compensation) || 0,
      units:        Number(fd.units),
      condition:    fd.condition || "Surgery",
      contact:      fd.contact,
      report_photo: fd.reportPhoto,
      hospital_lat: coords.lat,
      hospital_lng: coords.lng,
      distance:     1.0
    });
    showToast(t("tPosted"), "success");
    // FIX: Redirect seeker to find-blood (was incorrectly going to dashboard-donor)
    setPage("find-blood");
  };


  return (
    <div className="main">
      <div className="form-card">
        <h2 className="form-title">🩸 {t("createTitle")}</h2>
        <p className="form-subtitle">{t("createSub")}</p>

        <div className="form-grid">
          {/* ── Seeker Name ── */}
          <div className="form-group">
            <label>{t("lSeekerName")} *</label>
            <input value={fd.seekerName} onChange={e=>up("seekerName",e.target.value)}
              placeholder={t("seekerNamePH")}/>
          </div>

          {/* ── Patient Name ── */}
          <div className="form-group">
            <label>{t("lPatientName")} *</label>
            <input value={fd.patientName} onChange={e=>up("patientName",e.target.value)}
              placeholder={t("patientNamePH")}/>
          </div>

          {/* ── Patient Ward (NEW) ── */}
          <div className="form-group">
            <label>Patient Ward *</label>
            <input value={fd.patientWard} onChange={e=>up("patientWard",e.target.value)}
              placeholder="e.g. Ward 12, ICU, Maternity"/>
          </div>

          {/* Blood group */}
          <div className="form-group">
            <label>{t("lBloodReq")}</label>
            <select value={fd.blood} onChange={e=>up("blood",e.target.value)}>
              {BLOOD_GROUPS.map(b=><option key={b}>{b}</option>)}
            </select>
          </div>

          {/* Units */}
          <div className="form-group">
            <label>{t("lUnits")} *</label>
            <input type="number" min="1" max="10" value={fd.units}
              onChange={e=>up("units",e.target.value)}/>
          </div>

          {/* Request type */}
          <div className="form-group full">
            <label>{t("lReqType")}</label>
            <div className="radio-group">
              {[["urgent",t("urgentLbl")],["normal",t("normalLbl")]].map(([v,l]) => (
                <div key={v} className={`radio-option ${fd.type===v?"selected":""}`}
                  onClick={()=>up("type",v)}>{l}</div>
              ))}
            </div>
          </div>

          {/* Time limit */}
          <div className="form-group">
            <label>{t("lHours")}</label>
            <input type="number" value={fd.hours} onChange={e=>up("hours",e.target.value)} min="1"/>
          </div>

          {/* Condition */}
          <div className="form-group">
            <label>{t("lCondition")}</label>
            <input value={fd.condition} onChange={e=>up("condition",e.target.value)}
              placeholder={t("condPH")}/>
          </div>

          {/* Hospital */}
          <div className="form-group">
            <label>{t("lHosp")} *</label>
            <input value={fd.hospital} onChange={e=>up("hospital",e.target.value)}
              placeholder={t("hospPH")}/>
          </div>

          {/* Location */}
          <div className="form-group">
            <label>{t("lHospLoc")} *</label>
            <input value={fd.location} onChange={e=>up("location",e.target.value)}
              placeholder={t("locPH")}/>
          </div>

          {/* Medical report */}
          <div className="form-group full">
            <label>{t("lReport")} *</label>
            <div className="upload-box" style={{ cursor:"pointer" }} onClick={() => document.getElementById("report-file").click()}>
              {fd.reportPhoto ? (
                <div style={{ position:"relative", width:"100%" }}>
                  <img src={fd.reportPhoto} style={{ width:"100%", height:140, objectFit:"cover", borderRadius:8 }} alt="Report preview"/>
                  <div style={{ position:"absolute", top:8, right:8, background:"rgba(0,0,0,0.5)", color:"#fff", padding:"4px 8px", borderRadius:4, fontSize:"0.7rem" }}>Click to change</div>
                </div>
              ) : (
                <>
                  <div className="upload-icon">📋</div>
                  <div className="upload-text">
                    {t("uploadClick")}<br/>
                    <span style={{ fontSize:"0.72rem" }}>{t("uploadTypes")}</span>
                  </div>
                </>
              )}
              <input type="file" id="report-file" style={{ display:"none" }} accept="image/*" onChange={handlePhotoChange}/>
            </div>
          </div>

          {/* Compensation */}
          <div className="form-group full">
            <label>{t("lComp")}</label>
            <input type="number" value={fd.compensation}
              onChange={e=>up("compensation",e.target.value)} placeholder={t("compPH")}/>
            <span style={{ fontSize:"0.7rem",color:"var(--muted)",marginTop:4 }}>{t("compNote")}</span>
          </div>

          {/* Contact */}
          <div className="form-group full">
            <label>{t("lContact")} *</label>
            <input value={fd.contact} onChange={e=>up("contact",e.target.value)}
              placeholder={t("contactPH")} type="tel"/>
          </div>


        </div>

        <button className="form-submit" onClick={submit} style={{ marginTop:"1.25rem" }}>
          {t("btnPost")}
        </button>

        {fd.type === "urgent" && (
          <div style={{ background:"var(--urgent-bg)",border:"1px solid var(--urgent-border)",borderRadius:8,padding:"0.875rem",marginTop:"0.875rem",fontSize:"0.8rem",color:"var(--red-dark)",lineHeight:1.6 }}>
            {t("urgentNote")}
          </div>
        )}
      </div>
    </div>
  );
}
