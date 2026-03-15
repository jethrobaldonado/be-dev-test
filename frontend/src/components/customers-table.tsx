import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  type ColumnDef,
  type SortingState,
} from '@tanstack/react-table';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { Customer } from '../types/customer';
import { api } from '../lib/api';

const columns: ColumnDef<Customer>[] = [
  { accessorKey: 'id', header: 'ID', size: 60 },
  { accessorKey: 'firstName', header: 'First Name' },
  { accessorKey: 'lastName', header: 'Last Name' },
  { accessorKey: 'email', header: 'Email' },
  { accessorKey: 'company', header: 'Company' },
  { accessorKey: 'city', header: 'City' },
  { accessorKey: 'title', header: 'Title' },
  { accessorKey: 'website', header: 'Website' },
];

export function CustomersTable() {
  const [pageIndex, setPageIndex] = useState(0);
  const pageSize = 10;
  const [sorting, setSorting] = useState<SortingState>([]);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');

  const sort = sorting[0];

  const { data, isFetching, isError } = useQuery({
    queryKey: ['customers', pageIndex, sorting, search],
    queryFn: () =>
      api.customers({
        page: pageIndex + 1,
        limit: pageSize,
        ...(search && { search }),
        ...(sort && { sortBy: sort.id, sortDir: sort.desc ? 'desc' : 'asc' }),
      }),
    placeholderData: (prev) => prev,
  });

  const table = useReactTable({
    data: data?.data ?? [],
    columns,
    pageCount: data?.meta.totalPages ?? 0,
    state: { sorting, pagination: { pageIndex, pageSize } },
    manualPagination: true,
    manualSorting: true,
    getCoreRowModel: getCoreRowModel(),
  });

  const totalPages = data?.meta.totalPages ?? 0;

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setSearch(searchInput);
    setPageIndex(0);
  }

  return (
    <div className="table-wrapper">
      <div className="table-toolbar">
        <form onSubmit={handleSearch} className="search-form">
          <input
            className="search-input"
            placeholder="Search customers…"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
          <button type="submit" className="btn-primary">Search</button>
          {search && (
            <button
              type="button"
              className="btn-outline"
              onClick={() => { setSearch(''); setSearchInput(''); setPageIndex(0); }}
            >
              Clear
            </button>
          )}
        </form>
        {isFetching && <span className="table-loading">Loading…</span>}
      </div>

      <div className="table-scroll">
        <table className="data-table">
          <thead>
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id}>
                {hg.headers.map((header) => {
                  const sorted = header.column.getIsSorted();
                  return (
                    <th
                      key={header.id}
                      style={{ width: header.column.columnDef.size, textAlign: 'center' }}
                      onClick={header.column.getToggleSortingHandler()}
                      className={header.column.getCanSort() ? 'sortable' : ''}
                    >
                      {flexRender(header.column.columnDef.header, header.getContext())}
                      {sorted === 'asc' && ' ↑'}
                      {sorted === 'desc' && ' ↓'}
                      {!sorted && header.column.getCanSort() && <span className="sort-hint"> ↕</span>}
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>
          <tbody>
            {isError ? (
              <tr><td colSpan={columns.length} className="table-empty">Failed to load customers.</td></tr>
            ) : table.getRowModel().rows.length === 0 ? (
              <tr><td colSpan={columns.length} className="table-empty">No customers found.</td></tr>
            ) : (
              table.getRowModel().rows.map((row) => (
                <tr key={row.id}>
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="table-pagination">
        <button
          className="btn-outline"
          onClick={() => setPageIndex(0)}
          disabled={pageIndex === 0}
        >«</button>
        <button
          className="btn-outline"
          onClick={() => setPageIndex((p) => Math.max(p - 1, 0))}
          disabled={pageIndex === 0}
        >Prev</button>
        <span className="pagination-info">
          Page {totalPages === 0 ? 0 : pageIndex + 1} of {totalPages}
        </span>
        <button
          className="btn-outline"
          onClick={() => setPageIndex((p) => (p + 1 < totalPages ? p + 1 : p))}
          disabled={pageIndex + 1 >= totalPages}
        >Next</button>
        <button
          className="btn-outline"
          onClick={() => setPageIndex(totalPages - 1)}
          disabled={pageIndex + 1 >= totalPages}
        >»</button>
      </div>
    </div>
  );
}
