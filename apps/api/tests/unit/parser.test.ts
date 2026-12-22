import { describe, expect, it } from "vitest";
import { parseCvFromText } from "../../src/services/parser/index.js";

const SAMPLE_EN_CV = `
Nguyen Minh An
Backend Developer Intern
minhan@example.com | 0901234567 | Go Vap, Ho Chi Minh City | linkedin.com/in/minhan
github.com/minhan

ABOUT ME
Software Engineering student building REST APIs with Node.js, TypeScript, and PostgreSQL.

SKILLS
Core: TypeScript, Node.js, Express.js, PostgreSQL
Tools: Git, Postman, Docker

PROJECTS
TaskFlow - Task Management
04/2026 - Present
Next.js, Node.js, PostgreSQL
Live demo Source code
•Built REST APIs and background jobs with
Redis caching.
•Implemented role-based auth using JWT and
Express.js middleware.

WORK EXPERIENCE
Web Developer (Part-time), DemoLab - Startup
demolab.example
•Built and maintained the landing page using React, TypeScript and
Vite.
•Added Vietnamese-English language switching (i18n).
01/2026-03/2026

EDUCATION & ACHIEVEMENTS
Example University of Technology, Software Engineering, GPA: 8.1/10
English Certificate: TOEIC 800 (Listening & Reading)
2022-2026
05/2026
`;

describe("parseCvFromText", () => {
  it("recognizes compact Canva location text", () => {
    const { cv } = parseCvFromText(`
      Le Hong Cuong
      AI-Native Developer Intern
      cuong@example.com | 0933557123 | GoVap,HoChiMinhCity

      EDUCATION
      Industrial University of Ho Chi Minh City | Software Engineering
      2023 - 2027
    `);

    expect(cv.contact.location).toBe("GoVap,HoChiMinhCity");
  });

  it("parses contact, summary, skills, projects, experience, education, and certifications", () => {
    const { cv, confidence, warnings } = parseCvFromText(SAMPLE_EN_CV);

    expect(cv.contact).toMatchObject({
      fullName: "Nguyen Minh An",
      jobTitle: "Backend Developer Intern",
      email: "minhan@example.com",
      phone: "0901234567",
      location: "Go Vap, Ho Chi Minh City",
      linkedin: "linkedin.com/in/minhan",
      github: "github.com/minhan",
    });

    expect(cv.skills).toHaveLength(2);
    expect(cv.skills[0]).toMatchObject({ category: "Core" });
    expect(cv.skills[0]?.items).toContain("TypeScript");

    expect(cv.projects).toHaveLength(1);
    expect(cv.projects[0]).toMatchObject({
      name: "TaskFlow",
      subtitle: "Task Management",
      role: "",
      startDate: "04/2026",
      endDate: "Present",
    });
    expect(cv.projects[0]?.highlights).toContain(
      "Built REST APIs and background jobs with Redis caching.",
    );
    expect(cv.projects[0]?.highlights).toContain(
      "Implemented role-based auth using JWT and Express.js middleware.",
    );

    expect(cv.experience).toHaveLength(1);
    expect(cv.experience[0]).toMatchObject({
      startDate: "01/2026",
      endDate: "03/2026",
      isCurrent: false,
    });
    expect(cv.experience[0]?.highlights[0]).toBe(
      "Built and maintained the landing page using React, TypeScript and Vite.",
    );

    expect(cv.education).toHaveLength(1);
    expect(cv.education[0]).toMatchObject({
      institution: "Example University of Technology",
      degree: "",
      field: "Software Engineering",
      gpa: "8.1/10",
      startDate: "2022",
      endDate: "2026",
    });

    expect(cv.certifications).toHaveLength(1);
    expect(cv.certifications[0]).toMatchObject({
      name: "English Certificate: TOEIC 800 (Listening & Reading)",
      issuer: "",
      date: "05/2026",
    });

    expect(warnings).toHaveLength(0);
    expect(confidence.contact).toBe(1);
    expect(confidence.education).toBe(1);
    expect(confidence.experience).toBe(1);
    expect(confidence.projects).toBe(1);
    expect(confidence.certifications).toBe(1);
  });

  it("parses dedicated CERTIFICATIONS section with issuer, date, and url", () => {
    const cvWithCerts = `
    Le Thi C
    c@example.com | 0987654321

    CERTIFICATIONS
    AWS Certified Cloud Practitioner | Amazon Web Services | 04/2026 | https://example.com/aws
    IELTS 7.5 - British Council (2025)
    `;

    const { cv } = parseCvFromText(cvWithCerts);

    expect(cv.certifications).toHaveLength(2);
    expect(cv.certifications[0]).toMatchObject({
      name: "AWS Certified Cloud Practitioner",
      issuer: "Amazon Web Services",
      date: "04/2026",
      url: "https://example.com/aws",
    });
    expect(cv.certifications[1]).toMatchObject({
      name: "IELTS 7.5",
      issuer: "British Council",
      date: "2025",
    });
  });

  it("supports Vietnamese section headings", () => {
    const viCv = `
    Tran Van Binh
    binh@example.com | 0912345678

    KINH NGHIỆM LÀM VIỆC
    Thực tập sinh Backend | Công ty ABC
    01/2025 - Hiện tại
- Xây dựng API RESTful bằng Express.js.

    HỌC VẤN
    Đại học Công nghiệp, Kỹ thuật phần mềm
    2022 - 2026

    KỸ NĂNG
    Backend: Node.js, PostgreSQL

    CHỨNG CHỈ
    JLPT N3 | 12/2025
    `;

    const { cv } = parseCvFromText(viCv);

    expect(cv.experience).toHaveLength(1);
    expect(cv.experience[0]?.isCurrent).toBe(true);
    expect(cv.education).toHaveLength(1);
    expect(cv.skills).toHaveLength(1);
    expect(cv.certifications).toHaveLength(1);
    expect(cv.certifications[0]).toMatchObject({
      name: "JLPT N3",
      date: "12/2025",
    });
  });

  it("cleans icon glyphs, splits bullet-separated skills, swaps VN role/company, and skips awards heading", () => {
    const sample = [
      "Trần Minh An",
      "Chuyên viên kinh doanh",
      "18/12/1998 • Nam",
      "0901234567",
      "\uf007 Nam \uf3c5 Quận A, TP Hà Nội \uf0c1 facebook.com/demo.page",
      "an@example.com",
      "KINH NGHIỆM LÀM VIỆC",
      "Công ty cổ phần nội thất ABC | Chuyên viên kinh doanh",
      "2024 - Nay",
      "• Tư vấn khách hàng doanh nghiệp.",
      "KỸ NĂNG",
      "Kỹ năng giao tiếp ● Kỹ năng làm việc nhóm",
      "Kỹ năng giải quyết vấn đề ● Kỹ năng tin học",
      "CHỨNG CHỈ",
      "SCPS - 2023",
      "DANH HIỆU VÀ GIẢI THƯỞNG",
      "Nhân viên xuất sắc năm 2024",
    ].join("\n");

    const { cv, skippedHeadings } = parseCvFromText(sample);

    expect(cv.contact.location).toBe("Quận A, TP Hà Nội");
    expect(cv.contact.website).toBe("facebook.com/demo.page");
    expect(cv.experience[0]?.company).toBe("Công ty cổ phần nội thất ABC");
    expect(cv.experience[0]?.role).toBe("Chuyên viên kinh doanh");
    expect(cv.skills[0]?.items).toEqual([
      "Kỹ năng giao tiếp",
      "Kỹ năng làm việc nhóm",
      "Kỹ năng giải quyết vấn đề",
      "Kỹ năng tin học",
    ]);
    expect(cv.certifications).toHaveLength(1);
    expect(skippedHeadings).toContain("DANH HIỆU VÀ GIẢI THƯỞNG");
  });
});
