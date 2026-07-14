import React from "react";
import NavbarLayout from "../../../components/layouts/NavbarLayout";
import ApplicationsList from "../../../components/user/ApplicationsList";


const ApplicationsListPage = () => {
  return (
    <NavbarLayout>
      <ApplicationsList />
    </NavbarLayout>
  );
};

export default ApplicationsListPage;
