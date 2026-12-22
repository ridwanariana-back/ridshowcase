import { db } from '@/db';
import { projects } from '@/db/schema';
import { ilike, or, sql, desc, and, eq } from 'drizzle-orm';
import SearchBar from '@/components/SearchBar';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import ThemeToggle from '@/components/ThemeToggle';
import { Link } from '@/i18n/routing';
import { getTranslations } from 'next-intl/server';
import { ArrowDown, Code2, Database, Image, ExternalLink, UserCheck, LayoutGrid, Layers, Sparkles } from 'lucide-react';
import { isCategory, type Category } from '@/lib/categories';

export default async function HomePage({
  params,
  searchParams
}: {
  params: Promise<{ locale: 'en' | 'id' }>;
  searchParams: Promise<{ q?: string; page?: string; category?: string }>;
}) {
  const { locale } = await params;
  const { q, page, category } = await searchParams;
  const t = await getTranslations();

  const MAIN_PORTFOLIO_URL = 'https://ridwanarianaportfolio.my.id';

  const query = q || '';
  const categoryParam = isCategory(category) ? category : '';
  const currentPage = Number(page) || 1;
  const itemsPerPage = 9;
  const offset = (currentPage - 1) * itemsPerPage;

  const whereCondition = and(
    query
      ? or(
          ilike(projects.title, `%${query}%`),
          sql`exists (select 1 from unnest(${projects.techStack}) elem where elem ilike ${`%${query}%`})`
        )
      : undefined,
    categoryParam ? eq(projects.category, categoryParam) : undefined
  );

  const [dataList, countResult, categoryRows] = await Promise.all([
    db
      .select()
      .from(projects)
      .where(whereCondition)
      .orderBy(desc(projects.createdAt))
      .limit(itemsPerPage)
      .offset(offset),
    db.select({ count: sql<number>`count(*)` }).from(projects).where(whereCondition),
    db.selectDistinct({ category: projects.category }).from(projects).orderBy(projects.category),
  ]);

  const totalItems = Number(countResult[0]?.count || 0);
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const availableCategories: Category[] = categoryRows
    .map((row) => row.category)
    .filter((c): c is Category => isCategory(c));

  const buildHref = (overrides: { q?: string; category?: string; page?: number }) => {
    const params = new URLSearchParams();
    const nextQ = overrides.q !== undefined ? overrides.q : query;
    const nextCategory = overrides.category !== undefined ? overrides.category : categoryParam;
    if (nextQ) params.set('q', nextQ);
    if (nextCategory) params.set('category', nextCategory);
    if (overrides.page !== undefined) params.set('page', String(overrides.page));
    const qs = params.toString();
    return qs ? `/?${qs}` : '/';
  };

  return (
    <div className="w-full min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors duration-300 flex flex-col justify-between">
      <div>
        {/* --- HERO SECTION --- */}
        <section className="relative min-h-[72vh] w-full flex flex-col justify-between items-center px-4 py-8 overflow-hidden bg-gradient-to-b from-blue-50 via-slate-50 to-slate-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 border-b border-slate-200 dark:border-slate-800/80">
          {/* Dekorasi latar */}
          <div aria-hidden className="pointer-events-none absolute inset-0">
            <div className="absolute -top-24 left-1/2 -translate-x-1/2 h-72 w-[42rem] max-w-full rounded-full bg-blue-500/15 dark:bg-blue-500/20 blur-3xl" />
            <div className="absolute top-1/3 -left-24 h-56 w-56 rounded-full bg-indigo-400/15 dark:bg-indigo-500/10 blur-3xl" />
            <div className="absolute bottom-0 -right-16 h-56 w-56 rounded-full bg-sky-400/15 dark:bg-sky-500/10 blur-3xl" />
          </div>

          {/* Top Navbar */}
          <header className="w-full max-w-6xl flex justify-between items-center z-10">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-blue-600/10 border border-blue-500/20 dark:bg-blue-600/20 dark:border-blue-500/30 rounded-xl text-blue-600 dark:text-blue-400">
                <Image className="w-5 h-5" />
              </div>
              <span className="font-extrabold text-xl text-slate-900 dark:text-white tracking-tight">
                ridshowcase
              </span>
            </div>

            {/* Controls: Portfolio Link, Theme, Language */}
            <div className="flex items-center gap-3">
              <a
                href={MAIN_PORTFOLIO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600/10 hover:bg-blue-600/20 border border-blue-500/30 text-blue-600 dark:text-blue-400 text-xs font-semibold transition"
              >
                <span>{t('Header.mainPortfolio')}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>

              <ThemeToggle />
              <LanguageSwitcher />
            </div>
          </header>

          {/* Hero Content */}
          <div className="w-full max-w-3xl text-center space-y-6 my-auto z-10 px-2 py-10">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              {t('Hero.badge')}
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-[1.08]">
              {t('Hero.title')}
            </h1>

            <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base md:text-lg max-w-2xl mx-auto font-normal leading-relaxed">
              {t('Hero.subtitle')}
            </p>

            <div className="pt-2">
              <SearchBar />
            </div>

            {/* Statistik */}
            <div className="pt-6">
              <div className="mx-auto grid max-w-xl grid-cols-3 divide-x divide-slate-200 dark:divide-slate-800 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 bg-white/70 dark:bg-slate-900/70 backdrop-blur px-2 py-4 shadow-sm">
                <div className="px-2 text-center">
                  <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">{totalItems}</p>
                  <p className="mt-1 flex items-center justify-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    <LayoutGrid className="w-3.5 h-3.5 text-blue-500" />
                    {t('Hero.statTemplates')}
                  </p>
                </div>
                <div className="px-2 text-center">
                  <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">{availableCategories.length}</p>
                  <p className="mt-1 flex items-center justify-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    <Layers className="w-3.5 h-3.5 text-indigo-500" />
                    {t('Hero.statCategories')}
                  </p>
                </div>
                <div className="px-2 text-center">
                  <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">Next.js</p>
                  <p className="mt-1 flex items-center justify-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    <Code2 className="w-3.5 h-3.5 text-emerald-500" />
                    {t('Hero.statStack')}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Indicator Scroll Down */}
          <a href="#projects-section" className="flex flex-col items-center gap-2 z-10 text-slate-400 dark:text-slate-500 text-xs animate-bounce cursor-pointer pb-2">
            <span>{t('Hero.scrollDown')}</span>
            <ArrowDown className="w-4 h-4" />
          </a>
        </section>

        {/* --- CATALOG CONTENT SECTION --- */}
        <section id="projects-section" className="max-w-6xl mx-auto px-4 py-16 space-y-8 scroll-mt-6">
          <div className="flex flex-wrap justify-between items-end gap-3 border-b border-slate-200 dark:border-slate-800/80 pb-4">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">{t('Catalog.title')}</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {query ? t('Catalog.subSearch', { query }) : t('Catalog.subAll')}
              </p>
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {t('Catalog.count', { count: totalItems })}
            </span>
          </div>

          {/* Filter Kategori */}
          <div className="space-y-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              {t('Categories.label')}
            </p>
            <div className="flex flex-wrap gap-2">
              <Link
                href={buildHref({ category: '', page: 1 })}
                className={`px-4 py-2 rounded-full text-xs font-semibold border transition ${
                  !categoryParam
                    ? 'bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-600/25'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-blue-500/50 hover:text-blue-600 dark:hover:text-blue-400'
                }`}
              >
                {t('Categories.all')}
              </Link>
              {availableCategories.map((cat) => (
                <Link
                  key={cat}
                  href={buildHref({ category: cat, page: 1 })}
                  className={`px-4 py-2 rounded-full text-xs font-semibold border transition ${
                    categoryParam === cat
                      ? 'bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-600/25'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-blue-500/50 hover:text-blue-600 dark:hover:text-blue-400'
                  }`}
                >
                  {t(`Categories.${cat}`)}
                </Link>
              ))}
            </div>
          </div>

          {/* Grid Proyek */}
          {dataList.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {dataList.map((item) => (
                <article
                  key={item.id}
                  className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500/60 dark:hover:border-blue-500/50 rounded-2xl overflow-hidden flex flex-col justify-between transition-all duration-300 hover:-translate-y-1.5 shadow-sm hover:shadow-xl hover:shadow-blue-500/10 dark:shadow-none dark:hover:shadow-blue-500/5"
                >
                  <div>
                    <div className="relative h-48 w-full overflow-hidden bg-slate-100 dark:bg-slate-950">
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <span className="absolute left-3 top-3 rounded-full bg-slate-950/70 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur">
                        {t(`Categories.${item.category}`)}
                      </span>
                    </div>

                    <div className="p-5 space-y-3">
                      <h3 className="text-lg font-bold leading-snug text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                        {item.title}
                      </h3>
                      <p className="text-slate-600 dark:text-slate-400 text-[13px] line-clamp-2 leading-relaxed">
                        {locale === 'en' ? item.shortDescEn : item.shortDescId}
                      </p>

                      <div className="flex items-center gap-3 text-[11px] text-slate-500 dark:text-slate-500 pt-3 border-t border-slate-100 dark:border-slate-800/60">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <Code2 className="w-3.5 h-3.5 shrink-0 text-blue-500 dark:text-blue-400" />
                          <span className="truncate">{item.techStack.join(', ')}</span>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <Database className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400" />
                          <span>{item.databaseUsed}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-5 pt-0">
                    <Link
                      href={`/project/${item.slug}`}
                      className="block w-full text-center bg-slate-100 dark:bg-slate-800 hover:bg-blue-600 dark:hover:bg-blue-600 text-slate-700 dark:text-slate-200 hover:text-white dark:hover:text-white font-semibold text-xs py-2.5 rounded-xl transition-all duration-200"
                    >
                      {t('Card.viewDetails')}
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-2xl text-slate-500 dark:text-slate-400 text-sm">
              {t('Catalog.empty')}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-4 pt-4">
              {currentPage > 1 && (
                <Link
                  href={buildHref({ page: currentPage - 1 })}
                  className="px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs text-slate-700 dark:text-white rounded-xl transition"
                >
                  {t('Pagination.previous')}
                </Link>
              )}
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {t('Pagination.page')} {currentPage} / {totalPages}
              </span>
              {currentPage < totalPages && (
                <Link
                  href={buildHref({ page: currentPage + 1 })}
                  className="px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs text-slate-700 dark:text-white rounded-xl transition"
                >
                  {t('Pagination.next')}
                </Link>
              )}
            </div>
          )}

          {/* --- BANNER CTA MAIN PORTFOLIO --- */}
          <div className="mt-16 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-3xl p-8 text-white shadow-xl shadow-blue-600/20 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-2 text-center md:text-left">
              <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-xs font-medium">
                <UserCheck className="w-3.5 h-3.5" />
                <span>About Developer</span>
              </div>
              <h3 className="text-2xl font-bold tracking-tight">{t('Banner.title')}</h3>
              <p className="text-blue-100 text-xs md:text-sm max-w-xl">
                {t('Banner.subtitle')}
              </p>
            </div>
            <a
              href={MAIN_PORTFOLIO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3.5 bg-white text-blue-600 hover:bg-blue-50 font-bold text-xs rounded-xl shadow-lg transition shrink-0 flex items-center gap-2"
            >
              <span>{t('Banner.button')}</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </section>
      </div>

      {/* --- FOOTER --- */}
      <footer className="w-full border-t border-slate-200 dark:border-slate-800/80 bg-white dark:bg-slate-950 py-8 px-4 text-center text-xs text-slate-500 dark:text-slate-400">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          <p>&copy; {new Date().getFullYear()} ridshowcase. {t('Footer.copyright')}</p>
          <a
            href={MAIN_PORTFOLIO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 font-medium"
          >
            <span>{t('Footer.portfolioLink')}</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </footer>
    </div>
  );
}
