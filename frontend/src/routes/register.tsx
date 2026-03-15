import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useForm } from '@tanstack/react-form';
import { useMutation } from '@tanstack/react-query';
import { api } from '../lib/api';

export const Route = createFileRoute('/register')({
  component: RegisterPage,
});

function RegisterPage() {
  const navigate = useNavigate();

  const mutation = useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) =>
      api.register(email, password),
    onSuccess: (data) => {
      localStorage.setItem('accessToken', data.accessToken);
      localStorage.setItem('refreshToken', data.refreshToken);
      navigate({ to: '/dashboard' });
    },
  });

  const form = useForm({
    defaultValues: { email: '', password: '', confirm: '' },
    onSubmit: ({ value }) => {
      if (value.password !== value.confirm) return;
      mutation.mutate({ email: value.email, password: value.password });
    },
  });

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <h2>Create account</h2>
        <p className="auth-subtitle">Get started today</p>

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
                  autoComplete="new-password"
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                  placeholder="••••••••"
                  required
                />
              </div>
            )}
          </form.Field>

          <form.Field name="confirm">
            {(field) => (
              <div className="field">
                <label htmlFor="confirm">Confirm password</label>
                <input
                  id="confirm"
                  type="password"
                  autoComplete="new-password"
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
            {mutation.isPending ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <p className="auth-switch">
                    Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
