"use client";

import { useEffect, useState } from "react";
import { LogOut, Settings } from "lucide-react";
import { Button } from "@/components/ui/primitives";
import { getAdminStatus, login, logout } from "@/lib/supabase/actions";

/** The only place on the site where an admin signs in or out. */
export default function AdminAccessButton() {
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);

  useEffect(() => {
    getAdminStatus().then(setIsAdmin);
  }, []);

  const Icon = isAdmin ? LogOut : Settings;
  return (
    <div className="members-access">
      {isAdmin !== null && (
        <Button small onClick={() => (isAdmin ? logout() : login())}>
          <Icon size={17} strokeWidth={1.75} aria-hidden />
          {isAdmin ? "Admin Logout" : "Admin Login"}
        </Button>
      )}
    </div>
  );
}
