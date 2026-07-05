"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  IconPhone, IconBriefcase, IconClipboard, IconBell, IconSettings,
  IconAlertTriangle, IconLogOut, IconChevronRight, IconShield,
} from "@/app/components/icons";
import { useTeams, usePersonnel, useJobs } from "@/app/lib/store";
import { specialtyShort, personJobs } from "@/app/lib/mockData";
import { useAuth } from "@/app/lib/auth";

export default function ContractorProfilePage() {
  const [teams] = useTeams();
  const [personnel] = usePersonnel();
  const [jobs] = useJobs();
  const { session, logout } = useAuth();
  const router = useRouter();

  const person = personnel.find((p) => p.id === session?.personId);
  const team = teams.find((t) => t.id === person?.teamId);
  const myJobs = personJobs(session?.personId, jobs);
  const totalJobs = myJobs.length;
  const doneJobs = myJobs.filter((j) => j.status === "done").length;

  function handleLogout() {
    logout();
    router.push("/");
  }

  return (
    <div>
      <div className="profile-header">
        <div className="profile-avatar">{(person?.name || "?").slice(0, 1)}</div>
        <div className="profile-name">{person?.name || "ช่างสาธิต"}</div>
        {person?.lead && <span className="badge badge-secondary flex-row" style={{ width: "fit-content", margin: "0.3rem auto 0" }}><IconShield size={11} />หัวหน้าทีม{team ? ` — ${team.name}` : ""}</span>}
        <div className="profile-meta"><IconBriefcase size={13} />{specialtyShort[person?.specialty] || person?.specialty || "-"}{team ? ` · ${team.name}` : ""}</div>
        <div className="profile-meta"><IconPhone size={13} />{person?.phone || "-"}</div>
      </div>

      <div className="profile-stats">
        <div className="ds-card profile-stat">
          <div className="profile-stat-value">{totalJobs}</div>
          <div className="profile-stat-label">งานทั้งหมด</div>
        </div>
        <div className="ds-card profile-stat">
          <div className="profile-stat-value">{doneJobs}</div>
          <div className="profile-stat-label">เสร็จสิ้นแล้ว</div>
        </div>
      </div>

      <div className="ds-card">
        <div className="ds-card-content profile-menu">
          <Link href="/contractor/jobs" className="profile-menu-item">
            <IconClipboard size={16} /> ประวัติงาน <IconChevronRight size={14} className="chev" />
          </Link>
          <Link href="/contractor/notifications" className="profile-menu-item">
            <IconBell size={16} /> การแจ้งเตือน <IconChevronRight size={14} className="chev" />
          </Link>
          <div className="profile-menu-item disabled">
            <IconSettings size={16} /> ตั้งค่าบัญชี
          </div>
          <div className="profile-menu-item disabled">
            <IconAlertTriangle size={16} /> ช่วยเหลือ / รายงานปัญหา
          </div>
          <button type="button" onClick={handleLogout} className="profile-menu-item logout">
            <IconLogOut size={16} /> ออกจากระบบ
          </button>
        </div>
      </div>

      <div className="profile-version">MACCA Service · เวอร์ชัน 2.1.0</div>
    </div>
  );
}
