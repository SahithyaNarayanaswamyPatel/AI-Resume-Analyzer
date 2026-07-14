import React from "react";
import { useNavigate } from "react-router-dom";
import { BriefcaseIcon, FileTextIcon, LogOut } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../../components/ui/card";
import { Button } from "../../../components/ui/button";
import { toast } from "../../../components/ui/use-toast"; // replace with your toast implementation

const Dashboard = () => {
  const navigate = useNavigate();

  const handleViewJobs = () => {
    navigate("/jobs");
  };

  const handleViewApplications = () => {
    navigate("/my-applications");
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    localStorage.removeItem("email");
    localStorage.removeItem("resumeId");
    localStorage.removeItem("resumeName");
    localStorage.removeItem("jobId");

    toast({
      title: "Logged out successfully",
      description: "You have been logged out of your account.",
    });

    navigate("/");
  };

  // const userData = localStorage.getItem("user")
  //   ? JSON.parse(localStorage.getItem("user") || "{}")
  //   : null;

  return (
    <div className="container mx-auto py-8 px-4">
      {/* Top Welcome + Logout */}
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome !
          </h1>
          <p className="text-gray-600 mt-2">
            Manage your job search and applications from one place.
          </p>
        </div>
        <Button
          variant="ghost"
          className="flex items-center gap-1 text-gray-500 hover:text-gray-700"
          onClick={handleLogout}
        >
          <LogOut size={16} />
          Logout
        </Button>
      </div>

      {/* Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Jobs */}
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BriefcaseIcon className="h-6 w-6 text-blue-600" />
              Job Listings
            </CardTitle>
            <CardDescription>
              Browse available positions and their descriptions
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600 mb-4">
              Access all job postings from recruiters and find your next opportunity.
            </p>
            <Button
              onClick={handleViewJobs}
              className="w-full flex items-center justify-center gap-2"
            >
              <BriefcaseIcon className="h-5 w-5" />
              View Jobs
            </Button>
          </CardContent>
        </Card>

        {/* Applications */}
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileTextIcon className="h-6 w-6 text-blue-600" />
              My Applications
            </CardTitle>
            <CardDescription>
              Track your submitted job applications
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600 mb-4">
              Monitor the status of your applications and follow up on opportunities.
            </p>
            <Button
              onClick={handleViewApplications}
              className="w-full flex items-center justify-center gap-2"
            >
              <FileTextIcon className="h-5 w-5" />
              View Applications
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
