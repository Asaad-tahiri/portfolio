import { jsPDF } from 'jspdf';
import { createHash } from 'crypto';
import { getPublishedProfile } from '@/modules/profile/queries';
import { getPublishedSkills } from '@/modules/skills/queries';
import { getPublishedExperiences } from '@/modules/experiences/queries';
import {
  getPublishedEducation,
  getPublishedCertifications,
} from '@/modules/experiences/education-queries';

// --- Types ---

interface CvData {
  profile: Awaited<ReturnType<typeof getPublishedProfile>>;
  skills: Awaited<ReturnType<typeof getPublishedSkills>>;
  experiences: Awaited<ReturnType<typeof getPublishedExperiences>>;
  education: Awaited<ReturnType<typeof getPublishedEducation>>;
  certifications: Awaited<ReturnType<typeof getPublishedCertifications>>;
}

// --- PDF Layout Constants ---

const PAGE_WIDTH = 210;
const MARGIN_LEFT = 20;
const MARGIN_RIGHT = 20;
const MARGIN_TOP = 20;
const MARGIN_BOTTOM = 20;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN_LEFT - MARGIN_RIGHT;
const LINE_HEIGHT = 6;
const SECTION_GAP = 10;

// --- Colors ---

const COLOR_PRIMARY = [30, 64, 120] as const; // Dark blue
const COLOR_TEXT = [40, 40, 40] as const;
const COLOR_SECONDARY = [100, 100, 100] as const;
const COLOR_ACCENT = [70, 130, 180] as const;

// --- Helper Functions ---

function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return 'Présent';
  const date = new Date(dateStr);
  return date.toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' });
}

function checkPageBreak(doc: jsPDF, y: number, needed: number): number {
  const pageHeight = doc.internal.pageSize.getHeight();
  if (y + needed > pageHeight - MARGIN_BOTTOM) {
    doc.addPage();
    return MARGIN_TOP;
  }
  return y;
}

function drawSectionTitle(doc: jsPDF, title: string, y: number): number {
  y = checkPageBreak(doc, y, 15);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(...COLOR_PRIMARY);
  doc.text(title.toUpperCase(), MARGIN_LEFT, y);
  y += 2;
  doc.setDrawColor(...COLOR_ACCENT);
  doc.setLineWidth(0.5);
  doc.line(MARGIN_LEFT, y, MARGIN_LEFT + CONTENT_WIDTH, y);
  y += LINE_HEIGHT + 2;
  return y;
}

function wrapText(doc: jsPDF, text: string, maxWidth: number): string[] {
  return doc.splitTextToSize(text, maxWidth) as string[];
}

// --- Main PDF Generation ---

async function loadCvData(locale: string): Promise<CvData> {
  const [profile, skills, experiences, education, certifications] =
    await Promise.all([
      getPublishedProfile(locale),
      getPublishedSkills(),
      getPublishedExperiences(locale),
      getPublishedEducation(),
      getPublishedCertifications(),
    ]);

  return { profile, skills, experiences, education, certifications };
}

function buildPdf(data: CvData): jsPDF {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  let y = MARGIN_TOP;

  const { profile, skills, experiences, education, certifications } = data;

  // --- Header ---
  if (profile) {
    // Name
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(22);
    doc.setTextColor(...COLOR_PRIMARY);
    doc.text(profile.fullName || '', MARGIN_LEFT, y);
    y += 8;

    // Title
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(12);
    doc.setTextColor(...COLOR_ACCENT);
    doc.text(profile.title || '', MARGIN_LEFT, y);
    y += LINE_HEIGHT + 2;

    // Contact info line
    doc.setFontSize(9);
    doc.setTextColor(...COLOR_SECONDARY);
    const contactParts: string[] = [];
    if (profile.email) contactParts.push(profile.email);
    if (profile.phone) contactParts.push(profile.phone);
    if (profile.location) contactParts.push(profile.location);
    if (contactParts.length > 0) {
      doc.text(contactParts.join('  •  '), MARGIN_LEFT, y);
      y += LINE_HEIGHT;
    }

    // Separator
    y += 3;
    doc.setDrawColor(...COLOR_PRIMARY);
    doc.setLineWidth(0.8);
    doc.line(MARGIN_LEFT, y, MARGIN_LEFT + CONTENT_WIDTH, y);
    y += SECTION_GAP;

    // Summary
    if (profile.summary) {
      y = drawSectionTitle(doc, 'Résumé', y);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(...COLOR_TEXT);
      const summaryLines = wrapText(doc, profile.summary, CONTENT_WIDTH);
      for (const line of summaryLines) {
        y = checkPageBreak(doc, y, LINE_HEIGHT);
        doc.text(line, MARGIN_LEFT, y);
        y += LINE_HEIGHT - 1;
      }
      y += SECTION_GAP;
    }
  }

  // --- Experiences ---
  if (experiences.length > 0) {
    y = drawSectionTitle(doc, 'Expériences Professionnelles', y);

    for (const exp of experiences) {
      y = checkPageBreak(doc, y, 20);

      // Role + Company
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(...COLOR_TEXT);
      doc.text(exp.role || '', MARGIN_LEFT, y);

      // Dates on the right
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(...COLOR_SECONDARY);
      const dateStr = `${formatDate(exp.startDate)} — ${formatDate(exp.endDate)}`;
      const dateWidth = doc.getTextWidth(dateStr);
      doc.text(dateStr, PAGE_WIDTH - MARGIN_RIGHT - dateWidth, y);
      y += LINE_HEIGHT;

      // Company name
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(10);
      doc.setTextColor(...COLOR_ACCENT);
      doc.text(exp.company, MARGIN_LEFT, y);
      y += LINE_HEIGHT;

      // Description
      if (exp.description) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9.5);
        doc.setTextColor(...COLOR_TEXT);
        const descLines = wrapText(doc, exp.description, CONTENT_WIDTH - 5);
        for (const line of descLines) {
          y = checkPageBreak(doc, y, LINE_HEIGHT);
          doc.text(line, MARGIN_LEFT + 3, y);
          y += LINE_HEIGHT - 1;
        }
      }

      // Achievements
      if (exp.achievements) {
        const achievements = exp.achievements
          .split('\n')
          .filter((a) => a.trim());
        for (const achievement of achievements) {
          y = checkPageBreak(doc, y, LINE_HEIGHT);
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(9.5);
          doc.setTextColor(...COLOR_TEXT);
          const achLines = wrapText(
            doc,
            `• ${achievement.trim()}`,
            CONTENT_WIDTH - 8
          );
          for (const line of achLines) {
            y = checkPageBreak(doc, y, LINE_HEIGHT);
            doc.text(line, MARGIN_LEFT + 5, y);
            y += LINE_HEIGHT - 1;
          }
        }
      }

      y += 5;
    }
    y += SECTION_GAP - 5;
  }

  // --- Skills ---
  if (skills.length > 0) {
    y = drawSectionTitle(doc, 'Compétences', y);

    for (const category of skills) {
      y = checkPageBreak(doc, y, 12);

      // Category name
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(...COLOR_TEXT);
      doc.text(category.name, MARGIN_LEFT, y);
      y += LINE_HEIGHT;

      // Skills list
      const skillNames = category.skills.map((s) => s.name).join(', ');
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(...COLOR_SECONDARY);
      const skillLines = wrapText(doc, skillNames, CONTENT_WIDTH - 5);
      for (const line of skillLines) {
        y = checkPageBreak(doc, y, LINE_HEIGHT);
        doc.text(line, MARGIN_LEFT + 3, y);
        y += LINE_HEIGHT - 1;
      }
      y += 3;
    }
    y += SECTION_GAP - 3;
  }

  // --- Education ---
  if (education.length > 0) {
    y = drawSectionTitle(doc, 'Formation', y);

    for (const edu of education) {
      y = checkPageBreak(doc, y, 14);

      // Degree + Field
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(...COLOR_TEXT);
      const degreeText = edu.field
        ? `${edu.degree} — ${edu.field}`
        : edu.degree;
      doc.text(degreeText, MARGIN_LEFT, y);

      // Dates
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(...COLOR_SECONDARY);
      const eduDateStr = `${formatDate(edu.startDate)} — ${formatDate(edu.endDate)}`;
      const eduDateWidth = doc.getTextWidth(eduDateStr);
      doc.text(eduDateStr, PAGE_WIDTH - MARGIN_RIGHT - eduDateWidth, y);
      y += LINE_HEIGHT;

      // Institution
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(9.5);
      doc.setTextColor(...COLOR_ACCENT);
      doc.text(edu.institution, MARGIN_LEFT, y);
      y += LINE_HEIGHT + 2;
    }
    y += SECTION_GAP - 2;
  }

  // --- Certifications ---
  if (certifications.length > 0) {
    y = drawSectionTitle(doc, 'Certifications', y);

    for (const cert of certifications) {
      y = checkPageBreak(doc, y, 10);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(...COLOR_TEXT);
      doc.text(cert.name, MARGIN_LEFT, y);
      y += LINE_HEIGHT;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(...COLOR_SECONDARY);
      const certInfo = cert.issueDate
        ? `${cert.issuer} — ${formatDate(cert.issueDate)}`
        : cert.issuer;
      doc.text(certInfo, MARGIN_LEFT + 3, y);
      y += LINE_HEIGHT + 1;
    }
  }

  return doc;
}

// --- Public API ---

export async function generateCvPdf(locale = 'fr'): Promise<{
  buffer: Buffer;
  data: CvData;
}> {
  const data = await loadCvData(locale);
  const doc = buildPdf(data);

  // Get PDF as ArrayBuffer and convert to Buffer
  const arrayBuffer = doc.output('arraybuffer');
  const buffer = Buffer.from(arrayBuffer);

  return { buffer, data };
}

export function computeContentHash(data: CvData): string {
  const serialized = JSON.stringify(data);
  return createHash('sha256').update(serialized).digest('hex');
}
