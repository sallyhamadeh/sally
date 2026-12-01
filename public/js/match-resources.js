for (const card of document.querySelectorAll('[data-book-search]')) {
    const findBooksButton = card.querySelector('[data-resources-url]');
    const bookStatus = card.querySelector('[data-book-status]');
    const bookList = card.querySelector('[data-book-list]');

    // Fetches books and updates only the selected skill card.
    findBooksButton.addEventListener('click', async () => {
        findBooksButton.disabled = true;
        bookStatus.classList.remove('error');
        bookStatus.textContent = 'Looking for books…';
        bookList.replaceChildren();
        bookList.hidden = true;

        try {
            const response = await fetch(findBooksButton.dataset.resourcesUrl);

            if (response.status === 401) {
                window.location.assign('/login');
                return;
            }

            const result = await response.json();

            if (!response.ok) {
                bookStatus.textContent =
                    result.error?.message || 'Could not load books. Please try again.';
                bookStatus.classList.add('error');
                return;
            }

            if (result.length === 0) {
                bookStatus.textContent = 'No books found for this skill.';
                return;
            }

            for (const book of result) {
                const item = document.createElement('li');
                const link = document.createElement('a');
                link.href = book.url;
                link.textContent = book.title;

                const details = [...book.authors];

                if (book.year !== null) {
                    details.push(String(book.year));
                }

                item.append(link);

                if (details.length > 0) {
                    item.append(` — ${details.join(' · ')}`);
                }

                bookList.append(item);
            }

            bookList.hidden = false;
            bookStatus.textContent = result.length === 1
                ? 'Found 1 book.'
                : `Found ${result.length} books.`;
        } catch {
            bookStatus.textContent = 'Could not load books. Please try again.';
            bookStatus.classList.add('error');
        } finally {
            findBooksButton.disabled = false;
        }
    });
}
