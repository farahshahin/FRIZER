import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import FlowGuard from "./components/common/FlowGuard";
import HomePage from "./pages/HomePage";
import { NominationProvider } from "./context/NominationContext";
import Footer from "./components/Footer";
import Navbar from "./components/Navbar";
import "./styles/nomination-flow.css";

const AdminPage = lazy(() => import("./pages/admin/AdminPage"));
const ReceivedInvitationPage = lazy(() => import("./pages/user/ReceivedInvitationPage"));
const FeedbackSuccessPage = lazy(() => import("./pages/user/FeedbackSuccessPage"));
const FeedbackPage = lazy(() => import("./pages/user/FeedbackPage"));
const PredictReactionPage = lazy(() => import("./pages/user/PredictReactionPage"));
const InvitationPage = lazy(() => import("./pages/user/InvitationPage"));
const Nomination = lazy(() => import("./pages/Nomination"));

function PageLoading() {
  const { i18n } = useTranslation();
  return <div className="container py-5 text-center" role="status">
    {i18n.language?.startsWith("ar") ? "جار التحميل…" : "Loading…"}
  </div>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoading />}>
        <Routes>
          <Route path="/admin/login" element={<AdminPage login />} />
          <Route path="/admin/dashboard" element={<AdminPage />} />
          <Route path="/admin/*" element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="*" element={
            <NominationProvider>
              <div className="frizer-app-shell">
                <Navbar />
                <div className="frizer-app-content">
                  <Suspense fallback={<PageLoading />}>
                    <Routes>
                      <Route path="/" element={<HomePage />} />
                      <Route path="/feedback" element={<FeedbackPage />} />
                      <Route path="/guess" element={<FlowGuard step={3}><PredictReactionPage /></FlowGuard>} />
                      <Route path="/invite" element={<FlowGuard step={4}><InvitationPage /></FlowGuard>} />
                      <Route path="/nomination" element={<FlowGuard step={2}><Nomination /></FlowGuard>} />
                      <Route path="/feedback/success" element={<FeedbackSuccessPage />} />
                      <Route path="/invitation/:token" element={<ReceivedInvitationPage />} />
                      <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                  </Suspense>
                </div>
                <Footer />
              </div>
            </NominationProvider>
          } />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
