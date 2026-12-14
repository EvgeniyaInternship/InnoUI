import { authRefreshUrl } from '@/shared/config/auth';
import {
  hasStoredSession,
  refreshSignedInSession,
} from '@/shared/session/refresh-session';

export type EmptySuccess = {
  success: true;
};

export type HttpResult<T> =
  | {
      ok: true;
      status: number;
      data: T;
      message: '';
    }
  | {
      ok: false;
      status: number;
      data: null;
      message: string;
    };

export function requireData<T>(result: HttpResult<T>): T {
  if (!result.ok) {
    throw new Error(result.message);
  }
  return result.data;
}

export type JsonParser<T> = (value: unknown) => T | null;

type HttpOptions<T> = {
  fallbackMessage?: string;
  networkMessage?: string;
  credentials?: RequestCredentials;
  parse?: JsonParser<T>;
};

type ProblemBody = {
  detail?: string;
  title?: string;
  errors?: Record<string, string[]>;
};

const defaultFallbackMessage = 'Request failed.';
const defaultNetworkMessage = 'Could not reach the service.';

export const httpClient = {
  get<TResponse>(
    url: string,
    options: HttpOptions<TResponse> & { parse: JsonParser<TResponse> },
  ): Promise<HttpResult<TResponse>> {
    return send('GET', url, undefined, options);
  },
  post<TResponse = EmptySuccess, TRequest extends object = object>(
    url: string,
    body: TRequest,
    options?: HttpOptions<TResponse>,
  ): Promise<HttpResult<TResponse>> {
    return send('POST', url, body, options);
  },
  put<TResponse = EmptySuccess, TRequest extends object = object>(
    url: string,
    body: TRequest,
    options?: HttpOptions<TResponse>,
  ): Promise<HttpResult<TResponse>> {
    return send('PUT', url, body, options);
  },
  delete(
    url: string,
    options?: HttpOptions<EmptySuccess>,
  ): Promise<HttpResult<EmptySuccess>> {
    return send<EmptySuccess>('DELETE', url, undefined, options);
  },
};

async function send<T>(
  method: string,
  url: string,
  body: object | undefined,
  options?: HttpOptions<T>,
  attempt = 0,
): Promise<HttpResult<T>> {
  const headers = new Headers({ Accept: 'application/json' });
  if (body !== undefined) {
    headers.set('Content-Type', 'application/json');
  }
  try {
    const response = await fetch(url, {
      method,
      credentials: options?.credentials ?? 'include',
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const result = await readResponse<T>(
      response,
      options?.fallbackMessage ?? defaultFallbackMessage,
      options?.parse,
    );
    if (canRenewSession(result.status, url, options?.credentials, attempt)) {
      const renewed = await refreshSignedInSession();
      if (renewed === 'renewed') {
        return send(method, url, body, options, attempt + 1);
      }
    }
    return result;
  } catch {
    return {
      ok: false,
      status: 0,
      data: null,
      message: options?.networkMessage ?? defaultNetworkMessage,
    };
  }
}

function canRenewSession(
  status: number,
  url: string,
  credentials: RequestCredentials | undefined,
  attempt: number,
): boolean {
  return (
    status === 401 &&
    attempt === 0 &&
    credentials !== 'omit' &&
    url !== authRefreshUrl &&
    hasStoredSession()
  );
}

async function readResponse<T>(
  response: Response,
  fallbackMessage: string,
  parse?: JsonParser<T>,
): Promise<HttpResult<T>> {
  const text = await response.text();
  if (!response.ok) {
    return {
      ok: false,
      status: response.status,
      data: null,
      message: readProblemMessage(text, fallbackMessage),
    };
  }
  if (response.status === 204 || text.trim().length === 0) {
    if (parse !== undefined) {
      return {
        ok: false,
        status: response.status,
        data: null,
        message: fallbackMessage,
      };
    }
    return {
      ok: true,
      status: response.status,
      data: { success: true } as T,
      message: '',
    };
  }
  if (parse === undefined) {
    return {
      ok: true,
      status: response.status,
      data: { success: true } as T,
      message: '',
    };
  }
  try {
    const body: unknown = JSON.parse(text);
    const data = parse(body);
    if (data === null) {
      return {
        ok: false,
        status: response.status,
        data: null,
        message: fallbackMessage,
      };
    }
    return {
      ok: true,
      status: response.status,
      data,
      message: '',
    };
  } catch {
    return {
      ok: false,
      status: response.status,
      data: null,
      message: fallbackMessage,
    };
  }
}

function readProblemMessage(text: string, fallbackMessage: string): string {
  try {
    const body = JSON.parse(text) as ProblemBody;
    const errorMessages = body.errors
      ? Object.values(body.errors)
          .flat()
          .filter(
            (message): message is string =>
              typeof message === 'string' && message.length > 0,
          )
      : [];
    if (errorMessages.length > 0) {
      return errorMessages.join(' ');
    }
    if (typeof body.detail === 'string' && body.detail.length > 0) {
      return body.detail;
    }
    if (typeof body.title === 'string' && body.title.length > 0) {
      return body.title;
    }
  } catch {
    return fallbackMessage;
  }
  return fallbackMessage;
}
