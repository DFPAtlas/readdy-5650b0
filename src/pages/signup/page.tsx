import { useState, FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PageLayout from '@/components/feature/PageLayout';
import Input from '@/components/base/Input';
import Button from '@/components/base/Button';
import Alert from '@/components/feature/Alert';
import { useAuth } from '@/contexts/AuthContext';
import { signUpOwner } from '@/lib/dataClient';

export default function Signup() {
  const navigate = useNavigate();
  const { setUser } = useAuth();
  const [garageName, setGarageName] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const { user } = await signUpOwner({ garageName, name, email });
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
            <span className="text-foreground-800">Join the Founding Programme</span>
          </nav>

          <h1 className="text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            Join the Founding Programme
          </h1>
          <p className="mt-3 text-base text-foreground-600 leading-relaxed">
            Set up your garage in a couple of minutes. No credit card, no commitment.
          </p>

          {error && (
            <Alert variant="error" className="mt-6">
              {error}
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <Input
              label="Garage name"
              placeholder="e.g. Riverside Motors"
              required
              value={garageName}
              onChange={(e) => setGarageName(e.target.value)}
            />
            <Input
              label="Your name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <Input
              label="Email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Button type="submit" variant="primary" size="lg" loading={submitting} className="w-full">
              Create my garage
            </Button>
          </form>

          <p className="mt-6 text-sm text-foreground-500 text-center">
            Already have an account?{' '}
            <Link to="/login" className="text-primary-600 font-medium hover:text-primary-700">
              Sign in
            </Link>
          </p>
        </div>
      </section>
    </PageLayout>
  );
}
