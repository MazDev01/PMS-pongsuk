"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { IconLogOut, IconBell, IconUser } from "./icons";
import { useAuth } from "@/app/lib/auth";
import { useNotifications } from "@/app/lib/store";

export default function ContractorShell({ tabs, children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { session, logout } = useAuth();
  const { notifications } = useNotifications();
  const unreadCount = notifications.filter((n) => (n.audience === "all" || n.audience === "contractor") && n.unread).length;

  function handleLogout() {
    logout();
    router.push("/");
  }

  return (
    <div className="phone-page">
      <div className="phone-frame">
        <div className="phone-notch" />
        <div className="phone-topbar">
          <div>
            <h1>MACCA PMS</h1>
            <span>{session?.name || "Contractor"}</span>
          </div>
          <div className="flex-row" style={{ gap: "0.35rem" }}>
            <Link href="/contractor/notifications" className="app-icon-btn" aria-label="การแจ้งเตือน" title="การแจ้งเตือน" style={{ position: "relative" }}>
              <IconBell size={15} />
              {unreadCount > 0 && <span className="dot" />}
            </Link>
            <Link href="/contractor/profile" className="app-icon-btn" aria-label="โปรไฟล์" title="โปรไฟล์">
              <IconUser size={15} />
            </Link>
            <button type="button" onClick={handleLogout} className="app-icon-btn" aria-label="ออกจากระบบ" title="ออกจากระบบ">
              <IconLogOut size={15} />
            </button>
          </div>
        </div>
        <div className="phone-body">{children}</div>
        <nav className="phone-bottom-nav">
          {tabs.map((t) => {
            const active = pathname === t.href || pathname.startsWith(t.href + "/");
            return (
              <Link key={t.href} href={t.href} className={`phone-tab ${active ? "active" : ""}`}>
                {t.icon}
                <span>{t.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
