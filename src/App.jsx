import AdminPage from "./pages/admin/AdminPage";
import ReceivedInvitationPage from "./pages/user/ReceivedInvitationPage";
import FlowGuard from "./components/common/FlowGuard";
import FeedbackSuccessPage from "./pages/user/FeedbackSuccessPage";
import HomePage from "./pages/HomePage";
import { NominationProvider } from "./context/NominationContext";
import Footer from "./components/Footer";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import FeedbackPage from "./pages/user/FeedbackPage";
import PredictReactionPage from "./pages/user/PredictReactionPage";
import InvitationPage from "./pages/user/InvitationPage";
import "./styles/nomination-flow.css";
import Navbar from "./components/Navbar";
import Nomination from "./pages/Nomination.jsx"
export default function App() {
  return (
      <BrowserRouter>
        <Routes>
<Route path="/admin/login" element={<AdminPage login/>}/>
<Route path="/admin/dashboard" element={<AdminPage/>}/>
<Route path="/admin/*" element={<Navigate to="/admin/dashboard" replace/>}/>
<Route path="*" element={<NominationProvider>
            <div className="frizer-app-shell">
            <Navbar />
            <div className="frizer-app-content">
        <Routes>
            <Route path="/" element={<HomePage/>}/>
            <Route path="/feedback" element={<FeedbackPage/>}/>
            <Route path="/guess" element={<FlowGuard step={3}><PredictReactionPage/></FlowGuard>}/>
            <Route path="/invite" element={<FlowGuard step={4}><InvitationPage/></FlowGuard>}/>
            <Route path="/nomination" element={<FlowGuard step={2}><Nomination /></FlowGuard>} />
        <Route path="/feedback/success" element={<FeedbackSuccessPage/>}/>
            <Route path="/invitation/:token" element={<ReceivedInvitationPage/>}/>
            <Route path="*" element={<Navigate to="/" replace/>}/>
        </Routes>
            </div>
            <Footer />
            </div>
      </NominationProvider>}/>
</Routes>
      </BrowserRouter>
  );
}
