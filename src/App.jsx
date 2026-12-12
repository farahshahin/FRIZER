import { NominationProvider } from "./context/NominationContext";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import FeedbackPage from "./pages/user/FeedbackPage";
import PredictReactionPage from "./pages/user/PredictReactionPage";
import InvitationPage from "./pages/user/InvitationPage";
import "./styles/nomination-flow.css";
import Navbar from "./components/Navbar";
import Nomination from "./pages/Nomination.jsx"
export default function App() {
  return (
      <BrowserRouter>
        <NominationProvider>
            <Navbar />
        <Routes>
            <Route path="/feedback" element={<FeedbackPage/>}/>
            <Route path="/guess" element={<PredictReactionPage/>}/>
            <Route path="/invite" element={<InvitationPage/>}/>
            <Route path="/nomination" element={<Nomination />} />
        </Routes>
      </NominationProvider>
      </BrowserRouter>
  );
}
