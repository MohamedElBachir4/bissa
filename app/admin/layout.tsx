import type { ReactNode } from "react";
import { AdminFrame } from "@/components/admin/AdminFrame";

export const metadata = { title: "BISSA Admin" };

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <AdminFrame>{children}</AdminFrame>;
}
