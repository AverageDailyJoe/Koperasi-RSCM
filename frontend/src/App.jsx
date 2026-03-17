import Layout from "./pages/Layout";
import Login from "./pages/users/Login";
import Home from "./pages/users/Home";
import Register from "./pages/users/Sa/RegisterUser";
import UserUpdateForm from "./pages/users/Sa/UserUpdateForm";
import Dashboard from "./pages/users/Sa/Dashboard.jsx";
import DashboardFaskes from "./pages/users/Faskes/DashboardFaskes";
import DasboardKonsulen from "./pages/users/Konsulen/DashboardKonsulen";
import DashboardAdministrasi from "./pages/users/Administrasi/DashboardAdministrasi";
import DashboardAnalis from "./pages/users/Analis/DashboardAnalis";
import Gate from "./pages/users/Gate";
import DashboardSA from "./pages/users/Sa/DashboardSA";

import Create from "./pages/samples/Create";
import Report from "./pages/samples/Report";
import Approve from "./pages/samples/Approve";
import Authorize from "./pages/samples/Authorize";
import Pinjaman from "./pages/transaksi/pinjaman";
import Simpanan from "./pages/transaksi/simpanan";
import Result from "./pages/samples/Result";
import Send from "./pages/samples/Send";
import FaskesResult from "./pages/samples/FaskesResult";
import UserManagement from "./pages/users/Sa/UserManagement";
import EditUser from "./pages/users/Sa/EditUser";
import GateSA from "./pages/users/GateSA";
import Search from "./pages/samples/Search";
import SearchSa from "./pages/samples/SearchSa";
import ListSamFask from "./pages/samples/ListSamFask";
import SampleStatsDashboard from "./pages/samples/SampleStatsDashboard";
import PrintHasil from "./pages/samples/PrintHasil";
import SearchAna from "../src/pages/samples/SearchAna";
import ApprovePinjaman from "./pages/transaksi/ApprovePinjaman";

import AuthRoutes from "./Routes/AuthRoutes";
import GuestRoutes from "./Routes/GuestRoutes";
import Profile from "./pages/users/Profile";
import SampleDashboard from "./pages/samples/SampleDashboard";
import TestDashboard from "./pages/users/Faskes/TestDashboard.jsx";
import AnggotaReport from "./pages/users/Anggota/AnggotaReport.jsx";
import About from "./pages/users/About.jsx";
import { BrowserRouter, Route, Routes } from "react-router-dom";

const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />

          <Route path="/gate" element={<Gate />} />
          <Route path="/faskes-dashboard" element={<DashboardFaskes />} />
          <Route path="/konsulen-dashboard" element={<DasboardKonsulen />} />
          <Route
            path="/administrasi-dashboard"
            element={<DashboardAdministrasi />}
          />
          <Route path="/analis-dashboard" element={<DashboardAnalis />} />
          <Route path="/role" element={<GateSA />} />
          <Route path="/about" element={<About />} />
          <Route path="register" element={<Register />} />
          <Route path="/test-faskes-dashboard" element={<TestDashboard />} />
          <Route path="/sa-dashboard" element={<DashboardSA />} />

          <Route element={<AuthRoutes />}>
            <Route path="register-samples" element={<Create />} />
            <Route path="/usermanagement" element={<UserManagement />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="report-anggota" element={<AnggotaReport />} />
            <Route path="/admin/approve-pjmn" element={<ApprovePinjaman />} />
            <Route path="report" element={<Report />} />
            <Route path="pinjaman" element={<Pinjaman />} />
            <Route path="simpanan" element={<Simpanan />} />
            <Route path="approve-samples" element={<Approve />} />
            <Route path="ana-search-samples" element={<SearchAna />} />
            <Route path="authorize-samples" element={<Authorize />} />
            <Route path="result-entry" element={<Result />} />
            {/*<Route path="faskes-result" element={<FaskesResult />} />*/}
            {/*<Route path="send-samples" element={<Send />} /> */}
            <Route path="edit-user" element={<EditUser />} />
            <Route path="sa-search-sample" element={<SearchSa />} />
            <Route path="authorize" element={<Authorize />} />
            <Route path="search-sample" element={<Search />} />
            <Route path="my-sample" element={<ListSamFask />} />
            <Route path="profile" element={<Profile />} />
            <Route path="update-user-profile" element={<UserUpdateForm />} />
            <Route path="sample-dashboard" element={<SampleDashboard />} />
            <Route path="stats" element={<SampleStatsDashboard />} />
            <Route path="print-hasil" element={<PrintHasil />} />
            {/*<Route path="konsulen-report" element={<KonsulenReport />} /> */}
          </Route>

          <Route element={<GuestRoutes />}>
            <Route path="login" element={<Login />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
};
export default App;
