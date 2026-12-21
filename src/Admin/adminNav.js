import { FiArchive, FiBox, FiGrid, FiLayers, FiMail, FiShoppingCart, FiUsers } from "react-icons/fi";

export const ADMIN_NAV = [
  { name: "Dashboard", path: "/admin/dashboard", icon: FiGrid },
  { name: "Orders", path: "/admin/orders", icon: FiShoppingCart },
  { name: "Products", path: "/admin/products", icon: FiBox },
  { name: "Categories", path: "/admin/categories", icon: FiLayers },
  { name: "Customers", path: "/admin/users", icon: FiUsers },
  { name: "Messages", path: "/admin/messages", icon: FiMail },
  { name: "Deleted products", path: "/admin/deleted-products", icon: FiArchive },
];
