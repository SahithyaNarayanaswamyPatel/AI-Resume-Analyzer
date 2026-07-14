import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";

// import { fetchAppliedJobs } from "../../services/jobs.services"; // to be wired later

const ApplicationsList = () => {
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);

  useEffect(() => {
    // Replace with API logic later
    const mockApplications = [
      {
        jobId: "BACKEND-101",
        jobTitle: "Backend Developer",
        status: "Under Review",
      },
      {
        jobId: "FRONTEND-102",
        jobTitle: "Frontend Developer",
        status: "Applied",
      },
      {
        jobId: "FULLSTACK-103",
        jobTitle: "Full Stack Developer",
        status: "Interview Scheduled",
      },
    ];

    setApplications(mockApplications);

  }, []);

  const handleJobClick = (jobId) => {
    navigate(`/application-details?jobId=${jobId}`);
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "under review":
        return "text-yellow-600 bg-yellow-50";
      case "interview scheduled":
        return "text-green-600 bg-green-50";
      case "applied":
        return "text-blue-600 bg-blue-50";
      default:
        return "text-gray-600 bg-gray-50";
    }
  };

  return (
    <div className="container mx-auto py-8 px-4">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">My Applications</h1>

      <div className="bg-white rounded-lg border shadow-sm">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Job ID</TableHead>
              <TableHead>Job Title</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {applications.map((app) => (
              <TableRow
                key={app.jobId}
                className="cursor-pointer hover:bg-gray-50"
                onClick={() => handleJobClick(app.jobId)}
              >
                <TableCell className="font-medium">#{app.jobId}</TableCell>
                <TableCell>{app.jobTitle}</TableCell>
                <TableCell>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(app.status)}`}>
                    {app.status}
                  </span>
                </TableCell>
                <TableCell>
                  <ArrowRight className="h-4 w-4 text-gray-400" />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};

export default ApplicationsList;
