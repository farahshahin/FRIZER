
import { BrowserRouter, Routes, Route } from "react-router-dom";
import {NominationProvider} from "./context/NominationContext";
import FeedbackPage from "./pages/user/FeedbackPage";
import PredictReactionPage from "./pages/user/PredictReactionPage";
import InvitationPage from "./pages/user/InvitationPage";
import "./styles/nomination-flow.css";
import Navbar from "./components/Navbar";

export default function App() {
  return (
      <BrowserRouter>
        <NominationProvider><Navbar />

        <Routes>
<Route path="/feedback" element={<FeedbackPage/>}/>
<Route path="/guess" element={<PredictReactionPage/>}/>
<Route path="/invite" element={<InvitationPage/>}/>
        </Routes></NominationProvider>
      </BrowserRouter>
  );
}
