import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { FiArrowLeft } from "react-icons/fi";
import AddressForm from "../Components/AddressForm";

const AddAddress = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const back = location.state?.from || "/profile#addresses";

  return (
    <div className="container-x max-w-2xl py-8 sm:py-10">
      <Link to={back} className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-600 hover:text-ink">
        <FiArrowLeft className="h-4 w-4" /> Back
      </Link>
      <h1 className="heading-display mt-4 text-4xl">Add a new address</h1>
      <div className="card mt-6 p-5 sm:p-6">
        <AddressForm onSaved={() => navigate(back)} onCancel={() => navigate(back)} />
      </div>
    </div>
  );
};

export default AddAddress;
