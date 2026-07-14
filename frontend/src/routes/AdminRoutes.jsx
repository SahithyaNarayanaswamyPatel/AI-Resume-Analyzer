import { Routes, Route } from "react-router-dom";
import AdminDashboard from "../app/pages/admin/AdminDashboard";
import AddJobPage from "../app/pages/admin/AddJobPage";
//import JobApplications from "../app/pages/admin/JobApplications";
import PrivateRoute from "../components/PrivateRoute";
import AdminLanding from "../app/pages/admin/AdminLanding";
import AdminPostedJobs from "../components/admin/AdminPostedJobs";
import AdminViewApplications from "../components/admin/AdminViewApplications";
//import DisplayPortfolio from "../components/user/PortfolioPage";
import PortfolioPage from "../components/user/PortfolioPage";
import AdminApplicationAnalysis from "../components/admin/AdminApplicationAnalysis";
import ViewResumeLink from "../components/admin/ViewResumeLink";

const AdminRoutes = () => {
  return (
    <Routes>
      <Route path="/admin" element = {<AdminLanding />} />
      <Route path="/admin/dashboard" element={<AdminDashboard />} />
      <Route path="/admin/add-job" element={<AddJobPage />} />
      <Route path="/admin/posted-jobs" element={<AdminPostedJobs />} />
      <Route path="/admin/job-applications" element={<AdminViewApplications />} />
      <Route path="/admin/application-analysis" element={<AdminApplicationAnalysis />} />
      <Route path="/portfolio/:resumeName" element= {<PortfolioPage/>} />
      <Route path="/admin/view-resume-link" element={<ViewResumeLink />} />


      {/*<Route path="/admin/applications" element={<PrivateRoute><JobApplications /></PrivateRoute>} /> */}
    </Routes>
  );
};

export default AdminRoutes;
