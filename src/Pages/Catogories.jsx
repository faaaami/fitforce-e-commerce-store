import React from "react";
import { useNavigate } from "react-router-dom";

const Categories = () => {
  const navigate = useNavigate();

  return (
    <div className="py-16 bg-black">

      <h1 className="text-2xl sm:text-3xl font-bold text-center mb-8 sm:mb-12 text-white px-4">
        What Are You Looking For?
        <div className="mx-auto mt-3 h-1 w-24 bg-yellow-400"></div>
      </h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 px-4 sm:px-6">

        {/* Protein Powder */}
        <div
          onClick={() =>
            navigate(
              `/category/${encodeURIComponent("Protein Powder")}`
            )
          }
          className="cursor-pointer flex flex-col items-center w-full rounded-xl overflow-hidden bg-black hover:scale-105 transition"
        >
          <div className="w-full h-48 sm:h-60 flex items-center justify-center">
            <img
              src="/catogories/cato9.webp"
              alt="Protein Powder"
              className="w-40 h-40 sm:w-60 sm:h-53 rounded-lg object-cover"
            />
          </div>

          <h2 className="mt-4 mb-4 text-white font-bold uppercase">
            Protein Powders
          </h2>
        </div>

        {/* Creatine */}
        <div
          onClick={() =>
            navigate(
              `/category/${encodeURIComponent("Creatine")}`
            )
          }
          className="cursor-pointer flex flex-col items-center w-full rounded-xl overflow-hidden bg-black hover:scale-105 transition"
        >
          <div className="w-full h-48 sm:h-60 flex items-center justify-center">
            <img
              src="/catogories/cato2.webp"
              alt="Creatine"
              className="w-40 h-40 sm:w-60 sm:h-50 rounded-lg object-cover"
            />
          </div>

          <h2 className="mt-4 mb-4 text-white font-bold uppercase">
            Creatine
          </h2>
        </div>

        {/* Pre Workout */}
        <div
          onClick={() =>
            navigate(
              `/category/${encodeURIComponent("Pre Workout")}`
            )
          }
          className="cursor-pointer flex flex-col items-center w-full rounded-xl overflow-hidden bg-black hover:scale-105 transition"
        >
          <div className="w-full h-48 sm:h-60 flex items-center justify-center">
            <img
              src="/catogories/cato7.webp"
              alt="Pre Workout"
              className="w-40 h-40 sm:w-50 sm:h-50 rounded-lg object-cover"
            />
          </div>

          <h2 className="mt-4 mb-4 text-white font-bold uppercase">
            Pre Workouts
          </h2>
        </div>

        {/* Multivitamin */}
        <div
          onClick={() =>
            navigate(
              `/category/${encodeURIComponent("Multivitamin")}`
            )
          }
          className="cursor-pointer flex flex-col items-center w-full rounded-xl overflow-hidden bg-black hover:scale-105 transition"
        >
          <div className="w-full h-48 sm:h-60 flex items-center justify-center">
            <img
              src="/catogories/cato8.webp"
              alt="Multivitamin"
              className="w-40 h-40 sm:w-45 sm:h-50 rounded-lg object-cover"
            />
          </div>

          <h2 className="mt-4 mb-4 text-white font-bold uppercase">
            Multivitamins
          </h2>
        </div>

      </div>
    </div>
  );
};

export default Categories;