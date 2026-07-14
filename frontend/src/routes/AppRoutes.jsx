import { Routes, Route } from "react-router-dom";
import Landing from "../app/pages/user/Landing";
import JobsPage from "../app/pages/user/JobsPage";
import JobDetailsPage from "../app/pages/user/JobDetailsPage";
import ApplicationDetailsPage from "../app/pages/user/ApplicationDetailsPage";
import ApplicationsListPage from "../app/pages/user/ApplicationsListPage";
import SuggestionsPage from "../app/pages/user/SuggestionsPage";
import QuestionnairesPage from "../app/pages/user/QuestionnairesPage";
import Dashboard from "../app/pages/user/Dashboard";
import JobSubmissionSuccessPage from "../app/pages/user/JobSubmissionSuccessPage";
import PortfolioPage from "../components/user/PortfolioPage";

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/jobs" element={<JobsPage />} />
      <Route path="/job-details" element={<JobDetailsPage />} />
      <Route path="/my-applications" element={<ApplicationsListPage />} />
      <Route path="/application-details" element={<ApplicationDetailsPage />} />
      <Route path="/suggestions" element={<SuggestionsPage />} />
      <Route path="/questionnaires" element={<QuestionnairesPage />} /> 
      <Route path="/job-fit-results" element={<JobSubmissionSuccessPage />} />
      {/* <Route path="/portfolio" element={<Portfolio />} /> */}
      <Route path="/portfolio/:resumeName" element={<PortfolioPage />} />
      

    </Routes>
  );
};

export default AppRoutes;
