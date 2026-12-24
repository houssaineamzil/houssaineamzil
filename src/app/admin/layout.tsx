import type { Metadata } from "next";
import type { ReactNode } from "react";
import { logout } from "@/app/admin/actions";
import { collections } from "@/lib/collections";

// Independent of the site's own robots policy (see lib/indexing.ts): /admin
// must stay out of search results and link previews on the live site too.
export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

const AdminLayout: React.FC<{ children: ReactNode }> = ({ children }) => {
  return (
    <div className="min-h-screen bg-white">
      <div className="relative z-300 flex justify-end gap-4 border-b border-black/10 bg-white p-2 text-xs uppercase">
        {Object.values(collections).map(({ title, adminListPath }) => (
          <a key={adminListPath} href={adminListPath}>
            {title}
          </a>
        ))}
        <a href="/admin/about">About</a>
        <a href="/admin/settings">Settings</a>
        <form action={logout}>
          <button type="submit">Log out</button>
        </form>
      </div>
      {children}
    </div>
  );
};

export default AdminLayout;
