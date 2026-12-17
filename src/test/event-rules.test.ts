import { describe, expect, it } from "vitest";
import { matchScore, registrationStatus, spotsLeft } from "@/lib/event-rules";

describe("matchScore", () => {
  it("menghitung bagian topik acara yang sesuai minat", () => {
    expect(matchScore(["Teknologi", "Desain"], ["Desain", "Teknologi"])).toBe(100);
    expect(matchScore(["Teknologi"], ["Teknologi", "Sains", "Bisnis"])).toBe(33);
    expect(matchScore(["Olahraga"], ["Teknologi", "Sains"])).toBe(0);
  });

  it("nol bila mahasiswa belum memilih minat", () => {
    expect(matchScore([], ["Teknologi"])).toBe(0);
  });
});

describe("registrationStatus", () => {
  const event = { quota: 40, date: "2027-01-23" };

  it("terbuka selama kuota masih ada dan acara belum lewat", () => {
    expect(registrationStatus(event, 39, "2027-01-23")).toBe("open");
  });

  it("penuh saat kuota habis", () => {
    expect(registrationStatus(event, 40, "2027-01-10")).toBe("full");
    expect(spotsLeft(event, 45)).toBe(0);
  });

  it("tutup setelah tanggal acara lewat", () => {
    expect(registrationStatus(event, 5, "2027-01-24")).toBe("closed");
  });
});
