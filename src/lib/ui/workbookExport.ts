type ExportSection = {
  id: string;
  number: number;
  title: string;
  placeholder?: string;
  example?: string;
};

function escapeHtml(text: string) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildWorkbookHtml(
  title: string,
  dayLabel: string,
  sections: ExportSection[],
  answers: Record<string, string>
) {
  const sectionHtml = sections
    .map(s => {
      const answer = answers[s.id]?.trim() || '';
      return `
        <div style="margin-bottom:24px;">
          <h3 style="margin:0 0 8px;font-size:16px;">${s.number}. ${escapeHtml(s.title)}</h3>
          ${s.placeholder ? `<p style="margin:0 0 8px;color:#666;font-size:13px;font-style:italic;">${escapeHtml(s.placeholder)}</p>` : ''}
          <div style="border:1px solid #ddd;border-radius:8px;padding:12px;min-height:60px;white-space:pre-wrap;">${escapeHtml(answer) || '&nbsp;'}</div>
        </div>`;
    })
    .join('');

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(title)}</title>
  <style>
    body { font-family: Georgia, serif; max-width: 720px; margin: 40px auto; color: #111; line-height: 1.5; }
    h1 { font-size: 22px; margin-bottom: 4px; }
    .meta { color: #666; font-size: 13px; margin-bottom: 24px; }
  </style>
</head>
<body>
  <p class="meta">${escapeHtml(dayLabel)}</p>
  <h1>${escapeHtml(title)}</h1>
  ${sectionHtml}
</body>
</html>`;
}

export function exportWorkbookAsWord(
  title: string,
  dayLabel: string,
  sections: ExportSection[],
  answers: Record<string, string>
) {
  const html = buildWorkbookHtml(title, dayLabel, sections, answers);
  const blob = new Blob(['\ufeff', html], { type: 'application/msword' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${title.replace(/[^a-z0-9]+/gi, '_').slice(0, 60) || 'workbook'}.doc`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportWorkbookAsPdf(
  title: string,
  dayLabel: string,
  sections: ExportSection[],
  answers: Record<string, string>
) {
  const html = buildWorkbookHtml(title, dayLabel, sections, answers);
  const printWindow = window.open('', '_blank');
  if (!printWindow) return;
  printWindow.document.write(html);
  printWindow.document.close();
  printWindow.focus();
  printWindow.print();
}
