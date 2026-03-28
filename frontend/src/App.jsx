

import { BrowserRouter, Route, Routes } from "react-router-dom";
import Search from "./components/Search";
import AdminDashboard from "./components/AdminDashboard";
import "./App.css";
import "./motion.css";

function App() {
 return <>
  <BrowserRouter>
     <Routes>
      <Route path="/search" Component={Search}></Route>
      <Route path="/admin" Component={AdminDashboard}></Route>
     </Routes>
    </BrowserRouter>
 </>
}

export default App
