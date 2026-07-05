"use client";

import StatCard from "@/app/components/StatCard";
import { SimpleBarChart } from "@/app/components/charts";
import {
  IconBriefcase, IconClock, IconCheckCircle, IconAlertTriangle, IconMapPin, IconCalendar,
} from "@/app/components/icons";
import { TODAY_ISO, chartBlueShades, personJobs, jobStatusLabel, jobStatusBadgeClass, jobTypeToSpecialty } from "@/app/lib/mockData";
import { formatAddress } from "@/app/lib/thaiAddress";
import { useJobs } from "@/app/lib/store";
import { useAuth } from "@/app/lib/auth";
import { formatDateTH } from "@/app/lib/format";

// Short aliases so job-type names stay readable as bar-chart labels inside
// the narrow phone body.
const SHORT_LABELS = {
  "ระบบปรับอากาศ (HVAC)": "ปรับอากาศ",
  "ระบบไฟฟ้าและสื่อสาร": "ไฟฟ้า-สื่อสาร",
  "ระบบสุขาภิบาล": "สุขาภิบาล",
  "ระบบป้องกันอัคคีภัย": "ดับเพลิง",
  "ซ่อมบำรุงทั่วไป": "ซ่อมบำรุง",
};

// UTC-safe date shift (hydration-stable) for the rolling 7-day week window.
function isoShift(iso, days) {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() + days);
  return dt.toISOString().slice(0, 10);
}

export default function ContractorDashboardPage() {
  const [jobs] = useJobs();
  const { session } = useAuth();
  const myJobs = personJobs(session?.personId, jobs);

  const todayJobs = myJobs.filter((j) => j.scheduledDate === TODAY_ISO);
  const monthPrefix = TODAY_ISO.slice(0, 7);

  // Simple 7-day window — the Mon–Sun calendar week containing TODAY_ISO.
  const [ty, tm, td] = TODAY_ISO.split("-").map(Number);
  const dow = new Date(Date.UTC(ty, tm - 1, td)).getUTCDay(); // 0 = Sun
  const weekStart = isoShift(TODAY_ISO, dow === 0 ? -6 : 1 - dow);
  const weekEnd = isoShift(weekStart, 6);
  const weekCount = myJobs.filter((j) => j.scheduledDate >= weekStart && j.scheduledDate <= weekEnd).length;

  const monthJobs = myJobs.filter((j) => j.scheduledDate.slice(0, 7) === monthPrefix);
  const monthCount = monthJobs.length;
  const doneThisMonth = monthJobs.filter((j) => j.status === "done").length;

  // My status split (all of my jobs)
  const total = myJobs.length;
  const inProgressCount = myJobs.filter((j) => j.status === "in_progress").length;
  const doneCount = myJobs.filter((j) => j.status === "done").length;
  const repairCount = myJobs.filter((j) => j.status === "repair").length;
  const statusRows = [
    { key: "in_progress", label: "กำลังดำเนินการ", count: inProgressCount, tone: "secondary" },
    { key: "done", label: "เสร็จสิ้น", count: doneCount, tone: "success" },
    { key: "repair", label: "แจ้งซ่อม", count: repairCount, tone: "danger" },
  ];

  // Group MY jobs by the specialty they cover — a personal workload view.
  const bySpecialty = {};
  myJobs.forEach((j) => {
    const spec = jobTypeToSpecialty(j.jobType);
    bySpecialty[spec] = (bySpecialty[spec] || 0) + 1;
  });
  const specialtyChart = Object.entries(bySpecialty).map(([spec, count], i) => ({
    label: SHORT_LABELS[spec] || spec,
    value: count,
    color: chartBlueShades[i % chartBlueShades.length],
  }));

  return (
    <div>
      <h2 style={{ fontSize: "1.05rem", fontWeight: 700, marginBottom: "0.15rem" }}>
        สวัสดี, {session?.name || "ช่าง"}
      </h2>
      <p className="text-xs text-muted" style={{ marginBottom: "1rem" }}>สรุปภาพรวมงานของคุณ</p>

      {/* Headline KPIs — wrap nicely in the narrow phone body */}
      <div className="kpi-grid">
        <StatCard label="งานวันนี้" value={todayJobs.length} icon={<IconCalendar size={18} />} deltaText="วันนี้" deltaTone="secondary" />
        <StatCard label="สัปดาห์นี้" value={weekCount} icon={<IconClock size={18} />} deltaText="7 วัน" deltaTone="secondary" />
        <StatCard label="เดือนนี้" value={monthCount} icon={<IconBriefcase size={18} />} deltaText="ทั้งหมด" deltaTone="secondary" />
        <StatCard label="เสร็จแล้ว (เดือนนี้)" value={doneThisMonth} icon={<IconCheckCircle size={18} />} deltaText="ปิดงานแล้ว" deltaTone="success" />
      </div>

      {/* My status split */}
      <div className="ds-card section-block">
        <div className="ds-card-header">
          <div className="ds-card-title">สถานะงานของฉัน</div>
          <div className="ds-card-desc">สัดส่วนงานทั้งหมด {total} งาน</div>
        </div>
        <div className="ds-card-content">
          {total === 0 ? (
            <div className="text-xs text-muted">ยังไม่มีงานที่ได้รับมอบหมาย</div>
          ) : (
            <div className="indicator-list">
              {statusRows.map((row) => {
                const pct = Math.round((row.count / total) * 100);
                return (
                  <div key={row.key} style={{ marginBottom: "0.75rem" }}>
                    <div className="progress-label">
                      <span>{row.label}</span>
                      <span>{row.count} งาน</span>
                    </div>
                    <div className="progress-track">
                      <div className={`progress-bar ${row.tone}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Today's jobs */}
      <div className="section-block">
        <h3>งานของวันนี้</h3>
        {todayJobs.length === 0 ? (
          <div className="empty-state">
            <IconBriefcase size={32} />
            <div>ไม่มีงานสำหรับวันนี้</div>
          </div>
        ) : (
          todayJobs.map((job) => (
            <div className="job-item" key={job.id}>
              <div className="job-item-top">
                <div>
                  <div className="job-item-title">{job.customer}</div>
                  <div className="text-xs text-muted">{job.jobType}</div>
                </div>
                <span className={`badge ${jobStatusBadgeClass(job.status)}`}>{jobStatusLabel(job.status)}</span>
              </div>
              <div className="job-item-meta">
                <span><IconClock size={12} />{formatDateTH(job.scheduledDate)} · {job.startTime}-{job.endTime}</span>
                <span><IconMapPin size={12} />{formatAddress(job.siteAddress)}</span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* My specialty split */}
      <div className="section-block">
        <h3>ประเภทงานของฉัน</h3>
        <div className="ds-card">
          <div className="ds-card-content">
            {specialtyChart.length ? (
              <SimpleBarChart data={specialtyChart} />
            ) : (
              <div className="text-xs text-muted"><IconAlertTriangle size={12} /> ยังไม่มีงานที่ได้รับมอบหมาย</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
