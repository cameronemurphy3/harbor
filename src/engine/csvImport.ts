import type { Transaction, TransactionCategory, TransactionKind } from '../types/finance.ts';

export interface CsvImportResult {
  imported: Array<Omit<Transaction, 'id'>>;
  skippedDuplicates: number;
  skippedInvalid: number;
}

function splitCsvLine(line: string): string[] {
  const out: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === ',' && !inQuotes) {
      out.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  out.push(current.trim());
  return out;
}

function parseMoney(raw: string): number {
  const cleaned = raw.replace(/[^0-9.-]/g, '');
  const val = Number.parseFloat(cleaned);
  return Number.isFinite(val) ? val : NaN;
}

function normalizeDate(raw: string): string {
  const trimmed = raw.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
  const slash = trimmed.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);
  if (slash) {
    const mm = slash[1].padStart(2, '0');
    const dd = slash[2].padStart(2, '0');
    const yyyy = slash[3].length === 2 ? `20${slash[3]}` : slash[3];
    return `${yyyy}-${mm}-${dd}`;
  }
  return new Date().toISOString().slice(0, 10);
}

export function guessCategoryAndKind(
  description: string,
  signedAmount: number,
): { kind: TransactionKind; category: TransactionCategory } {
  const d = description.toLowerCase();

  if (d.includes('payroll') || d.includes('direct deposit') || d.includes('salary') || signedAmount > 0) {
    if (d.includes('hysa') || d.includes('move fund')) {
      return { kind: 'transfer_nyc', category: 'savings' };
    }
    if (d.includes('vanguard') || d.includes('fidelity') || d.includes('ira') || d.includes('etf')) {
      return { kind: 'transfer_invest', category: 'savings' };
    }
    return { kind: 'income', category: d.includes('payroll') || d.includes('salary') ? 'salary' : 'side_income' };
  }

  if (d.includes('rent') || d.includes('landlord') || d.includes('apartment')) {
    return { kind: 'expense', category: 'housing' };
  }
  if (d.includes('trader joe') || d.includes('whole foods') || d.includes('grocery') || d.includes('groceries') || d.includes('market') || d.includes('aldi') || d.includes('safeway')) {
    return { kind: 'expense', category: 'food' };
  }
  if (d.includes('mta') || d.includes('omny') || d.includes('uber') || d.includes('lyft') || d.includes('transit') || d.includes('metro') || d.includes('gas') || d.includes('shell')) {
    return { kind: 'expense', category: 'transit' };
  }
  if (d.includes('con ed') || d.includes('electric') || d.includes('verizon') || d.includes('internet') || d.includes('phone') || d.includes('utility') || d.includes('comcast')) {
    return { kind: 'expense', category: 'utilities' };
  }
  if (d.includes('netflix') || d.includes('spotify') || d.includes('icloud') || d.includes('gym') || d.includes('planet fitness') || d.includes('hulu') || d.includes('apple.com')) {
    return { kind: 'expense', category: 'subscriptions' };
  }
  if (d.includes('loan') || d.includes('chase card') || d.includes('credit card') || d.includes('amex payment')) {
    return { kind: 'expense', category: 'debt' };
  }
  if (d.includes('vanguard') || d.includes('fidelity') || d.includes('robinhood') || d.includes('schwab') || d.includes('etf')) {
    return { kind: 'transfer_invest', category: 'savings' };
  }
  if (d.includes('move fund') || d.includes('hysa') || d.includes('nyc savings')) {
    return { kind: 'transfer_nyc', category: 'savings' };
  }
  if (d.includes('coffee') || d.includes('starbucks') || d.includes('bar') || d.includes('restaurant') || d.includes('chipotle') || d.includes('doordash') || d.includes('ubereats')) {
    return { kind: 'expense', category: 'fun' };
  }
  return { kind: 'expense', category: 'other' };
}

export function parseBankCsv(csvText: string, existing: Transaction[]): CsvImportResult {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (lines.length === 0) {
    return { imported: [], skippedDuplicates: 0, skippedInvalid: 0 };
  }

  const headerCells = splitCsvLine(lines[0]).map((c) => c.toLowerCase());
  const hasHeader =
    headerCells.some((h) => h.includes('date')) &&
    (headerCells.some((h) => h.includes('desc') || h.includes('merchant') || h.includes('memo') || h.includes('name')) ||
      headerCells.some((h) => h.includes('amount') || h.includes('debit')));

  const dateIdx = hasHeader ? headerCells.findIndex((h) => h.includes('date')) : 0;
  const descIdx = hasHeader
    ? headerCells.findIndex((h) => h.includes('desc') || h.includes('merchant') || h.includes('memo') || h.includes('name'))
    : 1;
  const amountIdx = hasHeader ? headerCells.findIndex((h) => h.includes('amount')) : 2;
  const debitIdx = hasHeader ? headerCells.findIndex((h) => h.includes('debit') || h.includes('outflow')) : -1;
  const creditIdx = hasHeader ? headerCells.findIndex((h) => h.includes('credit') || h.includes('inflow')) : -1;

  const existingKeys = new Set(
    existing.map((t) => `${t.date}|${t.note.toLowerCase().trim()}|${Math.round(t.amount * 100)}`),
  );

  const imported: Array<Omit<Transaction, 'id'>> = [];
  let skippedDuplicates = 0;
  let skippedInvalid = 0;

  const startRow = hasHeader ? 1 : 0;
  for (let i = startRow; i < lines.length; i++) {
    const cells = splitCsvLine(lines[i]);
    const date = normalizeDate(cells[dateIdx] ?? '');
    const note = (cells[descIdx >= 0 ? descIdx : 1] ?? '').trim() || 'Imported entry';

    let signedAmount = NaN;
    if (amountIdx >= 0 && cells[amountIdx] !== undefined && cells[amountIdx] !== '') {
      signedAmount = parseMoney(cells[amountIdx]);
    } else if (debitIdx >= 0 || creditIdx >= 0) {
      const debit = debitIdx >= 0 ? parseMoney(cells[debitIdx] ?? '') : NaN;
      const credit = creditIdx >= 0 ? parseMoney(cells[creditIdx] ?? '') : NaN;
      if (Number.isFinite(debit) && debit !== 0) signedAmount = -Math.abs(debit);
      else if (Number.isFinite(credit) && credit !== 0) signedAmount = Math.abs(credit);
    }

    if (!Number.isFinite(signedAmount) || signedAmount === 0) {
      skippedInvalid++;
      continue;
    }

    const absAmount = Math.abs(signedAmount);
    const key = `${date}|${note.toLowerCase()}|${Math.round(absAmount * 100)}`;
    if (existingKeys.has(key)) {
      skippedDuplicates++;
      continue;
    }
    existingKeys.add(key);

    const { kind, category } = guessCategoryAndKind(note, signedAmount);
    imported.push({ date, kind, category, note, amount: absAmount });
  }

  return { imported, skippedDuplicates, skippedInvalid };
}
