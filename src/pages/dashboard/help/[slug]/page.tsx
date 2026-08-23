import { useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getHelpArticleBySlug, getHelpArticlesByCategory } from '@/data/helpArticles';
import { HELP_CATEGORIES } from '@/types/help';
import type { HelpCategory } from '@/types/help';

export default function HelpArticlePage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();

  const article = useMemo(() => {
    if (!slug) return undefined;
    return getHelpArticleBySlug(slug);
  }, [slug]);

  const relatedArticles = useMemo(() => {
    if (!article) return [];
    return article.relatedSlugs
      .map(s => getHelpArticleBySlug(s))
      .filter(Boolean);
  }, [article]);

  const categoryArticles = useMemo(() => {
    if (!article) return [];
    return getHelpArticlesByCategory(article.category)
      .filter(a => a.slug !== article.slug)
      .slice(0, 4);
  }, [article]);

  if (!article) {
    return (
      <div className="max-w-3xl mx-auto text-center py-16">
        <div className="w-16 h-16 mx-auto flex items-center justify-center rounded-full bg-background-100 mb-4">
          <i className="ri-file-unknow-line text-2xl text-foreground-400" />
        </div>
        <h1 className="font-heading text-xl font-bold text-foreground-950 mb-2">Article Not Found</h1>
        <p className="text-sm text-foreground-500 mb-4">This help article may have been moved or archived.</p>
        <Link
          to="/dashboard/help"
          className="inline-flex items-center gap-1.5 text-sm text-accent-600 hover:text-accent-700 font-medium cursor-pointer whitespace-nowrap"
        >
          <i className="ri-arrow-left-line" /> Back to Help Centre
        </Link>
      </div>
    );
  }

  const category = HELP_CATEGORIES.find(c => c.key === article.category);

  return (
    <div className="max-w-3xl mx-auto">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-foreground-400 mb-6">
        <Link to="/dashboard/help" className="hover:text-foreground-600 transition-colors">Help Centre</Link>
        <i className="ri-arrow-right-s-line" />
        {category && (
          <>
            <Link to={`/dashboard/help?category=${article.category}`} className="hover:text-foreground-600 transition-colors">{category.label}</Link>
            <i className="ri-arrow-right-s-line" />
          </>
        )}
        <span className="text-foreground-600 truncate">{article.title}</span>
      </nav>

      {/* Article Header */}
      <div className="mb-8">
        <h1 className="font-heading text-2xl font-bold text-foreground-950 mb-3">{article.title}</h1>
        <p className="text-foreground-600 leading-relaxed">{article.summary}</p>

        <div className="flex items-center gap-3 mt-4 flex-wrap">
          {category && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-background-100 text-xs text-foreground-600">
              <i className={category.icon} /> {category.label}
            </span>
          )}
          <span className="text-xs text-foreground-400">{article.readingTimeMinutes} min read</span>
          <span className="text-xs text-foreground-400">Last reviewed: {article.lastReviewed}</span>
          {article.intendedRoles.length > 0 && (
            <span className="text-xs text-foreground-400">
              For: {article.intendedRoles.map(r => r.charAt(0).toUpperCase() + r.slice(1)).join(', ')}
            </span>
          )}
        </div>
      </div>

      {/* Article Sections */}
      <div className="space-y-6">
        {article.sections.map((section, idx) => (
          <div key={idx} className="border-b border-background-100 pb-6 last:border-b-0">
            <h2 className="font-heading text-lg font-semibold text-foreground-950 mb-3">{section.heading}</h2>
            <div className="text-sm text-foreground-700 leading-relaxed space-y-3">
              {section.body.split('\n\n').map((paragraph, pIdx) => (
                <p key={pIdx}>{paragraph}</p>
              ))}
            </div>

            {section.warningNote && (
              <div className="mt-4 bg-amber-50 border border-amber-200 rounded-lg px-4 py-3 flex items-start gap-2.5">
                <i className="ri-error-warning-line text-amber-600 mt-0.5 flex-shrink-0" />
                <p className="text-xs text-amber-800">{section.warningNote}</p>
              </div>
            )}

            {section.tipNote && (
              <div className="mt-4 bg-emerald-50 border border-emerald-200 rounded-lg px-4 py-3 flex items-start gap-2.5">
                <i className="ri-lightbulb-line text-emerald-600 mt-0.5 flex-shrink-0" />
                <p className="text-xs text-emerald-800">{section.tipNote}</p>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Related Articles */}
      {relatedArticles.length > 0 && (
        <div className="mt-10 border-t border-background-200 pt-6">
          <h3 className="font-heading text-sm font-semibold text-foreground-900 mb-3">Related Articles</h3>
          <div className="space-y-1">
            {relatedArticles.map(rel => (
              <Link
                key={rel.id}
                to={`/dashboard/help/${rel.slug}`}
                className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-background-50 text-sm text-foreground-600 hover:text-accent-600 transition-colors cursor-pointer"
              >
                <i className="ri-file-text-line text-foreground-400" />
                {rel.title}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* More in category */}
      {categoryArticles.length > 0 && (
        <div className="mt-6 border-t border-background-200 pt-6">
          <h3 className="font-heading text-sm font-semibold text-foreground-900 mb-3">
            More in {category?.label}
          </h3>
          <div className="space-y-1">
            {categoryArticles.map(cat => (
              <Link
                key={cat.id}
                to={`/dashboard/help/${cat.slug}`}
                className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-background-50 text-sm text-foreground-600 hover:text-accent-600 transition-colors cursor-pointer"
              >
                <i className="ri-file-text-line text-foreground-400" />
                {cat.title}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Feedback CTA */}
      <div className="mt-10 bg-background-50 border border-background-200 rounded-xl p-5 flex items-center gap-4">
        <div className="w-10 h-10 rounded-full bg-accent-100 flex items-center justify-center flex-shrink-0">
          <i className="ri-thumb-up-line text-accent-600" />
        </div>
        <div>
          <p className="text-sm font-medium text-foreground-900">Was this article helpful?</p>
          <p className="text-xs text-foreground-500 mt-0.5">
            If not, let us know what you were looking for using the Feedback button.
          </p>
        </div>
      </div>
    </div>
  );
}