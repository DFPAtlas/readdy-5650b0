import { useState, FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PageLayout from '@/components/feature/PageLayout';
import Input from '@/components/base/Input';
import Button from '@/components/base/Button';
import Alert from '@/components/feature/Alert';
import { useAuth } from '@/contexts/AuthContext';
import { signInStaffOrOwner } from '@/lib/dataClient';

export default function Login() {
  const navigate = useNavigate();
  const { setUser } = useAuth();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const user = await signInStaffOrOwner(email);
      setUser(user);
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <PageLayout>
      <section className="py-16 md:py-20 lg:py-24">
        <div className="mx-auto max-w-md px-4 md:px-6">
          <nav className="flex items-center gap-2 text-sm text-foreground-500 mb-8" aria-label="Breadcrumb">
            <Link to="/" className="hover:text-foreground-700 transition-colors">Home</Link>
            <span aria-hidden="true">/</span>
            <span className="text-foreground-800">Garage Login</span>
          </nav>

          <h1 className="text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            Sign in to GarageFlow
          </h1>
          <p className="mt-3 text-base text-foreground-600 leading-relaxed">
            Access your workshop dashboard, jobs, and customer records.
          </p>

          <Alert variant="info" className="mt-6">
            No password yet in this build — enter the email you signed up with to continue.
          </Alert>

          {error && (
            <Alert variant="error" className="mt-4">
              {error}
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <Input
              label="Email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Button type="submit" variant="primary" size="lg" loading={submitting} className="w-full">
              Sign in
            </Button>
          </form>

          <p className="mt-6 text-sm text-foreground-500 text-center">
            Don&apos;t have an account?{' '}
            <Link to="/signup" className="text-primary-600 font-medium hover:text-primary-700">
              Join the Founding Programme
            </Link>
          </p>
          <p className="mt-2 text-sm text-foreground-500 text-center">
            Are you a customer?{' '}
            <Link to="/customer-login" className="text-primary-600 font-medium hover:text-primary-700">
              Customer login
            </Link>
          </p>
        </div>
      </section>
    </PageLayout>
  );
}
