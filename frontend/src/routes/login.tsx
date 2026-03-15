import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useForm } from '@tanstack/react-form';
import { useMutation } from '@tanstack/react-query';
import { api } from '../lib/api';

export const Route = createFileRoute('/login')({
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();

  const mutation = useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) =>
      api.login(email, password),
    onSuccess: (data) => {
      localStorage.setItem('accessToken', data.accessToken);
      localStorage.setItem('refreshToken', data.refreshToken);
      navigate({ to: '/dashboard' });
    },
  });

  const form = useForm({
    defaultValues: { email: '', password: '' },
    onSubmit: ({ value }) => mutation.mutate(value),
  });

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <h2>Sign in</h2>
        <p className="auth-subtitle">Welcome back</p>

        <form
          onSubmit={(e) => { e.preventDefault(); form.handleSubmit(); }}
          className="auth-form"
        >
          <form.Field name="email">
            {(field) => (
              <div className="field">
                <label htmlFor="email">Email</label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                  placeholder="you@example.com"
                  required
                />
              </div>
            )}
          </form.Field>

          <form.Field name="password">
            {(field) => (
              <div className="field">
                <label htmlFor="password">Password</label>
                <input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                  placeholder="••••••••"
                  required
                />
              </div>
            )}
          </form.Field>

          {mutation.error && (
            <p className="auth-error">{mutation.error.message}</p>
          )}

          <button type="submit" className="auth-btn" disabled={mutation.isPending}>
            {mutation.isPending ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <p className="auth-switch">
                    Don't have an account? <Link to="/register">Register</Link>
        </p>
      </div>
    </div>
  );
}
