import React, { useState, useEffect } from "react";
import { Search, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Input } from "../ui/input";
import { fetchAllJobs } from "../../services/user-services/jobs.services";
import Loader from "../ui/loader";

const Jobs = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const loadJobs = async () => {
      try {
        const data = await fetchAllJobs();
        if (Array.isArray(data.jobs)) {
          setJobs(data.jobs);
        } else if (data.jobs) {
          setJobs([data.jobs]);
        }
      } catch (err) {
        console.error("Failed to fetch jobs:", err.message);
      } finally {
        setLoading(false);}
      
    };

    loadJobs();
  }, []);

  const handleJobClick = (jobId) => {
    localStorage.setItem("jobId", jobId); // ✅ Store jobId persistently
    navigate(`/job-details?id=${jobId}`);
  };

  const filteredJobs = jobs.filter((job) =>
    job.jobTitle?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="container mx-auto py-8 px-4">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Jobs</h1>

      <div className="relative mb-8">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
        <Input
          type="text"
          placeholder="Search for jobs..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10 w-full md:w-96"
        />
      </div>
      {loading ? (
        <Loader />
      ) : (
      <div className="space-y-4">
        {filteredJobs.length > 0 ? (
          filteredJobs.map((job) => (
            <div
              key={job.jobId}
              onClick={() => handleJobClick(job.jobId)}
              className="flex items-center justify-between p-4 bg-white rounded-lg border border-gray-200 hover:border-blue-600 hover:shadow-md transition-all cursor-pointer"
            >
              <div className="space-y-1">
                <h3 className="font-semibold text-lg text-gray-900">{job.jobTitle}</h3>
                <p className="text-gray-600">{job.jobRole}</p>
                <p className="text-gray-500">{job.companyName}</p>
              </div>
              <ArrowRight className="text-gray-400 hover:text-blue-600" size={24} />
            </div>
          ))
        ) : (
          <p className="text-gray-500">No jobs found matching your search.</p>
        )}
      </div>
      )}
    </div>
      
  );
};

export default Jobs;
