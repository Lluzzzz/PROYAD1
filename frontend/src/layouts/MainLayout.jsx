import Navbar from "../components/Navbar.jsx";
import PreferenceBar from "../components/PreferenceBar.jsx";

function MainLayout({ children }) {
  return (
    <div className="app-shell">
      <Navbar />
      <main className="main-content">
        <PreferenceBar />
        {children}
      </main>
    </div>
  );
}

export default MainLayout;
