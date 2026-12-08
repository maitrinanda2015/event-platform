import { useState } from 'react';
import { EmptyState } from '@/components/ui/Feedback';
import { TextField } from '@/components/ui/Field';

/**
 * A searchable table. `columns` is [[heading, renderCell], ...]; `searchText` returns the
 * text of a row that the search looks through.
 */
export function AdminTable({ rows, columns, searchText, searchLabel }) {
  const [search, setSearch] = useState('');
  const matches = rows.filter((row) => searchText(row).toLowerCase().includes(search.trim().toLowerCase()));
  return (
    <div className="space-y-4">
      <TextField label={searchLabel} type="search" className="max-w-sm" value={search} onChange={setSearch} />
      <div className="card overflow-x-auto">
        {matches.length === 0 ? (
          <EmptyState title="Nothing to show" />
        ) : (
          <table className="w-full min-w-3xl text-left text-sm">
            <thead className="border-b border-line text-muted">
              <tr>{columns.map(([heading]) => <th key={heading} scope="col" className="px-5 py-3 font-semibold">{heading}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-line">
              {matches.map((row) => (
                <tr key={row.id}>{columns.map(([heading, renderCell]) => <td key={heading} className="max-w-72 px-5 py-3 wrap-break-word">{renderCell(row)}</td>)}</tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
