import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { fetchPostedJobs } from '../../services/admin-services/fetch-jobs.services'; // Import the fetchPostedJobs service

const LoaderCard = () => (
  <div className="animate-pulse bg-white border border-gray-200 px-6 py-4 rounded-lg">
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-6">
        <div className="h-5 w-20 bg-gray-200 rounded-full" />
        <div className="h-5 w-52 bg-gray-200 rounded" />
      </div>
      <div className="h-5 w-5 bg-gray-200 rounded-full" />
    </div>
  </div>
);

const AdminPostedJobs = () => {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadJobs = async () => {
      try {
        const data = await fetchPostedJobs();
        setJobs(data.jobs || []);
      } catch (err) {
        console.error("Failed to fetch jobs:", err.message);
      } finally {
        setLoading(false);
      }
    };

    loadJobs();
  }, []);

  const handleJobClick = (jobId) => {
    navigate(`/admin/job-applications?jobId=${jobId}`); // Navigate to the applications page with jobId
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 py-10 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-8">Your Posted Jobs</h1>
        <div className="space-y-4">
          {loading ? (
            <>
              <LoaderCard />
              <LoaderCard />
              <LoaderCard />
            </>
          ) : jobs.length > 0 ? (
            jobs.map((job) => (
              <div
                key={job.jobId}
                onClick={() => handleJobClick(job.jobId)}
                className="flex items-center justify-between bg-white border border-gray-200 hover:border-blue-500 hover:shadow-lg px-6 py-4 rounded-lg transition-all duration-200 cursor-pointer group"
              >
                <div className="flex items-center gap-6">
                  <p className="text-blue-600 font-semibold text-sm bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
                    #{job.jobId}
                  </p>
                  <h2 className="text-lg font-medium text-gray-900">{job.jobTitle}</h2>
                </div>
                <ArrowRight className="text-gray-400 group-hover:text-blue-600 transition-colors duration-150" />
              </div>
            ))
          ) : (
            <p className="text-center text-gray-500 mt-10">You haven’t posted any jobs yet.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminPostedJobs;
