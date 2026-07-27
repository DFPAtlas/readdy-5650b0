import { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import PageLayout from '@/components/feature/PageLayout';

interface PlaceholderPageProps {
  title: string;
  description: string;
  icon?: string;
  children?: ReactNode;
}

export function PlaceholderPage({ title, description, icon = 'ri-tools-line', children }: PlaceholderPageProps) {
  return (
    <PageLayout>
      <section className="py-16 md:py-20 lg:py-24">
        <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
          <nav className="flex items-center gap-2 text-sm text-foreground-500 mb-8" aria-label="Breadcrumb">
            <Link to="/" className="hover:text-foreground-700 transition-colors">Home</Link>
            <span aria-hidden="true">/</span>
            <span className="text-foreground-800">{title}</span>
          </nav>

          <div className="max-w-2xl">
            <div className="w-14 h-14 flex items-center justify-center rounded-2xl bg-primary-50 text-primary-600 mb-6">
              <i className={`${icon} text-2xl`} aria-hidden="true"></i>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-foreground-950 font-heading tracking-tight">
              {title}
            </h1>
            <p className="mt-4 text-base md:text-lg text-foreground-600 leading-relaxed">
              {description}
            </p>
          </div>

          {children || (
            <div className="mt-12 bg-background-100 border border-background-200 rounded-xl p-10 md:p-16 text-center">
              <div className="w-20 h-20 flex items-center justify-center rounded-2xl bg-background-200 mx-auto mb-5">
                <i className="ri-hourglass-line text-3xl text-foreground-400" aria-hidden="true"></i>
              </div>
              <h2 className="text-xl font-semibold text-foreground-800 font-heading">
                Detailed content coming soon
              </h2>
              <p className="mt-2 text-sm text-foreground-500 max-w-md mx-auto">
                We are working on this page. In the meantime, explore our other features or get in touch.
              </p>
              <div className="mt-6 flex items-center justify-center gap-3">
                <Link
                  to="/demo"
                  className="px-5 py-2.5 text-sm font-semibold text-background-50 bg-primary-500 hover:bg-primary-600 rounded-md transition-colors whitespace-nowrap"
                >
                  Book a Demo
                </Link>
                <Link
                  to="/"
                  className="px-5 py-2.5 text-sm font-medium text-foreground-700 border border-background-300 rounded-md hover:bg-background-200 transition-colors whitespace-nowrap"
                >
                  Back to Home
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>
    </PageLayout>
  );
}