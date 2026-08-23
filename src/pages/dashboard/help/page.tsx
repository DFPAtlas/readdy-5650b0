import { useState, useMemo, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { HELP_ARTICLES, searchHelpArticles } from '@/data/helpArticles';
import { HELP_CATEGORIES } from '@/types/help';
import type { HelpArticle, HelpCategory } from '@/types/help';

export default function HelpCentre() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<HelpCategory | 'all'>('all');

  const results = useMemo(() => {
    if (searchQuery.trim().length >= 2) {
      return searchHelpArticles(searchQuery);
    }
    return null;
  }, [searchQuery]);

  const filteredArticles = useMemo(() => {
    if (selectedCategory === 'all') return HELP_ARTICLES.filter(a => a.status === 'published');
    return HELP_ARTICLES.filter(a => a.category === selectedCategory && a.status === 'published');
  }, [selectedCategory]);

  const popularArticles = useMemo(() => {
    return HELP_ARTICLES.filter(a => a.status === 'published').slice(0, 6);
  }, []);

  const handleArticleClick = useCallback((slug: string) => {
    navigate(`/dashboard/help/${slug}`);
  }, [navigate]);

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground-950">Help Centre</h1>
        <p className="text-sm text-foreground-600 mt-1">Find answers, learn GarageFlow, and get support.</p>
      </div>

      {/* Search */}
      <div className="relative">
        <div className="relative">
          <i className="ri-search-line absolute left-4 top-1/2 -translate-y-1/2 text-foreground-400 text-lg" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search help articles..."
            className="w-full pl-11 pr-4 py-3 text-sm rounded-xl border border-background-200 bg-background-50 focus:outline-none focus:ring-2 focus:ring-accent-400 focus:border-accent-400 transition-shadow"
            autoFocus
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-foreground-400 hover:text-foreground-600 cursor-pointer"
            >
              <i className="ri-close-line" />
            </button>
          )}
        </div>

        {/* Search Results */}
        {results !== null && (
          <div className="mt-4">
            {results.length > 0 ? (
              <div className="space-y-1">
                <p className="text-xs text-foreground-500 mb-3">
                  {results.length} result{results.length !== 1 ? 's' : ''} for &quot;{searchQuery}&quot;
                </p>
                {results.map(article => (
                  <button
                    key={article.id}
                    type="button"
                    onClick={() => handleArticleClick(article.slug)}
                    className="w-full text-left p-3 rounded-lg hover:bg-background-50 border border-transparent hover:border-background-200 transition-colors cursor-pointer"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-lg bg-background-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <i className={`${HELP_CATEGORIES.find(c => c.key === article.category)?.icon || 'ri-question-line'} text-foreground-500`} />
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-sm text-foreground-900">{article.title}</p>
                        <p className="text-xs text-foreground-500 mt-0.5 line-clamp-2">{article.summary}</p>
                        <div className="flex items-center gap-2 mt-1.5">
                          <span className="text-xs text-foreground-400 bg-background-100 px-2 py-0.5 rounded-full">
                            {HELP_CATEGORIES.find(c => c.key === article.category)?.label}
                          </span>
                          <span className="text-xs text-foreground-400">{article.readingTimeMinutes} min read</span>
                        </div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="text-center py-10">
                <div className="w-14 h-14 mx-auto flex items-center justify-center rounded-full bg-background-100 mb-3">
                  <i className="ri-search-line text-2xl text-foreground-400" />
                </div>
                <p className="font-medium text-foreground-800">No results for &quot;{searchQuery}&quot;</p>
                <p className="text-sm text-foreground-500 mt-1 mb-4">Try different keywords or browse by category below.</p>
                <div className="flex items-center justify-center gap-2 flex-wrap">
                  <span className="text-xs text-foreground-500">Still need help?</span>
                  <button type="button" onClick={() => setSearchQuery('')} className="text-sm text-accent-600 hover:text-accent-700 font-medium cursor-pointer whitespace-nowrap">
                    Browse all articles
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* If searching and no results, stop here */}
      {results !== null ? null : (
        <>
          {/* Popular Articles */}
          <section>
            <h2 className="font-heading text-lg font-semibold text-foreground-950 mb-4">Popular Articles</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {popularArticles.map(article => (
                <button
                  key={article.id}
                  type="button"
                  onClick={() => handleArticleClick(article.slug)}
                  className="text-left p-4 rounded-xl border border-background-200 bg-background-50 hover:border-background-300 transition-colors cursor-pointer group"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-lg bg-background-100 flex items-center justify-center flex-shrink-0 group-hover:bg-accent-100 transition-colors">
                      <i className={`${HELP_CATEGORIES.find(c => c.key === article.category)?.icon || 'ri-file-text-line'} text-foreground-500 group-hover:text-accent-600 text-sm`} />
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-sm text-foreground-900 group-hover:text-accent-600 transition-colors">{article.title}</p>
                      <p className="text-xs text-foreground-500 mt-0.5 line-clamp-2">{article.summary}</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* Categories */}
          <section>
            <h2 className="font-heading text-lg font-semibold text-foreground-950 mb-4">Browse by Category</h2>

            {/* Category Tabs */}
            <div className="flex items-center gap-1.5 mb-6 overflow-x-auto pb-2">
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
                className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                  selectedCategory === 'all' ? 'bg-accent-500 text-background-50' : 'bg-background-100 text-foreground-600 hover:bg-background-200'
                }`}
              >
                All
              </button>
              {HELP_CATEGORIES.map(cat => (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => setSelectedCategory(cat.key)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                    selectedCategory === cat.key ? 'bg-accent-500 text-background-50' : 'bg-background-100 text-foreground-600 hover:bg-background-200'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Article List */}
            <div className="space-y-2">
              {filteredArticles.map(article => (
                <button
                  key={article.id}
                  type="button"
                  onClick={() => handleArticleClick(article.slug)}
                  className="w-full text-left p-4 rounded-lg border border-background-200 bg-background-50 hover:border-background-300 transition-colors cursor-pointer flex items-start gap-4"
                >
                  <div className="w-10 h-10 rounded-lg bg-background-100 flex items-center justify-center flex-shrink-0">
                    <i className={`${HELP_CATEGORIES.find(c => c.key === article.category)?.icon || 'ri-file-text-line'} text-foreground-500 text-lg`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm text-foreground-900">{article.title}</p>
                    <p className="text-xs text-foreground-500 mt-0.5 line-clamp-2">{article.summary}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-xs text-foreground-400">{article.readingTimeMinutes} min read</span>
                      {article.intendedRoles.length > 0 && (
                        <span className="text-xs text-foreground-400">
                          · For {article.intendedRoles.map(r => r.charAt(0).toUpperCase() + r.slice(1)).join(', ')}
                        </span>
                      )}
                    </div>
                  </div>
                  <i className="ri-arrow-right-s-line text-foreground-400 flex-shrink-0 mt-1" />
                </button>
              ))}

              {filteredArticles.length === 0 && (
                <div className="text-center py-8">
                  <p className="text-sm text-foreground-500">No articles in this category yet.</p>
                </div>
              )}
            </div>
          </section>

          {/* Still Need Help */}
          <section className="bg-background-50 border border-background-200 rounded-xl p-6 text-center">
            <div className="w-12 h-12 mx-auto flex items-center justify-center rounded-full bg-accent-100 mb-3">
              <i className="ri-customer-service-2-line text-accent-600 text-xl" />
            </div>
            <h2 className="font-heading text-lg font-semibold text-foreground-950 mb-2">Still need help?</h2>
            <p className="text-sm text-foreground-600 mb-4 max-w-md mx-auto">
              Can&apos;t find what you&apos;re looking for? Send us feedback or contact the GarageFlow support team.
            </p>
            <div className="flex items-center justify-center gap-3">
              <Link
                to="/dashboard/settings"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-accent-500 text-background-50 text-sm font-medium hover:bg-accent-600 transition-colors cursor-pointer whitespace-nowrap"
              >
                <i className="ri-feedback-line" /> Send Feedback
              </Link>
              <Link
                to="/support"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-background-200 text-foreground-700 text-sm font-medium hover:bg-background-50 transition-colors cursor-pointer whitespace-nowrap"
              >
                <i className="ri-external-link-line" /> Visit Support
              </Link>
            </div>
          </section>
        </>
      )}
    </div>
  );
}