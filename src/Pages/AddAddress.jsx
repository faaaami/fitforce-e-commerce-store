import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import api from "../Services/api";
import Navbar from "../Components/Navbar";

const AddAddress = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({
    fullName: "",
    phoneNumber: "",
    addressLine: "",
    city: "",
    state: "",
    postalCode: "",
    isDefault: false,
  });

  const handleChange = (e) => {
    const { name, value, checked, type } =
      e.target;

    setForm({
      ...form,
      [name]:
        type === "checkbox"
          ? checked
          : value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await api.post("/address", form);

      navigate("/addresses", { state: location.state });
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-gray-100 flex justify-center p-4 sm:p-6 md:p-10">

        <form
          onSubmit={handleSubmit}
          className="bg-white p-6 sm:p-8 rounded-xl shadow w-full max-w-2xl"
        >

          <h1 className="text-2xl sm:text-3xl font-bold mb-6">
            Add New Address
          </h1>

          <input
            name="fullName"
            placeholder="Full Name"
            onChange={handleChange}
            className="w-full border p-3 rounded mb-4"
          />

          <input
            name="phoneNumber"
            placeholder="Phone Number"
            onChange={handleChange}
            className="w-full border p-3 rounded mb-4"
          />

          <textarea
            name="addressLine"
            placeholder="Address"
            onChange={handleChange}
            className="w-full border p-3 rounded mb-4"
          />

          <input
            name="city"
            placeholder="City"
            onChange={handleChange}
            className="w-full border p-3 rounded mb-4"
          />

          <input
            name="state"
            placeholder="State"
            onChange={handleChange}
            className="w-full border p-3 rounded mb-4"
          />

          <input
            name="postalCode"
            placeholder="Postal Code"
            onChange={handleChange}
            className="w-full border p-3 rounded mb-4"
          />

          <label className="flex gap-2 mb-6">

            <input
              type="checkbox"
              name="isDefault"
              onChange={handleChange}
            />

            Set as Default Address

          </label>

          <button
            type="submit"
            className="w-full bg-black text-yellow-400 py-3 rounded-lg font-bold"
          >
            Save Address
          </button>

        </form>

      </div>
    </>
  );
};

export default AddAddress;