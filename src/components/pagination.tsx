import { type FC } from 'hono/jsx'

interface PaginationProps {
  page: number
  pageCount: number
  getPageUrl: (page: number) => string
}

export const Pagination: FC<PaginationProps> = ({
  page,
  pageCount,
  getPageUrl,
}) => (
  <nav class="pagination" aria-label="Pagination">
    {page > 1 && (
      <a class="pagination__link" href={getPageUrl(page - 1)} rel="prev">
        Previous
      </a>
    )}
    <span class="pagination__status">
      Page {page} of {pageCount}
    </span>
    {page < pageCount && (
      <a class="pagination__link" href={getPageUrl(page + 1)} rel="next">
        Next
      </a>
    )}
  </nav>
)
