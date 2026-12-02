import type { Metadata } from "next";
import { AdminToastProvider } from "@/components/admin/AdminToast";

export const metadata: Metadata = {
  title: "Admin Studio",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
  other: {
    robots: "noindex, nofollow, noai, noimageai",
  },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AdminToastProvider>{children}</AdminToastProvider>;
}
