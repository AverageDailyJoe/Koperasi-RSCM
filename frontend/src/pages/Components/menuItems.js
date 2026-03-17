// src/config/menuItems.js
import {
  BanknotesIcon,
  CreditCardIcon,
  UsersIcon,
  DocumentTextIcon,
} from "@heroicons/react/24/outline";

export const menuItems = [
  {
    name: "Simpanan",
    path: "/simpanan",
    icon: BanknotesIcon,
  },
  {
    name: "Pinjaman",
    path: "/pinjaman",
    icon: CreditCardIcon,
  },
  {
    name: "Manage User",
    path: "/usermanagement",
    icon: UsersIcon,
  },
  {
    name: "Laporan",
    path: "/report-anggota",
    icon: DocumentTextIcon,
  },
];
