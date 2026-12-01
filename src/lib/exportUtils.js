/**
 * CSV and Excel (.xlsx) export utilities with UTF-8 BOM, RFC-4180 quoting,
 * and spreadsheet formula-injection sanitization.
 */

export function formatDisplayDate(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return String(isoString);
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

/**
 * Neutralize potential Excel/Calc formula injection when untrusted user input
 * starts with =, +, -, @, tab, or carriage return.
 */
function sanitizeSpreadsheetText(raw) {
  if (raw === null || raw === undefined) return '';
  const text = String(raw);
  if (/^[=+\-@\t\r]/.test(text)) {
    return `'${text}`;
  }
  return text;
}

function escapeCsvCell(value) {
  const safe = sanitizeSpreadsheetText(value);
  if (/[",\r\n]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function exportRowsToCsv(rows, columns, fileName) {
  const headerLine = columns.map((col) => escapeCsvCell(col.label)).join(',');
  const dataLines = rows.map((row) =>
    columns
      .map((col) => {
        const rawValue =
          typeof col.getValue === 'function' ? col.getValue(row) : row[col.key];
        return escapeCsvCell(rawValue ?? '');
      })
      .join(',')
  );

  // UTF-8 BOM ensures Microsoft Excel opens ₹ and Unicode text without encoding glitches
  const csvContent = `\uFEFF${[headerLine, ...dataLines].join('\r\n')}`;
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function exportRowsToExcel(rows, columns, sheetName, fileName) {
  const { default: writeXlsxFile } = await import('write-excel-file/browser');

  const headerRow = columns.map((col) => ({
    value: col.label,
    type: String,
    fontWeight: 'bold',
    backgroundColor: '#2F2C28',
    color: '#FAF8F4',
    alignVertical: 'center',
  }));

  const bodyRows = rows.map((row, rowIndex) =>
    columns.map((col) => {
      const rawValue =
        typeof col.getValue === 'function' ? col.getValue(row) : row[col.key];

      if (col.type === Number && rawValue !== null && rawValue !== undefined && rawValue !== '') {
        return {
          value: Number(rawValue),
          type: Number,
          backgroundColor: rowIndex % 2 === 1 ? '#FAF8F4' : '#FFFFFF',
          alignVertical: 'top',
        };
      }

      return {
        value: sanitizeSpreadsheetText(rawValue ?? ''),
        type: String,
        wrap: Boolean(col.wrap),
        backgroundColor: rowIndex % 2 === 1 ? '#FAF8F4' : '#FFFFFF',
        alignVertical: 'top',
      };
    })
  );

  const sheetData = [headerRow, ...bodyRows];

  await writeXlsxFile(
    sheetData,
    {
      sheet: sheetName.slice(0, 31),
      columns: columns.map((col) => ({ width: col.width || 20 })),
      stickyRowsCount: 1,
    },
    {
      fontFamily: 'Calibri',
      fontSize: 11,
    }
  ).toFile(fileName);
}

export const ENQUIRY_EXPORT_COLUMNS = [
  { key: 'id', label: 'Enquiry ID', type: Number, width: 12 },
  {
    key: 'created_at',
    label: 'Submitted On',
    width: 22,
    getValue: (row) => formatDisplayDate(row.created_at),
  },
  { key: 'full_name', label: 'Full Name', width: 24 },
  { key: 'phone', label: 'Phone Number', width: 18 },
  { key: 'email', label: 'Email Address', width: 26 },
  { key: 'service', label: 'Service Required', width: 28 },
  { key: 'project_location', label: 'Project Location', width: 24 },
  { key: 'budget', label: 'Approximate Budget', width: 22 },
  { key: 'message', label: 'Project Description', width: 42, wrap: true },
];

export const PROJECT_EXPORT_COLUMNS = [
  { key: 'id', label: 'Project ID', type: Number, width: 12 },
  { key: 'displayOrder', label: 'Display Order', type: Number, width: 14 },
  { key: 'name', label: 'Project Name', width: 28 },
  { key: 'location', label: 'Location', width: 22 },
  { key: 'primaryCategory', label: 'Primary Category', width: 20 },
  {
    key: 'categories',
    label: 'Filter Categories',
    width: 30,
    getValue: (row) =>
      Array.isArray(row.categories) ? row.categories.join(', ') : '',
  },
  { key: 'scope', label: 'Scope of Work', width: 32 },
  {
    key: 'featured',
    label: 'Featured',
    width: 12,
    getValue: (row) => (row.featured ? 'Yes' : 'No'),
  },
  {
    key: 'isPublished',
    label: 'Published',
    width: 12,
    getValue: (row) => (row.isPublished !== false ? 'Yes' : 'No'),
  },
  { key: 'description', label: 'Description', width: 44, wrap: true },
  { key: 'image', label: 'Image URL', width: 40 },
];
