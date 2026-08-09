/**
 * Génération du CV PDF côté client (navigateur).
 * Utilise jsPDF — aucun accès filesystem serveur nécessaire.
 * Compatible Vercel (filesystem read-only).
 */

import { jsPDF } from 'jspdf';

// --- Types ---

export interface CvProfile {
  fullName: string | null;
  title: string | null;
  email: string | null;
  phone: string | null;
  location: string | null;
  summary: string | null;
}

export interface CvSkillCategory {
  id: string;
  name: string;
  skills: { id: string; name: string }[];
}

export interface CvExperience {
  id: string;
  company: string;
  role: string | null;
  description: string | null;
  achievements: string | null;
  startDate: string;
  endDate: string | null;
}

export interface CvEducation {
  id: string;
  institution: string;
  degree: string;
  field: string | null;
  startDate: string;
  endDate: string | null;
}

export interface CvCertification {
  id: string;
  name: string;
  issuer: string;
  issueDate: string | null;
}

export interface CvData {
  profile: CvProfile | null;
  skills: CvSkillCategory[];
  experiences: CvExperience[];
  education: CvEducation[];
  certifications: CvCertification[];
}

// --- Layout constants ---

const PAGE_WIDTH = 210;
const MARGIN_LEFT = 20;
const MARGIN_RIGHT = 20;
const MARGIN_TOP = 20;
const MARGIN_BOTTOM = 20;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN_LEFT - MARGIN_RIGHT;
const LINE_HEIGHT = 6;
const SECTION_GAP = 10;

// --- Colors ---

const COLOR_PRIMARY = [30, 64, 120] as const;
const COLOR_TEXT = [40, 40, 40] as const;
const COLOR_SECONDARY = [100, 100, 100] as const;
const COLOR_ACCENT = [70, 130, 180] as const;

// --- Helpers ---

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

// --- PDF builder ---

export function buildCvPdf(data: CvData): jsPDF {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  let y = MARGIN_TOP;

  const { profile, skills, experiences, education, certifications } = data;

  // --- Header ---
  if (profile) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(22);
    doc.setTextColor(...COLOR_PRIMARY);
    doc.text(profile.fullName ?? '', MARGIN_LEFT, y);
    y += 8;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(12);
    doc.setTextColor(...COLOR_ACCENT);
    doc.text(profile.title ?? '', MARGIN_LEFT, y);
    y += LINE_HEIGHT + 2;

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

    y += 3;
    doc.setDrawColor(...COLOR_PRIMARY);
    doc.setLineWidth(0.8);
    doc.line(MARGIN_LEFT, y, MARGIN_LEFT + CONTENT_WIDTH, y);
    y += SECTION_GAP;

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

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(...COLOR_TEXT);
      doc.text(exp.role ?? '', MARGIN_LEFT, y);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(...COLOR_SECONDARY);
      const dateStr = `${formatDate(exp.startDate)} — ${formatDate(exp.endDate)}`;
      const dateWidth = doc.getTextWidth(dateStr);
      doc.text(dateStr, PAGE_WIDTH - MARGIN_RIGHT - dateWidth, y);
      y += LINE_HEIGHT;

      doc.setFont('helvetica', 'italic');
      doc.setFontSize(10);
      doc.setTextColor(...COLOR_ACCENT);
      doc.text(exp.company, MARGIN_LEFT, y);
      y += LINE_HEIGHT;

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

      if (exp.achievements) {
        const achievements = exp.achievements.split('\n').filter((a) => a.trim());
        for (const achievement of achievements) {
          y = checkPageBreak(doc, y, LINE_HEIGHT);
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(9.5);
          doc.setTextColor(...COLOR_TEXT);
          const achLines = wrapText(doc, `• ${achievement.trim()}`, CONTENT_WIDTH - 8);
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

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(...COLOR_TEXT);
      doc.text(category.name, MARGIN_LEFT, y);
      y += LINE_HEIGHT;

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

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(...COLOR_TEXT);
      const degreeText = edu.field ? `${edu.degree} — ${edu.field}` : edu.degree;
      doc.text(degreeText, MARGIN_LEFT, y);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(...COLOR_SECONDARY);
      const eduDateStr = `${formatDate(edu.startDate)} — ${formatDate(edu.endDate)}`;
      const eduDateWidth = doc.getTextWidth(eduDateStr);
      doc.text(eduDateStr, PAGE_WIDTH - MARGIN_RIGHT - eduDateWidth, y);
      y += LINE_HEIGHT;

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

/**
 * Déclenche le téléchargement du PDF dans le navigateur.
 * @param data - Données du CV
 * @param filename - Nom du fichier (sans extension)
 */
export function downloadCvPdf(data: CvData, filename = 'cv-fr'): void {
  const doc = buildCvPdf(data);
  doc.save(`${filename}.pdf`);
}

/**
 * Retourne le PDF en tant que Blob (pour prévisualisation ou upload).
 */
export function getCvBlob(data: CvData): Blob {
  const doc = buildCvPdf(data);
  return doc.output('blob');
}
