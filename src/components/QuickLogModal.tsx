import { X } from 'lucide-react';
import { useState } from 'react';
import { CATEGORY_META } from '../data/defaults.ts';
import type { Transaction, TransactionCategory, TransactionKind } from '../types/finance.ts';

interface QuickLogModalProps {
  onClose: () => void;
  onSave: (tx: Omit<Transaction, 'id'>) => void;
}

const EXPENSE_CATEGORIES: TransactionCategory[] = [
  'housing',
  'food',
  'transit',
  'utilities',
  'debt',
  'fun',
  'subscriptions',
  'other',
];

export function QuickLogModal({ onClose, onSave }: QuickLogModalProps) {
  const [kind, setKind] = useState<TransactionKind>('expense');
  const [category, setCategory] = useState<TransactionCategory>('food');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(amount);
    if (!Number.isFinite(num) || num <= 0) return;

    const resolvedCategory: TransactionCategory =
      kind === 'income'
        ? 'side_income'
        : kind === 'transfer_nyc' || kind === 'transfer_invest'
          ? 'savings'
          : category;

    onSave({
      date: new Date().toISOString().slice(0, 10),
      kind,
      category: resolvedCategory,
      note:
        note.trim() ||
        (kind === 'transfer_nyc'
          ? 'Deposit to NYC Fund'
          : kind === 'transfer_invest'
            ? 'Index fund contribution'
            : CATEGORY_META[resolvedCategory].label),
      amount: num,
    });
    onClose();
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Log income, expense, or transfer"
      onClick={onClose}
    >
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="row-between">
          <h2 style={{ fontSize: 18, margin: 0, fontFamily: 'var(--font-display)' }}>
            Log money
          </h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
        </div>

        <div className="segment-group" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
          {[
            { id: 'expense', label: 'Expense' },
            { id: 'transfer_nyc', label: 'To NYC' },
            { id: 'transfer_invest', label: 'Invest' },
            { id: 'income', label: 'Income' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              className={`segment-btn ${kind === opt.id ? 'active' : ''}`}
              onClick={() => setKind(opt.id as TransactionKind)}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="field">
            <label htmlFor="log-amount">Amount ($)</label>
            <input
              id="log-amount"
              type="number"
              inputMode="decimal"
              min="1"
              step="any"
              placeholder="e.g. 65"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              autoFocus
              required
            />
          </div>

          {kind === 'expense' && (
            <div className="field">
              <label htmlFor="log-category">Category</label>
              <select
                id="log-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as TransactionCategory)}
              >
                {EXPENSE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {CATEGORY_META[cat].label}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="field">
            <label htmlFor="log-note">Quick note (optional)</label>
            <input
              id="log-note"
              type="text"
              placeholder={
                kind === 'transfer_nyc'
                  ? 'Payday auto-save (updates NYC balance!)'
                  : 'e.g. Groceries, Metro, Freelance'
              }
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>

          <button type="submit" className="btn btn-primary btn-full">
            Save entry
          </button>
        </form>
      </div>
    </div>
  );
}
