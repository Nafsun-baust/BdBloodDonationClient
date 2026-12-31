import { jsPDF } from "jspdf";
import type { UserProfile } from "@/types";

export function downloadDonorsPdf(
  donors: UserProfile[],
  filters: { bloodGroup?: string; district?: string; upazila?: string }
) {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

  doc.setFillColor(190, 18, 60);
  doc.rect(0, 0, 210, 28, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("RoktoBondhu - BD Blood Donation", 14, 13);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text("Donor Search Directory", 14, 21);

  doc.setTextColor(51, 65, 85);
  doc.setFontSize(10);
  const filterSummary = [
    `Blood Group: ${filters.bloodGroup || "All"}`,
    `District: ${filters.district || "All"}`,
    `Upazila: ${filters.upazila || "All"}`,
    `Total Found: ${donors.length}`,
  ].join("   |   ");

  doc.text(filterSummary, 14, 38);
  doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 44);

  let y = 54;
  doc.setFillColor(241, 245, 249);
  doc.rect(14, y - 5, 182, 8, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(15, 23, 42);
  doc.text("#", 16, y);
  doc.text("Donor Name", 24, y);
  doc.text("Blood Group", 78, y);
  doc.text("Location", 104, y);
  doc.text("Email", 148, y);

  y += 8;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);

  donors.forEach((donor, idx) => {
    if (y > 275) {
      doc.addPage();
      y = 20;
    }
    doc.setTextColor(30, 41, 59);
    doc.text(String(idx + 1), 16, y);
    doc.text((donor.name || "—").slice(0, 26), 24, y);

    doc.setTextColor(190, 18, 60);
    doc.setFont("helvetica", "bold");
    doc.text(donor.bloodGroup || "—", 82, y);

    doc.setFont("helvetica", "normal");
    doc.setTextColor(51, 65, 85);
    const loc = `${donor.upazila || ""}, ${donor.district || ""}`.replace(/^,\s*/, "");
    doc.text(loc.slice(0, 22) || "—", 104, y);
    doc.text((donor.email || "—").slice(0, 28), 148, y);

    doc.setDrawColor(226, 232, 240);
    doc.line(14, y + 2.5, 196, y + 2.5);
    y += 8;
  });

  doc.save(`roktobondhu-donors-${filters.bloodGroup || "all"}.pdf`);
}
