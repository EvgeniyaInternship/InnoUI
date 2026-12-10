import { httpClient, requireData } from '@/shared/api/http-client';
import { parsePagedResultDto } from '@/shared/api/dto/paged-result-dto';
import type { PagedResultDto } from '@/shared/api/dto/paged-result-dto';
import { buildUrl } from '@/shared/lib/build-url';

const maxPageSize = 100;

type ReadAllPagesOptions = {
  query?: URLSearchParams;
  fallbackMessage: string;
  networkMessage?: string;
};

export async function readAllPages<T>(
  url: string,
  parseItem: (value: unknown) => T | null,
  options: ReadAllPagesOptions,
): Promise<T[]> {
  const first = await readPage(url, parseItem, options, 0);
  if (!Number.isInteger(first.totalPages) || first.totalPages < 0) {
    throw new Error(options.fallbackMessage);
  }
  if (first.totalPages < 1) {
    if (first.items.length > 0) {
      throw new Error(options.fallbackMessage);
    }
    return [];
  }
  const pageCount = first.totalPages;
  if (pageCount === 1) {
    return [...first.items];
  }
  const rest = await Promise.all(
    Array.from({ length: pageCount - 1 }, (_, index) =>
      readPage(url, parseItem, options, index + 1),
    ),
  );
  return [first, ...rest].flatMap((page) => [...page.items]);
}

async function readPage<T>(
  url: string,
  parseItem: (value: unknown) => T | null,
  options: ReadAllPagesOptions,
  pageNumber: number,
): Promise<PagedResultDto<T>> {
  const params = new URLSearchParams(options.query);
  params.set('PageNumber', String(pageNumber));
  params.set('PageSize', String(maxPageSize));
  const response = await httpClient.get<PagedResultDto<T>>(
    buildUrl(url, { query: params }),
    {
      fallbackMessage: options.fallbackMessage,
      networkMessage: options.networkMessage,
      parse: parsePagedResultDto(parseItem),
    },
  );
  return requireData(response);
}
