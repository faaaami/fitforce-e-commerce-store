import React from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";

const AdminLayout = () => {
  return (
    <div className="flex bg-gray-100 min-h-screen">
      <Sidebar />

      <main className="flex-1 p-4 md:p-8 overflow-y-auto">
       
        <Outlet /> 
      </main>
    </div>
  );
};

export default AdminLayout;