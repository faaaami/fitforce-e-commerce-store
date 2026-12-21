import { FiArchive, FiBell, FiBox, FiGrid, FiLayers, FiMail, FiShoppingCart, FiStar, FiTag, FiUsers } from "react-icons/fi";

export const ADMIN_NAV = [
  { name: "Dashboard", path: "/admin/dashboard", icon: FiGrid },
  { name: "Orders", path: "/admin/orders", icon: FiShoppingCart },
  { name: "Products", path: "/admin/products", icon: FiBox },
  { name: "Categories", path: "/admin/categories", icon: FiLayers },
  { name: "Coupons", path: "/admin/coupons", icon: FiTag },
  { name: "Customers", path: "/admin/users", icon: FiUsers },
  { name: "Reviews", path: "/admin/reviews", icon: FiStar },
  { name: "Messages", path: "/admin/messages", icon: FiMail },
  { name: "Notifications", path: "/admin/notifications", icon: FiBell },
  { name: "Deleted products", path: "/admin/deleted-products", icon: FiArchive },
];
