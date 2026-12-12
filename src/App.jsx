import { BrowserRouter, Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import Nomination from "./pages/Nomination.jsx"
export default function App() {
  return (
      <BrowserRouter>
        <Navbar />

        <Routes>

            <Route path="/nomination" element={<Nomination />} />

        </Routes>
      </BrowserRouter>
  );
}
