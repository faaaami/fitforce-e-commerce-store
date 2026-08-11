import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import api from "../Services/api";
import Navbar from "../Components/Navbar";
import { 
  RiMapPinLine, 
  RiAddLine, 
  RiDeleteBinLine, 
  RiCheckboxCircleFill, 
  RiCheckboxBlankCircleLine,
  RiUser3Line,
  RiPhoneLine,
  RiArrowRightLine
} from "react-icons/ri";

const Addresses = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAddresses();
  }, []);

  const loadAddresses = async () => {
    try {
      const res = await api.get("/address");
      const data = res.data.data || [];
      setAddresses(data);
      if (data.length > 0) {
        const defaultAddress = data.find((x) => x.isDefault);
        setSelectedAddress(defaultAddress ? defaultAddress.id : data[0].id);
      }
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  const deleteAddress = async (id, e) => {
    e.stopPropagation();
    try {
      await api.delete(`/address/${id}`);
      loadAddresses();
    } catch (err) {
      console.log(err);
    }
  };

  const continueToCheckout = () => {
    if (!selectedAddress) return alert("Please select an address");
    navigate("/payment", {
      state: { addressId: selectedAddress, productId: location.state?.productId, quantity: location.state?.quantity || 1 },
    });
  };

  if (loading) return <div className="min-h-screen bg-[#F9FAFB]"><Navbar /><div className="flex items-center justify-center h-[50vh]">Loading...</div></div>;

  return (
    <div className="min-h-screen bg-[#F9FAFB] pb-10">
      <Navbar />

      <div className="max-w-4xl mx-auto px-4 py-6">
        
        {/* Header - Reduced padding */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-extrabold text-gray-900">Select Delivery</h1>
          <button
            onClick={() => navigate("/add-address", { state: location.state })}
            className="flex items-center gap-1.5 bg-black text-yellow-400 px-4 py-2 rounded-lg font-bold text-sm hover:bg-gray-900 active:scale-95 transition-all"
          >
            <RiAddLine /> Add New
          </button>
        </div>

        {addresses.length === 0 ? (
          <div className="bg-white p-8 rounded-xl border border-gray-100 text-center shadow-sm">
            <p className="text-gray-500 font-medium">No saved addresses found.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {addresses.map((address) => {
              const isSelected = selectedAddress === address.id;
              return (
                <div
                  key={address.id}
                  onClick={() => setSelectedAddress(address.id)}
                  className={`relative cursor-pointer p-4 rounded-xl transition-all border-2 ${
                    isSelected ? "bg-yellow-400/5 border-yellow-400" : "bg-white border-gray-100 hover:border-gray-200"
                  }`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2 font-bold text-gray-900">
                      <RiUser3Line className="text-gray-400" /> {address.fullName}
                    </div>
                    {isSelected ? <RiCheckboxCircleFill className="text-xl text-yellow-500" /> : <RiCheckboxBlankCircleLine className="text-xl text-gray-300" />}
                  </div>
                  
                  <div className="text-[13px] text-gray-600 ml-6 mb-2">
                    <p className="leading-tight">{address.addressLine}</p>
                    <p className="leading-tight">{address.city}, {address.state}</p>
                    <div className="flex items-center gap-1.5 mt-1.5 text-gray-400">
                      <RiPhoneLine size={12} /> {address.phoneNumber}
                    </div>
                  </div>

                  <button
                    onClick={(e) => deleteAddress(address.id, e)}
                    className="ml-6 text-[11px] font-bold text-red-500 hover:text-red-700 uppercase"
                  >
                    Remove
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {addresses.length > 0 && (
          <button
            onClick={continueToCheckout}
            className="w-full mt-8 flex items-center justify-center gap-2 bg-black text-yellow-400 py-3.5 rounded-xl font-bold hover:bg-gray-900 transition-all active:scale-[0.98]"
          >
            Proceed to Payment <RiArrowRightLine />
          </button>
        )}
      </div>
    </div>
  );
};

export default Addresses;