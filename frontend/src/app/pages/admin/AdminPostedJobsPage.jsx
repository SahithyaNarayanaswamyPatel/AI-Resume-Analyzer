import React from "react";
import NavbarLayout from "../../../components/layouts/NavbarLayout";
import AdminPostedJobs from "../../../components/admin/AdminPostedJobs";



const JobDetailsPage = () => {
  return (
    <NavbarLayout>
      <AdminPostedJobs />
    </NavbarLayout>
  );
};

export default JobDetailsPage;
