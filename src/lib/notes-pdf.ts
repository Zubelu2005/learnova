// Turns a topic's study notes into a PDF on the phone. Nothing is
// downloaded: the notes are already in the app, so this works offline.
//
// - Android: makes the PDF, then opens the system print screen for it, where
//   the student picks "Save as PDF" (or a printer). "Share" sends the same
//   file to WhatsApp, Drive and so on.
// - iPhone: makes the PDF and opens the share sheet, which has "Save to
//   Files" and "Print".
// - Computer: opens the notes in a new tab with the browser's print box.

import { File } from 'expo-file-system';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

import { parseBlocks } from '@/components/Markdown';
import { parseInline } from '@/components/Text';

const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function inlineHtml(text: string): string {
  return parseInline(text)
    .map((piece) => {
      let t = escapeHtml(piece.text);
      if (piece.small) t = `<small>${t}</small>`;
      return piece.bold ? `<b>${t}</b>` : t;
    })
    .join('');
}

// The body of the notes as HTML: headings, lists and paragraphs.
function notesBodyHtml(body: string): string {
  const out: string[] = [];
  let list: 'ol' | 'ul' | null = null;
  const closeList = () => {
    if (list) out.push(`</${list}>`);
    list = null;
  };
  for (const block of parseBlocks(body)) {
    if (block.kind === 'ol' || block.kind === 'ul') {
      if (list !== block.kind) {
        closeList();
        out.push(`<${block.kind}>`);
        list = block.kind;
      }
      // Numbered lines keep the number they were written with, so a list
      // split by a paragraph carries on at 3 instead of starting again at 1.
      const number = block.kind === 'ol' ? parseInt(block.marker ?? '', 10) : NaN;
      out.push(`<li${Number.isNaN(number) ? '' : ` value="${number}"`}>${inlineHtml(block.text)}</li>`);
    } else {
      closeList();
      out.push(block.kind === 'h' ? `<h2>${inlineHtml(block.text)}</h2>` : `<p>${inlineHtml(block.text)}</p>`);
    }
  }
  closeList();
  return out.join('\n');
}

export type NotesDocument = { title: string; subject: string; body: string; sample: boolean };

function notesHtml({ title, subject, body, sample }: NotesDocument): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)} - Learnova notes</title>
<style>
@page { size: A4; margin: 18mm 16mm; }
@media screen { body { max-width: 760px; margin: 0 auto !important; padding: 28px 24px; } }
body { margin: 0; font-family: -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; color: #151914; font-size: 12pt; line-height: 1.5; }
header { display: flex; align-items: center; gap: 10px; padding-bottom: 10px; margin-bottom: 18px; border-bottom: 2px solid #C5EF82; }
header svg { width: 32px; height: 32px; }
header .brand { font-size: 13pt; font-weight: 700; }
header .subject { margin-left: auto; font-size: 10.5pt; color: #5C6459; }
h1 { margin: 0 0 12px; font-size: 22pt; line-height: 1.2; }
h2 { margin: 18px 0 6px; font-size: 14pt; color: #1F3D0E; break-after: avoid; }
p { margin: 0 0 8px; }
ol, ul { margin: 0 0 8px; padding-left: 22px; }
li { margin-bottom: 4px; }
small { font-size: 0.75em; }
footer { margin-top: 24px; padding-top: 10px; border-top: 1px solid #E3E8DF; font-size: 9.5pt; color: #5C6459; }
</style>
</head>
<body>
<header>
<svg viewBox="0 0 96 96" aria-hidden="true"><rect width="96" height="96" rx="22" fill="#1A1D18"/><path d="M29 28V67h17l21-26" fill="none" stroke="#C5EF82" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/></svg>
<span class="brand">Learnova</span>
<span class="subject">${escapeHtml(subject)} · Study notes</span>
</header>
<h1>${escapeHtml(title)}</h1>
${notesBodyHtml(body)}
<footer>${sample ? 'Sample notes for testing. ' : ''}Learnova study notes: ${escapeHtml(subject)}, ${escapeHtml(title)}.</footer>
</body>
</html>`;
}

// A4 in points. On an iPhone the page margins have to be passed here; on
// Android they come from the @page rule in the HTML.
const A4 = { width: 595, height: 842, margins: { top: 51, bottom: 51, left: 45, right: 45 } };

// Makes the PDF file on the phone and gives it a readable name, such as
// "Oxidation numbers - Learnova notes.pdf". Returns the file's address.
async function makePdfFile(doc: NotesDocument): Promise<string> {
  const made = await Print.printToFileAsync({ html: notesHtml(doc), ...A4 });
  try {
    const name = `${doc.title.replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim()} - Learnova notes.pdf`;
    const file = new File(made.uri);
    const named = new File(file.parentDirectory, name);
    if (named.exists) named.delete();
    file.rename(name);
    return named.uri;
  } catch {
    // The name is only a nicety: the PDF itself is fine under the name it was made with.
    return made.uri;
  }
}

// "Save as PDF". Returns false if the browser blocked the new tab.
export async function saveNotesAsPdf(doc: NotesDocument): Promise<boolean> {
  if (Platform.OS === 'web') {
    const tab = window.open('', '_blank');
    if (!tab) return false;
    tab.document.write(notesHtml(doc));
    tab.document.close();
    tab.focus();
    tab.print();
    return true;
  }
  const uri = await makePdfFile(doc);
  if (Platform.OS === 'android') await Print.printAsync({ uri });
  else await Sharing.shareAsync(uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf' });
  return true;
}

// "Share": sends the PDF to another app. Phones only.
export async function shareNotesPdf(doc: NotesDocument): Promise<void> {
  const uri = await makePdfFile(doc);
  await Sharing.shareAsync(uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle: `Share the ${doc.title} notes` });
}
