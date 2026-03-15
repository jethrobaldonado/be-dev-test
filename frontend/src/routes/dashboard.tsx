import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { CustomersTable } from '../components/customers-table';

export const Route = createFileRoute('/dashboard')({
  component: DashboardPage,
});

function DashboardPage() {
  const navigate = useNavigate();

  function signOut() {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    navigate({ to: '/login' });
  }

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h2>Customers</h2>
        <button className="btn-outline" onClick={signOut}>Sign out</button>
      </header>
      <main className="dashboard-main">
        <CustomersTable />
      </main>
    </div>
  );
}
