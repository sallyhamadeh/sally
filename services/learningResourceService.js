const CACHE_TTL_MS = 10 * 60 * 1000;
const bookSearchCache = new Map();

// Searches Crossref for books whose titles match the learning skill (skillName string) → Promise<book array>.
async function findBooksForSkill(skillName) {
    const query = skillName.trim();
    const cacheKey = query.toLowerCase();
    const cached = bookSearchCache.get(cacheKey);

    if (cached && cached.expiresAt > Date.now()) {
        return cached.books;
    }

    const url = new URL('https://api.crossref.org/works');
    url.search = new URLSearchParams({
        'query.title': query,
        filter: 'type:book',
        rows: '5',
        select: 'DOI,title,author,published'
    }).toString();

    try {
        const response = await fetch(url, {
            headers: {
                'User-Agent': 'SkillSwap/1.0',
                Accept: 'application/json'
            },
            signal: AbortSignal.timeout(8000)
        });

        if (!response.ok) {
            throw new Error(`Crossref returned HTTP ${response.status}.`);
        }

        const data = await response.json();
        const items = data.message?.items;

        if (!Array.isArray(items)) {
            throw new Error('Crossref returned an unexpected response.');
        }

        const books = [];
        const seenTitles = new Set();

        for (const item of items) {
            const title = item.title?.[0]?.trim();
            const doi = item.DOI;

            if (!title || !doi || seenTitles.has(title.toLowerCase())) {
                continue;
            }

            // Extracts a usable display name from the Crossref author record (author → string).
            const authors = (item.author || []).map(author =>
                author.name || [author.given, author.family].filter(Boolean).join(' ')
            ).filter(Boolean);

            const year = item.published?.['date-parts']?.[0]?.[0];
            const doiPath = doi.split('/').map(encodeURIComponent).join('/');

            books.push({
                title,
                authors,
                year: Number.isInteger(year) ? year : null,
                url: `https://doi.org/${doiPath}`
            });

            seenTitles.add(title.toLowerCase());

            if (books.length === 3) {
                break;
            }
        }

        bookSearchCache.set(cacheKey, {
            books,
            expiresAt: Date.now() + CACHE_TTL_MS
        });

        return books;
    } catch (cause) {
        const timedOut = cause.name === 'TimeoutError';
        const error = new Error(timedOut
            ? 'The book search took too long. Please try again.'
            : 'Could not load books from Crossref. Please try again.');

        error.statusCode = timedOut ? 504 : 502;
        throw error;
    }
}

module.exports = { findBooksForSkill };