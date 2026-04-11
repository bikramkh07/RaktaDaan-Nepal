// src/App.jsx
// ─────────────────────────────────────────────────────────────
//  APP COMPONENT (API Integrated)
// ─────────────────────────────────────────────────────────────
import { useState, useRef, useEffect } from "react";
import "./index.css";

import T from "./translations";
import * as API from "./services/api";

import Navbar             from "./components/Navbar";
import NotifPanel         from "./components/NotifPanel";
import Toast              from "./components/Toast";
import ErrorBoundary      from "./ErrorBoundary";

import HomePage           from "./pages/HomePage";
import FindBloodPage      from "./pages/FindBloodPage";
import FindDonorsPage     from "./pages/FindDonorsPage";
import CreateRequestPage  from "./pages/CreateRequestPage";
import RegisterPage       from "./pages/RegisterPage";
import SeekerRegisterPage from "./pages/SeekerRegisterPage";
import LoginPage          from "./pages/LoginPage";
import DonorDashboard     from "./pages/DonorDashboard";
import SeekerDashboard    from "./pages/SeekerDashboard";
import HeroesPage         from "./pages/HeroesPage";
import HospitalPortalPage from "./pages/HospitalPortalPage";

// ── localStorage helpers ───────────────────────────────────────
const TOKEN_KEY  = "raktadaan_token";
const DONOR_KEY  = "raktadaan_donor";
const SEEKER_KEY = "raktadaan_seeker";
const LANG_KEY   = "raktadaan_lang";
const SEEKER_VISITED_KEY = "raktadaan_seeker_visited";

const lsGet   = k     => { try { return JSON.parse(localStorage.getItem(k)); }   catch { return null; } };
const lsSet   = (k,v) => { try { localStorage.setItem(k,JSON.stringify(v)); }    catch {} };
const lsClear = k     => { try { localStorage.removeItem(k); }                    catch {} };

// ──────────────────────────────────────────────────────────────
export default function App() {
  const [page,        setPage]       = useState("home");
  const [lang,        setLang]       = useState(lsGet(LANG_KEY) ?? "en");
  const [donorUser,   setDonorUser]  = useState(lsGet(DONOR_KEY) ?? null);
  const [seekerUser,  setSeekerUser] = useState(lsGet(SEEKER_KEY) ?? null);
  const [donorAvail,  setDonorAvail] = useState(donorUser?.available ?? true);
  
  const [notifOpen,   setNotifOpen]  = useState(false);
  const [requests,    setRequests]   = useState([]);
  const [donors,      setDonors]     = useState([]);
  const [hospitals,   setHospitals]  = useState([]);
  const [bloodStock,  setBloodStock] = useState({});
  const [toast,       setToast]      = useState({ show:false, msg:"", type:"success" });
  const [loginInitialTab, setLoginInitialTab] = useState("seeker");
  const [loginContext, setLoginContext] = useState("");
  const [notifications, setNotifications] = useState([]);
  const [donorDonationsMap, setDonorDonationsMap] = useState({});

  const toastTimer = useRef(null);

  const t  = key => T[lang][key] ?? key;
  const np = lang === "np";

  const showToast = (msg, type="success") => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast({ show:true, msg, type });
    toastTimer.current = setTimeout(() => setToast(s=>({...s,show:false})), 3500);
  };

  // ── Load Initial Data from API ────────────────────────────
  useEffect(() => {
    loadData();
    if (lsGet(TOKEN_KEY)) {
      loadUser();
    }
  }, []);

  const loadData = async () => {
    try {
      const [reqRes, donRes, hospRes] = await Promise.all([
         API.fetchRequestsAPI(),
         API.fetchDonorsAPI(),
         API.fetchHospitalsAPI()
      ]);
      setRequests(reqRes);
      setDonors(donRes);
      setHospitals(hospRes);
      
      // Compute bloodStock locally from hospital stock arrays
      const stockMap = {};
      hospRes.forEach(h => {
          stockMap[h.id] = {};
          h.blood_stocks.forEach(bs => {
              stockMap[h.id][bs.blood_group] = bs.units;
          });
      });
      setBloodStock(stockMap);
    } catch (e) {
      console.error("Failed to fetch initial data", e);
    }
  };

  const loadUser = async () => {
      try {
          const user = await API.fetchUserAPI();
          if (user.role === 'donor') {
              setDonorUser(user);
              setDonorAvail(user.available);
          } else {
              setSeekerUser(user);
          }
          const notifs = await API.fetchNotificationsAPI();
          setNotifications(notifs);
      } catch (e) {
          console.error("Auth token invalid", e);
          lsClear(TOKEN_KEY);
      }
  };

  useEffect(() => { lsSet(LANG_KEY, lang); }, [lang]);

  // Handle events from Navbar/Components
  useEffect(() => {
    const gotoLogin = e => { setLoginInitialTab(e?.detail ?? "donor"); setLoginContext(""); setPage("login"); };
    const setTab = e => { setLoginInitialTab(e?.detail ?? "seeker"); setLoginContext(""); };

    window.addEventListener("goto-login", gotoLogin);
    window.addEventListener("set-login-tab", setTab);
    return () => {
      window.removeEventListener("goto-login", gotoLogin);
      window.removeEventListener("set-login-tab", setTab);
    };
  }, []);

  // ── Auth Handlers ─────────────────────────────────────────
  const handleDonorLogin = (donorObj, token, remember=false) => {
    localStorage.setItem(TOKEN_KEY, token); // Always save token
    setDonorUser(donorObj);
    setDonorAvail(donorObj.available ?? true);
    if (remember) lsSet(DONOR_KEY, donorObj);
    setPage("dashboard-donor");
  };

  const handleSeekerLogin = (seekerObj, token, remember=false, dest=null) => {
    localStorage.setItem(TOKEN_KEY, token); // Always save token
    setSeekerUser(seekerObj);
    if (remember) lsSet(SEEKER_KEY, seekerObj);
    lsSet(SEEKER_VISITED_KEY, "1"); 
    setPage(dest || "home"); 
  };

  const handleSignOut = async () => {
    try { await API.logoutAPI(); } catch (e) {}
    localStorage.removeItem(TOKEN_KEY);
    lsClear(DONOR_KEY);
    lsClear(SEEKER_KEY);
    setDonorUser(null);
    setSeekerUser(null);
    setPage("home");
    showToast(t("tLogout"), "info");
  };

  // ── Navigation ────────────────────────────────────────────
  const requestBloodNav = () => {
    if (seekerUser) { setPage("create-request"); return; }
    if (lsGet(SEEKER_VISITED_KEY)) {
      setLoginInitialTab("seeker");
      setLoginContext("request");
      setPage("login");
    } else {
      setPage("register-seeker");
    }
  };

  // ── Request Mutations ────────────────────────────────────
  const addRequest = async (formData) => {
      try {
          const newReq = await API.createRequestAPI(formData);
          setRequests(prev => [newReq, ...prev]);
      } catch (e) {
          showToast("Failed to create request", "error");
      }
  };

  const acceptRequest = async (reqId) => {
      try {
          const updatedReq = await API.acceptRequestAPI(reqId);
          setRequests(prev => prev.filter(r => r.id !== reqId));
          if (donorUser) {
              const updatedUser = { ...donorUser, donations: (donorUser.donations??0)+1 };
              setDonorUser(updatedUser);
              setDonorDonationsMap(prev => ({ ...prev, [donorUser.name]:(prev[donorUser.name]??0)+1 }));
          }
      } catch (e) {
          showToast("Failed to accept request", "error");
      }
  };

  const markReceived = async (reqId, donorName, donorPhoto=null) => {
      try {
          const updatedReq = await API.markReceivedAPI(reqId);
          setRequests(prev => prev.map(r => r.id === reqId ? {...r, received: 1, donor_name: donorName} : r));
          showToast(t("tReceived"), "success");
      } catch (e) {
          showToast("Failed to mark as received", "error");
      }
  };

  // Update donor availability API
  const updateAvailability = async (avail) => {
      try {
          await API.updateAvailabilityAPI(avail);
          setDonorAvail(avail);
      } catch (e) {
          showToast("Failed to update status", "error");
      }
  };

  const heroes = requests.filter(r => r.received);
  const common = { t, np, lang, showToast };

  const renderPage = () => {
    switch (page) {
      case "home":
        return <HomePage {...common} setPage={setPage} requestBloodNav={requestBloodNav} requests={requests} heroes={heroes} markReceived={markReceived} acceptRequest={acceptRequest} donorUser={donorUser} seekerUser={seekerUser}/>;
      case "find-blood":
        return <FindBloodPage {...common} requests={requests} donors={donors} markReceived={markReceived} acceptRequest={acceptRequest} userRole={donorUser?"donor":seekerUser?"seeker":null} setPage={setPage} guardedNav={dest => { if(!seekerUser&&!donorUser){setPage("login");}else{setPage(dest);} }} bloodStock={bloodStock} hospitals={hospitals}/>;
      case "heroes":
        return <HeroesPage {...common} heroes={heroes} donorDonations={donorDonationsMap}/>;
      case "hospital-portal":
        return <HospitalPortalPage {...common} bloodStock={bloodStock} setBloodStock={setBloodStock}/>;
      case "login":
        return <LoginPage {...common} setPage={setPage} handleDonorLogin={handleDonorLogin} handleSeekerLogin={handleSeekerLogin} initialTab={loginInitialTab} context={loginContext}/>;
      case "register":
        return <RegisterPage {...common} handleDonorLogin={handleDonorLogin} donorAvail={donorAvail} setDonorAvail={updateAvailability}/>;
      case "register-seeker":
        return <SeekerRegisterPage {...common} setPage={setPage} handleSeekerLogin={handleSeekerLogin}/>;
      case "create-request":
        if (!seekerUser) { requestBloodNav(); return null; }
        return <CreateRequestPage {...common} setPage={setPage} addRequest={addRequest} currentUser={seekerUser}/>;
      case "dashboard-seeker":
        if (!seekerUser) { setLoginInitialTab("seeker"); setPage("login"); return null; }
        return <SeekerDashboard {...common} setPage={setPage} requests={requests.filter(r=>r.user_id===seekerUser.id)} donors={donors} markReceived={markReceived} acceptRequest={acceptRequest}/>;
      case "dashboard-donor":
        if (!donorUser) { setLoginInitialTab("donor"); setPage("login"); return null; }
        return <DonorDashboard {...common} requests={requests} markReceived={markReceived} acceptRequest={acceptRequest} donorAvail={donorAvail} setDonorAvail={updateAvailability} donorPhoto={donorUser.photo} donorName={donorUser.name} donorBlood={donorUser.blood} donorDonations={donorUser.donations??0} donorUser={donorUser}/>;
      case "find-donors":
        return <FindDonorsPage {...common} requests={requests} donors={donors} markReceived={markReceived} acceptRequest={acceptRequest} userRole={donorUser?"donor":seekerUser?"seeker":null} bloodStock={bloodStock} hospitals={hospitals}/>;
      default:
        return <HomePage {...common} setPage={setPage} requestBloodNav={requestBloodNav} requests={requests} heroes={heroes} markReceived={markReceived} acceptRequest={acceptRequest} donorUser={donorUser} seekerUser={seekerUser}/>;
    }
  };

  return (
    <ErrorBoundary>
      <div className={`app${np?" np":""}`}>
        <Navbar page={page} setPage={setPage} lang={lang} setLang={setLang} donorUser={donorUser} seekerUser={seekerUser} notifOpen={notifOpen} setNotifOpen={setNotifOpen} handleSignOut={handleSignOut} t={t} notifCount={notifications.filter(n => n.unread).length} />
        {renderPage()}
        <footer className="footer">
          <p>🩸 <strong>RaktaDaan Nepal</strong> — {t("foot1")}</p>
          <p style={{ marginTop:"0.5rem" }}>{t("foot2")}</p>
        </footer>
        <NotifPanel open={notifOpen} setOpen={setNotifOpen} lang={lang} t={t} notifications={notifications}/>
        <Toast toast={toast}/>
      </div>
    </ErrorBoundary>
  );
}
