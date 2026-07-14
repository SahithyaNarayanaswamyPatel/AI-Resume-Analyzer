import React from "react";
import { useNavigate } from "react-router-dom";
import { PlusCircle, FileTextIcon, LogOut } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../../components/ui/card";
import { Button } from "../../../components/ui/button";
import { toast } from "../../../components/ui/use-toast"; // your toast utility

const AdminDashboard = () => {
  const navigate = useNavigate();

  const handlePostJob = () => {
    navigate("/admin/add-job");
  };

  const handleViewApplications = () => {
    navigate("/admin/posted-jobs ");
  };

  const handleLogout = () => {
    localStorage.removeItem("user");

    toast({
      title: "Logged out successfully",
      description: "You have been logged out of your account.",
    });

    navigate("/");
  };

  return (
    <div className="container mx-auto py-8 px-4">
      {/* Header + Logout */}
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome, Recruiter!
          </h1>
          <p className="text-gray-600 mt-2">
            Manage your job postings and view applicant submissions here.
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

      {/* Admin Options */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Post Job */}
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PlusCircle className="h-6 w-6 text-blue-600" />
              Post New Job
            </CardTitle>
            <CardDescription>
              Create and publish new job listings for applicants
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600 mb-4">
              Easily add new job roles and make them visible to candidates.
            </p>
            <Button
              onClick={handlePostJob}
              className="w-full flex items-center justify-center gap-2"
            >
              <PlusCircle className="h-5 w-5" />
              Post New Job
            </Button>
          </CardContent>
        </Card>

        {/* View Applications */}
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileTextIcon className="h-6 w-6 text-blue-600" />
              View Applications
            </CardTitle>
            <CardDescription>
              Check applicant resumes and track submissions
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600 mb-4">
              Review the resumes submitted by users for your posted jobs.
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

export default AdminDashboard;
