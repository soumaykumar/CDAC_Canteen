import Footer from "./components/common/Footer";
import Navbar from "./components/common/Navbar";
import AppRoutes from "./components/routes/AppRoutes";

function App() {
  return (
    <>
    <Navbar/>
      <AppRoutes />
      <Footer/>
    </>
  );
}

export default App;