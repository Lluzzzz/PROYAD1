import Navbar from "../components/Navbar.jsx";

function MainLayout({ children }) {
  return (
    <div className="app-shell">
      <Navbar />
      <main className="main-content">{children}</main>
    </div>
  );
}

export default MainLayout;
