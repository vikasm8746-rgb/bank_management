import { BrowserRouter, Route, Routes } from "react-router-dom";
import Account from "./pages/Account";
import Admin from "./pages/Admin";
import Dashboard from "./pages/Dashboard";
import Deposit from "./pages/Deposit";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Profile from "./pages/Profile";
import Register from "./pages/Register";
import Settings from "./pages/Settings";
import Transactions from "./pages/Transactions";
import Transfer from "./pages/Transfer";
import Withdraw from "./pages/Withdraw";
import ThemeToggle from "./components/ThemeToggle";
import { ThemeProvider } from "./context/ThemeContext";
import { ToastProvider } from "./context/ToastContext";
import "./App.css";

function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <BrowserRouter>
          <ThemeToggle />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/account" element={<Account />} />
            <Route path="/account/transfer" element={<Transfer />} />
            <Route path="/account/deposit" element={<Deposit />} />
            <Route path="/account/withdraw" element={<Withdraw />} />
            <Route path="/transactions" element={<Transactions />} />
            <Route path="/account/profile" element={<Profile />} />
            <Route path="/account/settings" element={<Settings />} />
            <Route path="/admin" element={<Admin />} />
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </ThemeProvider>
  );
}

export default App;
