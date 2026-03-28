
import {BrowserRouter, Route, Routes} from "react-router-dom"
import Search from "./components/Search"

function App() {
 return <>
  <BrowserRouter>
     <Routes>
      <Route path="/search" Component={Search}></Route>
     </Routes>
    </BrowserRouter>
 </>
}

export default App
