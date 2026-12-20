import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CHAOS_GIS_ENDPOINTS,
  buildChaosHistory,
  buildUserGeminiPayload,
  deriveGeminiProxyUrl,
  extractGeminiSseError,
  extractNonThoughtTextFromCandidate,
  filterAndRankAvailableModels,
  filterAndRankProviderModels,
  pickDefaultProviderModel,
  pickDefaultUserModel,
  retrieveChaosEvidence,
} from '@site/shared/chaos-core.mjs';

export type ChaosProvider = 'gemini' | 'openai' | 'claude' | 'grok';

export const PROVIDER_LABELS: Record<ChaosProvider, string> = {
  gemini: 'Gemini',
  openai: 'OpenAI',
  claude: 'Claude',
  grok: 'Grok',
};

export const PROVIDER_KEY_META: Record<
  ChaosProvider,
  { badge: string; label: string; placeholder: string }
> = {
  gemini: {
    badge: 'Google AI Studio (Personal Quota)',
    label: 'Personal Google AI Studio Key (volatile — memory only)',
    placeholder: 'AIza...',
  },
  openai: {
    badge: 'OpenAI (Volatile Session Key)',
    label: 'OpenAI API Key (volatile — memory only)',
    placeholder: 'sk-proj-...',
  },
  claude: {
    badge: 'Anthropic Claude (Volatile Session Key)',
    label: 'Anthropic Claude API Key (volatile — memory only)',
    placeholder: 'sk-ant-...',
  },
  grok: {
    badge: 'xAI Grok (Volatile Session Key)',
    label: 'xAI Grok API Key (volatile — memory only)',
    placeholder: 'xai-...',
  },
};

export interface SourceItem {
  ref: string;
  product: 'chaosengine' | 'shaft_engine' | 'ecosystem_shared';
  title: string;
  heading: string;
  url: string;
  mdUrl: string;
  excerpt?: string;
}

export interface ChatTurn {
  role: 'user' | 'model';
  text: string;
  sources?: SourceItem[];
  model?: string;
  provider?: ChaosProvider;
  isError?: boolean;
}

export interface AvailableModel {
  id: string;
  displayName: string;
  outputTokenLimit: number;
  thinking: boolean;
  family: string;
}

export interface QuotaProject {
  projectId: string;
  name: string;
}

interface GoogleTokenResponse {
  access_token?: string;
  expires_in?: number | string;
  error?: string;
  error_description?: string;
}

declare global {
  interface Window {
    google?: {
      accounts?: {
        oauth2?: {
          initTokenClient: (cfg: {
            client_id: string;
            scope: string;
            callback: (resp: GoogleTokenResponse) => void;
            error_callback?: (err: { type?: string; message?: string }) => void;
          }) => { requestAccessToken: (opts?: { prompt?: string }) => void };
          revoke?: (token: string, done?: () => void) => void;
        };
      };
    };
  }
}

const GEMINI_API_BASE = CHAOS_GIS_ENDPOINTS.connect.find((u) => u.startsWith('https://generativelanguage.googleapis.com')) || 'https://generativelanguage.googleapis.com/v1beta';
const GOOGLE_USERINFO_URL = CHAOS_GIS_ENDPOINTS.connect.find((u) => u.startsWith('https://openidconnect.googleapis.com')) || 'https://openidconnect.googleapis.com/v1/userinfo';
const GIS_SCRIPT_SRC = CHAOS_GIS_ENDPOINTS.script[0];
const GIS_LOAD_TIMEOUT_MS = 15_000;
const AUTH_FETCH_TIMEOUT_MS = 15_000;
const FIRST_TOKEN_TIMEOUT_MS = 40_000;
const STREAM_INACTIVITY_TIMEOUT_MS = 30_000;
const DEFAULT_LLM_PROXY_URL = 'https://shaft-engine.mohab-mohieeldeen.workers.dev/api/llm-proxy';
const DEFAULT_GEMINI_PROXY_URL = 'https://shaft-engine.mohab-mohieeldeen.workers.dev/api/gemini-proxy';
const IDENTITY_ONLY_SCOPES = 'openid email profile';
const SHARED_GEMINI_MODELS: AvailableModel[] = [
  { id: 'shared-gemini', displayName: 'Chaos Shared (Free Tier)', outputTokenLimit: 8192, thinking: true, family: 'shared' },
];

export const STORE_OAUTH = 'shafthq.chaos.google_oauth_v1';
export const STORE_APIKEY = 'shafthq.chaos.google_apikey_v1';
export const STORE_CLIENT_ID = 'shafthq.chaos.google_client_id_v1';
export const STORE_PROJECT = 'shafthq.chaos.google_project_v1';
export const STORE_MODEL = 'shafthq.chaos.selected_model_v1';
export const STORE_QUOTA_MODE = 'shafthq.chaos.google_quota_mode_v1';

const modelStorageKey = (p: ChaosProvider): string =>
  p === 'gemini' ? STORE_MODEL : `shafthq.chaos.selected_model_${p}_v1`;

let cachedChunks: unknown[] | null = null;
let gisPromise: Promise<void> | null = null;

function ensureGisScript(): Promise<void> {
  if (typeof window === 'undefined' || window.google?.accounts?.oauth2?.initTokenClient) return Promise.resolve();
  if (gisPromise) return gisPromise;
  gisPromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector(`script[src="${GIS_SCRIPT_SRC}"]`) as HTMLScriptElement | null;
    if (existing?.dataset.loaded === '1' && window.google?.accounts?.oauth2?.initTokenClient) {
      resolve();
      return;
    }
    if (existing) existing.remove();
    const s = document.createElement('script');
    let settled = false;
    const timer = window.setTimeout(() => fail(), GIS_LOAD_TIMEOUT_MS);
    const cleanup = () => window.clearTimeout(timer);
    const fail = () => {
      if (settled) return;
      settled = true;
      cleanup();
      gisPromise = null;
      s.remove();
      reject(new Error('Unable to load Google Identity Services (check network or content blocker).'));
    };
    s.addEventListener(
      'load',
      () => {
        if (settled) return;
        if (!window.google?.accounts?.oauth2?.initTokenClient) {
          fail();
          return;
        }
        settled = true;
        cleanup();
        s.dataset.loaded = '1';
        resolve();
      },
      { once: true },
    );
    s.addEventListener('error', fail, { once: true });
    s.src = GIS_SCRIPT_SRC;
    s.async = true;
    s.defer = true;
    s.referrerPolicy = 'strict-origin-when-cross-origin';
    document.head.appendChild(s);
  });
  return gisPromise;
}

export const readStore = (s: Storage | undefined, k: string): string => {
  try {
    return s?.getItem(k) || '';
  } catch {
    return '';
  }
};

export const writeStore = (s: Storage | undefined, k: string, v: string): void => {
  try {
    if (s) v ? s.setItem(k, v) : s.removeItem(k);
  } catch {
    /* private mode */
  }
};

const getLocalStorage = (): Storage | undefined => {
  try {
    return typeof window !== 'undefined' ? window.localStorage : undefined;
  } catch {
    return undefined;
  }
};

async function fetchJsonWithAbortTimeout(
  url: string,
  init: RequestInit = {},
  timeoutMs = AUTH_FETCH_TIMEOUT_MS,
): Promise<{ ok: boolean; status: number; data: unknown }> {
  const controller = new AbortController();
  let timedOut = false;
  const timer = globalThis.setTimeout(() => {
    timedOut = true;
    controller.abort(new Error('Request timed out. Please retry.'));
  }, timeoutMs);
  try {
    const res = await fetch(url, { ...init, signal: controller.signal });
    const data = await res.json().catch(() => null);
    return { ok: res.ok, status: res.status, data };
  } catch (err) {
    if (timedOut) {
      throw new Error('Request timed out. Please retry.', { cause: err });
    }
    throw err;
  } finally {
    globalThis.clearTimeout(timer);
  }
}

export function useChaosGoogleSession(opts: {
  configuredClientId: string;
  configuredQuotaMode: string;
  chaosIndexUrl: string;
  llmProxyUrl?: string;
  pathname: string;
  scope: 'auto' | 'chaosengine' | 'shaft_engine' | 'both';
}) {
  const { configuredClientId, configuredQuotaMode, chaosIndexUrl, pathname, scope } = opts;
  const effectiveProxyUrl = (opts.llmProxyUrl || DEFAULT_LLM_PROXY_URL).trim();
  const effectiveGeminiProxyUrl = deriveGeminiProxyUrl(effectiveProxyUrl, DEFAULT_GEMINI_PROXY_URL);

  const [provider, setProviderState] = useState<ChaosProvider>('gemini');
  const [geminiAuthMode, setGeminiAuthMode] = useState<'none' | 'oauth' | 'apikey'>('none');
  // Volatile in-memory session keys ONLY: never written to localStorage or sessionStorage.
  const [volatileKeys, setVolatileKeys] = useState<Record<ChaosProvider, string>>({
    gemini: '',
    openai: '',
    claude: '',
    grok: '',
  });
  const [accessToken, setAccessToken] = useState('');
  const [tokenExpiresAt, setTokenExpiresAt] = useState(0);
  const [apiKeyDraft, setApiKeyDraft] = useState('');
  const [oauthEmail, setOauthEmail] = useState('');
  const [customClientId, setCustomClientId] = useState('');
  const [quotaProject, setQuotaProject] = useState('');
  const [quotaMode, setQuotaMode] = useState<'user-project' | 'peruserquota'>(
    configuredQuotaMode === 'peruserquota' ? 'peruserquota' : 'user-project',
  );
  const [modelsByProvider, setModelsByProvider] = useState<Record<ChaosProvider, AvailableModel[]>>({
    gemini: [],
    openai: [],
    claude: [],
    grok: [],
  });
  const [selectedModelByProvider, setSelectedModelByProvider] = useState<Record<ChaosProvider, string>>({
    gemini: '',
    openai: '',
    claude: '',
    grok: '',
  });
  const [authBusy, setAuthBusy] = useState(false);
  const [modelsLoading, setModelsLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [authError, setAuthError] = useState('');
  const [showAdvancedAuth, setShowAdvancedAuth] = useState(false);
  const [status, setStatus] = useState('');
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const abortRef = useRef<AbortController | null>(null);
  const inFlightRef = useRef(false);
  const discoverySeqRef = useRef(0);

  useEffect(() => () => {
    discoverySeqRef.current += 1;
    abortRef.current?.abort();
    abortRef.current = null;
    inFlightRef.current = false;
  }, []);

  const effectiveClientId = (customClientId || configuredClientId).trim();
  const activeVolatileKey = volatileKeys[provider];

  const authMode: 'none' | 'oauth' | 'apikey' =
    provider === 'gemini' ? geminiAuthMode : activeVolatileKey.trim() ? 'apikey' : 'none';

  const isAuthenticated = useMemo(() => {
    if (provider === 'gemini') {
      if (geminiAuthMode === 'apikey') return Boolean(volatileKeys.gemini.trim());
      if (geminiAuthMode === 'oauth') return Boolean(accessToken) && (tokenExpiresAt === 0 || Date.now() < tokenExpiresAt);
      return false;
    }
    return Boolean(activeVolatileKey.trim());
  }, [provider, geminiAuthMode, volatileKeys, accessToken, tokenExpiresAt, activeVolatileKey]);

  const userEmail = useMemo(() => {
    if (!isAuthenticated) return '';
    if (provider === 'gemini') {
      return geminiAuthMode === 'oauth' ? oauthEmail || 'Google Account' : PROVIDER_KEY_META.gemini.badge;
    }
    return PROVIDER_KEY_META[provider].badge;
  }, [isAuthenticated, provider, geminiAuthMode, oauthEmail]);

  const availableModels = modelsByProvider[provider];
  const selectedModel = selectedModelByProvider[provider];
  const canChat = isAuthenticated && Boolean(selectedModel) && !sending;

  const setProvider = useCallback((nextProvider: ChaosProvider) => {
    discoverySeqRef.current += 1;
    abortRef.current?.abort();
    abortRef.current = null;
    inFlightRef.current = false;
    setModelsLoading(false);
    setAuthBusy(false);
    setSending(false);
    setStatus('');
    setAuthError('');
    setApiKeyDraft('');
    setProviderState(nextProvider);
  }, []);

  const resetOAuthSession = useCallback((message: string) => {
    discoverySeqRef.current += 1;
    abortRef.current?.abort();
    abortRef.current = null;
    inFlightRef.current = false;
    setModelsLoading(false);
    setAuthBusy(false);
    setSending(false);
    setStatus('');
    setGeminiAuthMode('none');
    setAccessToken('');
    setTokenExpiresAt(0);
    setOauthEmail('');
    setModelsByProvider((prev) => ({ ...prev, gemini: [] }));
    setSelectedModelByProvider((prev) => ({ ...prev, gemini: '' }));
    setAuthError(message);
    if (typeof window !== 'undefined') writeStore(window.sessionStorage, STORE_OAUTH, '');
  }, []);

  const buildAuthHeaders = useCallback(
    (tok?: string, key?: string, proj?: string, mode?: 'oauth' | 'apikey', qMode?: 'user-project' | 'peruserquota') => {
      const m = mode || geminiAuthMode;
      const effectiveQuotaMode = qMode || quotaMode;
      const h: Record<string, string> = {};
      if (m === 'apikey' && (key ?? volatileKeys.gemini).trim()) h['x-goog-api-key'] = (key ?? volatileKeys.gemini).trim();
      if (m === 'oauth' && (tok ?? accessToken).trim()) {
        h.Authorization = `Bearer ${(tok ?? accessToken).trim()}`;
        const p = (proj ?? quotaProject).trim();
        if (p && effectiveQuotaMode === 'user-project') h['x-goog-user-project'] = p;
      }
      return h;
    },
    [geminiAuthMode, volatileKeys.gemini, accessToken, quotaProject, quotaMode],
  );

  const discoverAvailableModels = useCallback(
    async (o?: {
      targetProvider?: ChaosProvider;
      token?: string;
      key?: string;
      project?: string;
      mode?: 'oauth' | 'apikey';
      quotaMode?: 'user-project' | 'peruserquota';
      expectedSeq?: number;
    }) => {
      const targetProv = o?.targetProvider || provider;
      const seq = o?.expectedSeq ?? ++discoverySeqRef.current;
      const isStale = () => discoverySeqRef.current !== seq;

      if (targetProv !== 'gemini') {
        const keyToUse = (o?.key ?? volatileKeys[targetProv]).trim();
        if (!keyToUse) {
          setModelsLoading(false);
          setModelsByProvider((prev) => ({ ...prev, [targetProv]: [] }));
          setSelectedModelByProvider((prev) => ({ ...prev, [targetProv]: '' }));
          return [];
        }
        setModelsLoading(true);
        setAuthError('');
        try {
          const { ok, status, data } = await fetchJsonWithAbortTimeout(effectiveProxyUrl, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${keyToUse}`,
            },
            body: JSON.stringify({ provider: targetProv, action: 'models' }),
          });
          if (isStale()) return [];
          const payload = data as { error?: string; models?: unknown } | null;
          if (!ok) {
            const detail = payload?.error || `HTTP ${status}`;
            throw new Error(detail);
          }
          const ranked = filterAndRankProviderModels(targetProv, payload?.models || payload) as AvailableModel[];
          if (ranked.length === 0) {
            throw new Error(`No chat-capable ${PROVIDER_LABELS[targetProv]} models returned.`);
          }
          const chosen = pickDefaultProviderModel(
            targetProv,
            ranked,
            readStore(getLocalStorage(), modelStorageKey(targetProv)),
          );
          setModelsByProvider((prev) => ({ ...prev, [targetProv]: ranked }));
          setSelectedModelByProvider((prev) => ({ ...prev, [targetProv]: chosen }));
          writeStore(getLocalStorage(), modelStorageKey(targetProv), chosen);
          return ranked;
        } catch (err) {
          if (isStale()) return [];
          setModelsByProvider((prev) => ({ ...prev, [targetProv]: [] }));
          setSelectedModelByProvider((prev) => ({ ...prev, [targetProv]: '' }));
          setAuthError(
            `Could not load your ${PROVIDER_LABELS[targetProv]} models: ${err instanceof Error ? err.message : 'network error'}`,
          );
          return [];
        } finally {
          if (!isStale()) setModelsLoading(false);
        }
      }

      const m = o?.mode || geminiAuthMode;
      const effectiveQuotaMode = o?.quotaMode || quotaMode;
      const proj = (o?.project ?? quotaProject).trim();
      if (m === 'oauth') {
        if (!o?.token && tokenExpiresAt > 0 && Date.now() >= tokenExpiresAt) {
          resetOAuthSession('Google session expired. Sign in again.');
          return [];
        }
        setModelsLoading(false);
        setModelsByProvider((prev) => ({ ...prev, gemini: SHARED_GEMINI_MODELS }));
        setSelectedModelByProvider((prev) => ({ ...prev, gemini: SHARED_GEMINI_MODELS[0].id }));
        return SHARED_GEMINI_MODELS;
      }
      setModelsLoading(true);
      setAuthError('');
      try {
        const headers = buildAuthHeaders(o?.token, o?.key, proj, m === 'none' ? undefined : m, effectiveQuotaMode);
        const { ok, status, data } = await fetchJsonWithAbortTimeout(`${GEMINI_API_BASE}/models?pageSize=100`, {
          method: 'GET',
          headers,
        });
        if (isStale()) return [];
        const payload = data as { error?: { message?: string } } | null;
        if (!ok) {
          const detail = payload?.error?.message || `HTTP ${status}`;
          throw new Error(detail);
        }
        const ranked = filterAndRankAvailableModels(payload) as AvailableModel[];
        if (ranked.length === 0) throw new Error('No generateContent-capable Gemini models returned for this account.');
        const chosen = pickDefaultUserModel(ranked, readStore(getLocalStorage(), STORE_MODEL));
        setModelsByProvider((prev) => ({ ...prev, gemini: ranked }));
        setSelectedModelByProvider((prev) => ({ ...prev, gemini: chosen }));
        writeStore(getLocalStorage(), STORE_MODEL, chosen);
        return ranked;
      } catch (err) {
        if (isStale()) return [];
        setModelsByProvider((prev) => ({ ...prev, gemini: [] }));
        setSelectedModelByProvider((prev) => ({ ...prev, gemini: '' }));
        setAuthError(`Could not load your Gemini models: ${err instanceof Error ? err.message : 'network error'}`);
        return [];
      } finally {
        if (!isStale()) setModelsLoading(false);
      }
    },
    [
      provider,
      volatileKeys,
      effectiveProxyUrl,
      geminiAuthMode,
      quotaMode,
      quotaProject,
      tokenExpiresAt,
      buildAuthHeaders,
      resetOAuthSession,
    ],
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    // Proactively purge any legacy persisted raw API key from sessionStorage.
    writeStore(window.sessionStorage, STORE_APIKEY, '');

    const savedClient = readStore(window.localStorage, STORE_CLIENT_ID);
    const savedProj = readStore(window.localStorage, STORE_PROJECT);
    const savedQuotaMode = readStore(window.localStorage, STORE_QUOTA_MODE);
    const defaultQuotaMode: 'user-project' | 'peruserquota' =
      savedQuotaMode === 'peruserquota' || savedQuotaMode === 'user-project'
        ? savedQuotaMode
        : configuredQuotaMode === 'peruserquota'
          ? 'peruserquota'
          : 'user-project';
    if (savedClient) setCustomClientId(savedClient);
    if (savedProj) setQuotaProject(savedProj);
    setQuotaMode(defaultQuotaMode);

    const rawOAuth = readStore(window.sessionStorage, STORE_OAUTH);
    if (rawOAuth) {
      try {
        const p = JSON.parse(rawOAuth);
        if (p.accessToken && p.expiresAt > Date.now() + 15_000) {
          const proj = savedProj || p.project || '';
          const qMode: 'user-project' | 'peruserquota' =
            p.quotaMode === 'peruserquota' ? 'peruserquota' : p.quotaMode === 'user-project' ? 'user-project' : defaultQuotaMode;
          setGeminiAuthMode('oauth');
          setAccessToken(p.accessToken);
          setTokenExpiresAt(p.expiresAt);
          setOauthEmail(p.email || 'Google Account');
          if (proj) setQuotaProject(proj);
          setQuotaMode(qMode);
          setModelsByProvider((prev) => ({ ...prev, gemini: SHARED_GEMINI_MODELS }));
          setSelectedModelByProvider((prev) => ({ ...prev, gemini: SHARED_GEMINI_MODELS[0].id }));
          return;
        }
      } catch {
        /* reset */
      }
      writeStore(window.sessionStorage, STORE_OAUTH, '');
    }
  }, [configuredQuotaMode]);

  const handleGoogleSignIn = useCallback(async () => {
    setAuthError('');
    if (!effectiveClientId || /\s/.test(effectiveClientId)) {
      setShowAdvancedAuth(true);
      setAuthError('Configure a valid Google OAuth Web Client ID below (or connect with your Google AI Studio key).');
      return;
    }
    setAuthBusy(true);
    const seq = ++discoverySeqRef.current;
    try {
      await ensureGisScript();
      if (discoverySeqRef.current !== seq) return;
      const oauth2 = window.google?.accounts?.oauth2;
      if (!oauth2?.initTokenClient) throw new Error('Google Identity Services OAuth client is unavailable.');
      oauth2
        .initTokenClient({
          client_id: effectiveClientId,
          scope: IDENTITY_ONLY_SCOPES,
          error_callback: (err) => {
            if (discoverySeqRef.current !== seq) return;
            setAuthBusy(false);
            setAuthError(`Google Sign-In cancelled or blocked (${err?.type || err?.message || 'popup_closed'}).`);
          },
          callback: async (resp: GoogleTokenResponse) => {
            if (discoverySeqRef.current !== seq) return;
            if (resp.error || !resp.access_token) {
              setAuthBusy(false);
              setAuthError(resp.error_description || resp.error || 'Google authentication failed.');
              return;
            }
            const token = resp.access_token;
            const expiresAt = Date.now() + Math.max(60, Number(resp.expires_in) || 3600) * 1000;
            let email = 'Google Account';
            try {
              const uRes = await fetchJsonWithAbortTimeout(GOOGLE_USERINFO_URL, {
                headers: { Authorization: `Bearer ${token}` },
              });
              const uData = uRes.data as { email?: string } | null;
              if (uRes.ok && uData?.email) email = uData.email;
            } catch {
              /* optional */
            }
            if (discoverySeqRef.current !== seq) return;
            abortRef.current?.abort();
            abortRef.current = null;
            inFlightRef.current = false;
            setSending(false);
            setStatus('');
            setModelsLoading(false);
            setGeminiAuthMode('oauth');
            setAccessToken(token);
            setTokenExpiresAt(expiresAt);
            setVolatileKeys((prev) => ({ ...prev, gemini: '' }));
            setOauthEmail(email);
            setModelsByProvider((prev) => ({ ...prev, gemini: SHARED_GEMINI_MODELS }));
            setSelectedModelByProvider((prev) => ({ ...prev, gemini: SHARED_GEMINI_MODELS[0].id }));
            writeStore(window.sessionStorage, STORE_OAUTH, JSON.stringify({ accessToken: token, expiresAt, email, quotaMode }));
            setAuthBusy(false);
          },
        })
        .requestAccessToken({ prompt: 'select_account' });
    } catch (err) {
      if (discoverySeqRef.current !== seq) return;
      setAuthBusy(false);
      setAuthError(err instanceof Error ? err.message : 'Google Sign-In failed.');
    }
  }, [effectiveClientId, quotaMode]);

  const handleApiKeyConnect = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      const trimmed = apiKeyDraft.trim();
      if (!trimmed) return;
      const targetProv = provider;
      const seq = ++discoverySeqRef.current;
      setAuthBusy(true);
      const models = await discoverAvailableModels({
        targetProvider: targetProv,
        key: trimmed,
        mode: 'apikey',
        expectedSeq: seq,
      });
      if (discoverySeqRef.current !== seq) return;
      setAuthBusy(false);
      if (models.length > 0) {
        abortRef.current?.abort();
        abortRef.current = null;
        inFlightRef.current = false;
        setSending(false);
        setStatus('');
        setVolatileKeys((prev) => ({ ...prev, [targetProv]: trimmed }));
        setApiKeyDraft('');
        if (targetProv === 'gemini') {
          setGeminiAuthMode('apikey');
          setAccessToken('');
          setTokenExpiresAt(0);
          setOauthEmail('');
          if (typeof window !== 'undefined') writeStore(window.sessionStorage, STORE_OAUTH, '');
        }
      }
    },
    [apiKeyDraft, provider, discoverAvailableModels],
  );

  const updateCustomClientId = useCallback((value: string) => {
    setCustomClientId(value);
    if (typeof window !== 'undefined') writeStore(window.localStorage, STORE_CLIENT_ID, value.trim());
  }, []);

  const updateQuotaProject = useCallback(
    (value: string) => {
      setQuotaProject(value);
      if (typeof window === 'undefined') return;
      const trimmed = value.trim();
      writeStore(window.localStorage, STORE_PROJECT, trimmed);
      if (geminiAuthMode === 'oauth') {
        const raw = readStore(window.sessionStorage, STORE_OAUTH);
        if (raw) {
          try {
            const parsed = JSON.parse(raw);
            writeStore(window.sessionStorage, STORE_OAUTH, JSON.stringify({ ...parsed, project: trimmed }));
          } catch {
            /* ignore */
          }
        }
      }
    },
    [geminiAuthMode],
  );

  const updateQuotaMode = useCallback(
    (mode: 'user-project' | 'peruserquota') => {
      setQuotaMode(mode);
      if (typeof window === 'undefined') return;
      writeStore(window.localStorage, STORE_QUOTA_MODE, mode);
      if (geminiAuthMode === 'oauth') {
        const raw = readStore(window.sessionStorage, STORE_OAUTH);
        if (raw) {
          try {
            const parsed = JSON.parse(raw);
            writeStore(window.sessionStorage, STORE_OAUTH, JSON.stringify({ ...parsed, quotaMode: mode }));
          } catch {
            /* ignore */
          }
        }
      }
    },
    [geminiAuthMode],
  );

  const updateSelectedModel = useCallback(
    (model: string) => {
      setSelectedModelByProvider((prev) => ({ ...prev, [provider]: model }));
      if (typeof window !== 'undefined') writeStore(window.localStorage, modelStorageKey(provider), model);
    },
    [provider],
  );

  const cancelRequest = useCallback(() => {
    if (!inFlightRef.current && !abortRef.current) return;
    abortRef.current?.abort();
    abortRef.current = null;
    inFlightRef.current = false;
    setSending(false);
    setStatus('Stopped.');
    setTurns((prev) => {
      const last = prev[prev.length - 1];
      if (last && last.role === 'model' && !last.text.trim() && !last.isError) {
        return prev.slice(0, -1);
      }
      return prev;
    });
  }, []);

  const clearConversation = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    inFlightRef.current = false;
    setSending(false);
    setStatus('');
    setTurns([]);
  }, []);

  const handleSignOut = useCallback(() => {
    discoverySeqRef.current += 1;
    abortRef.current?.abort();
    abortRef.current = null;
    inFlightRef.current = false;
    setModelsLoading(false);
    setAuthBusy(false);
    setSending(false);
    setStatus('');
    setAuthError('');
    setApiKeyDraft('');
    if (provider !== 'gemini') {
      setVolatileKeys((prev) => ({ ...prev, [provider]: '' }));
      setModelsByProvider((prev) => ({ ...prev, [provider]: [] }));
      setSelectedModelByProvider((prev) => ({ ...prev, [provider]: '' }));
      return;
    }
    if (geminiAuthMode === 'oauth' && accessToken) window.google?.accounts?.oauth2?.revoke?.(accessToken);
    setGeminiAuthMode('none');
    setAccessToken('');
    setTokenExpiresAt(0);
    setVolatileKeys((prev) => ({ ...prev, gemini: '' }));
    setOauthEmail('');
    setQuotaProject('');
    setModelsByProvider((prev) => ({ ...prev, gemini: [] }));
    setSelectedModelByProvider((prev) => ({ ...prev, gemini: '' }));
    writeStore(window.localStorage, STORE_PROJECT, '');
    writeStore(window.sessionStorage, STORE_OAUTH, '');
    writeStore(window.sessionStorage, STORE_APIKEY, '');
  }, [provider, geminiAuthMode, accessToken]);

  const sendPrompt = useCallback(
    async (rawPrompt: string, opts?: { onAccepted?: () => void }) => {
      const trimmed = rawPrompt.trim();
      if (!trimmed || !canChat || !selectedModel || inFlightRef.current) return false;
      if (provider === 'gemini' && authMode === 'oauth' && tokenExpiresAt > 0 && Date.now() >= tokenExpiresAt) {
        resetOAuthSession('Google session expired. Sign in again.');
        return false;
      }
      if (trimmed.length > 2000) {
        setStatus('Message is too long (maximum 2,000 characters).');
        return false;
      }
      opts?.onAccepted?.();

      const controller = new AbortController();
      abortRef.current = controller;
      const isCurrent = () => abortRef.current === controller;
      inFlightRef.current = true;
      let watchdogTimer: ReturnType<typeof setTimeout> | null = null;
      let timedOut = false;
      const clearWatchdog = () => {
        if (watchdogTimer !== null) {
          clearTimeout(watchdogTimer);
          watchdogTimer = null;
        }
      };
      const resetWatchdog = (timeoutMs = STREAM_INACTIVITY_TIMEOUT_MS) => {
        clearWatchdog();
        watchdogTimer = setTimeout(() => {
          timedOut = true;
          controller.abort(new Error('Request timed out waiting for model stream. Please retry.'));
        }, timeoutMs);
      };

      const priorHistory = buildChaosHistory(turns, 8);
      const activeMeta = availableModels.find((m) => m.id === selectedModel) || null;
      const activeProvider = provider;
      const useProxy = activeProvider !== 'gemini' || authMode === 'oauth';
      const useSharedGemini = activeProvider === 'gemini' && authMode === 'oauth';
      const preTokenDeadline = Date.now() + FIRST_TOKEN_TIMEOUT_MS;
      const extendPreTokenWatchdog = () => {
        const remainingMs = preTokenDeadline - Date.now();
        if (remainingMs <= 0) {
          timedOut = true;
          controller.abort(new Error('Request timed out waiting for model stream. Please retry.'));
          return false;
        }
        resetWatchdog(Math.min(FIRST_TOKEN_TIMEOUT_MS, remainingMs));
        return true;
      };

      try {
        setTurns((prev) => [
          ...prev,
          { role: 'user', text: trimmed },
          { role: 'model', text: '', sources: [], model: selectedModel, provider: activeProvider },
        ]);
        setSending(true);
        resetWatchdog(FIRST_TOKEN_TIMEOUT_MS);

        let sources: Array<SourceItem & { text: string }> = [];
        let activeSources: SourceItem[] = [];
        if (!useProxy) {
          setStatus('Retrieving verified docs...');
          if (!cachedChunks) {
            const idxRes = await fetch(chaosIndexUrl, { signal: controller.signal });
            if (!isCurrent()) return false;
            if (!idxRes.ok) throw new Error(`Unable to load docs index (HTTP ${idxRes.status}).`);
            const parsed = await idxRes.json();
            if (!isCurrent()) return false;
            const chunks = Array.isArray(parsed)
              ? parsed
              : Array.isArray(parsed?.chunks)
                ? parsed.chunks
                : null;
            if (!chunks) throw new Error('Invalid docs index payload.');
            cachedChunks = chunks;
          }
          sources = retrieveChaosEvidence(cachedChunks, {
            message: trimmed,
            currentRoute: pathname,
            productScope: scope,
          }) as Array<SourceItem & { text: string }>;
          activeSources = sources.map(({ text, ...meta }) => ({
            ...meta,
            excerpt: String(text || '').slice(0, 220),
          }));
        }

        const modelLabel = activeMeta?.displayName || selectedModel;
        setStatus(`Synthesizing with ${modelLabel}...`);

        if (useProxy) {
          extendPreTokenWatchdog();
          const proxyRes = await fetch(useSharedGemini ? effectiveGeminiProxyUrl : effectiveProxyUrl, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${useSharedGemini ? accessToken.trim() : activeVolatileKey.trim()}`,
            },
            body: JSON.stringify(
              useSharedGemini
                ? {
                    message: trimmed,
                    history: priorHistory,
                    currentRoute: pathname,
                    productScope: scope,
                    mode: 'fast',
                  }
                : {
                    provider: activeProvider,
                    action: 'chat',
                    modelId: selectedModel,
                    message: trimmed,
                    history: priorHistory,
                    currentRoute: pathname,
                    productScope: scope,
                  },
            ),
            signal: controller.signal,
          });
          if (!isCurrent()) return false;

          if (!proxyRes.ok || !proxyRes.body) {
            clearWatchdog();
            const errJson = await proxyRes.json().catch(() => null);
            if (!isCurrent()) return false;
            const detail = errJson?.error || `HTTP ${proxyRes.status}`;
            if (proxyRes.status === 401 && activeProvider === 'gemini' && authMode === 'oauth') {
              const msg = `Google session expired (${detail}). Sign in again.`;
              setTurns((prev) =>
                prev.map((turn, idx) =>
                  idx === prev.length - 1 ? { ...turn, isError: true, sources: [], text: msg } : turn,
                ),
              );
              setStatus('');
              resetOAuthSession(msg);
              return false;
            }
            if (proxyRes.status === 429) {
              throw new Error(
                activeProvider === 'gemini' && authMode === 'oauth'
                  ? detail
                  : `Quota limit reached on ${modelLabel} (${detail}). Open Chaos settings (gear icon) to switch models or update your API key.`,
              );
            }
            throw new Error(detail);
          }

          const reader = proxyRes.body.getReader();
          const decoder = new TextDecoder();
          let buffer = '';
          let currentEvent = '';
          let emittedText = false;
          let streamErr = '';
          let streamDone = false;

          const processProxyLine = (rawLine: string) => {
            if (!isCurrent()) return;
            const line = rawLine.trim();
            if (!line) {
              currentEvent = '';
              return;
            }
            if (line.startsWith('event:')) {
              currentEvent = line.slice(6).trim();
              return;
            }
            if (!line.startsWith('data:')) return;
            const jsonStr = line.slice(5).trim();
            if (!jsonStr || jsonStr === '[DONE]') return;
            try {
              const parsed = JSON.parse(jsonStr);
              if (currentEvent === 'sources' && Array.isArray(parsed?.sources) && parsed.sources.length > 0) {
                activeSources = parsed.sources;
                if (!emittedText && !streamDone) extendPreTokenWatchdog();
              } else if (currentEvent === 'status' && parsed?.phase === 'reasoning') {
                setStatus(`Reasoning (${modelLabel})...`);
                if (!emittedText && !streamDone) extendPreTokenWatchdog();
              } else if (currentEvent === 'error' && parsed?.error) {
                streamErr = String(parsed.error);
              } else if ((currentEvent === 'delta' || !currentEvent) && typeof parsed?.text === 'string' && parsed.text) {
                if (emittedText || parsed.text.trim().length > 0) {
                  emittedText = true;
                  if (!streamDone) resetWatchdog(STREAM_INACTIVITY_TIMEOUT_MS);
                  setStatus(`Streaming (${modelLabel})...`);
                  setTurns((prev) =>
                    prev.map((turn, idx) => (idx === prev.length - 1 ? { ...turn, text: turn.text + parsed.text } : turn)),
                  );
                }
              }
            } catch {
              /* ignore keepalive */
            }
          };

          try {
            while (true) {
              const { value, done } = await reader.read();
              if (!isCurrent()) return false;
              if (done) {
                streamDone = true;
                break;
              }
              buffer += decoder.decode(value, { stream: true });
              const lines = buffer.split('\n');
              buffer = lines.pop() || '';
              for (const line of lines) {
                processProxyLine(line);
                if (streamErr) break;
              }
              if (streamErr) break;
            }
          } finally {
            if (streamDone) reader.releaseLock();
            else {
              void reader
                .cancel()
                .catch(() => {})
                .finally(() => {
                  try {
                    reader.releaseLock();
                  } catch {
                    /* already released */
                  }
                });
            }
          }
          clearWatchdog();
          buffer += decoder.decode();
          if (!streamErr && buffer.trim()) {
            for (const line of buffer.split('\n')) {
              processProxyLine(line);
              if (streamErr) break;
            }
          }
          if (!isCurrent()) return false;

          if (streamErr) {
            throw new Error(streamErr);
          }
          if (!emittedText) {
            setTurns((prev) =>
              prev.map((turn, idx) =>
                idx === prev.length - 1 && !turn.text
                  ? {
                      ...turn,
                      isError: true,
                      sources: [],
                      text: 'No answer text returned (empty response). Try rephrasing or selecting another model.',
                    }
                  : turn,
              ),
            );
          } else {
            setTurns((prev) =>
              prev.map((turn, idx) => (idx === prev.length - 1 ? { ...turn, sources: activeSources } : turn)),
            );
          }
          setStatus('');
          return true;
        }

        const requestSpec = { message: trimmed, history: priorHistory, currentRoute: pathname, productScope: scope };
        const headers = { 'Content-Type': 'application/json', ...buildAuthHeaders() };
        const streamUrl = `${GEMINI_API_BASE}/models/${encodeURIComponent(selectedModel)}:streamGenerateContent?alt=sse`;

        let payload = buildUserGeminiPayload({ request: requestSpec, sources, modelId: selectedModel, modelMeta: activeMeta });
        if (!extendPreTokenWatchdog()) throw new Error('Request timed out waiting for model stream. Please retry.');
        let res = await fetch(streamUrl, { method: 'POST', headers, body: JSON.stringify(payload.body), signal: controller.signal });
        if (!isCurrent()) return false;

        if (res.status === 400) {
          const errText = await res.clone().text().catch(() => '');
          if (!isCurrent()) return false;
          if (/thinking|systemInstruction|Developer instruction/i.test(errText)) {
            await res.body?.cancel().catch(() => {});
            if (!isCurrent()) return false;
            payload = buildUserGeminiPayload({
              request: requestSpec,
              sources,
              modelId: selectedModel,
              modelMeta: activeMeta,
              stripThinking: true,
              inlineSystemPrompt: /systemInstruction|Developer instruction/i.test(errText),
            });
            if (!extendPreTokenWatchdog()) throw new Error('Request timed out waiting for model stream. Please retry.');
            res = await fetch(streamUrl, { method: 'POST', headers, body: JSON.stringify(payload.body), signal: controller.signal });
            if (!isCurrent()) return false;
          }
        }

        if (!res.ok || !res.body) {
          clearWatchdog();
          const errJson = await res.json().catch(() => null);
          if (!isCurrent()) return false;
          const detail = errJson?.error?.message || `HTTP ${res.status}`;
          if (res.status === 401) {
            throw new Error(`API key rejected (${detail}). Check your Google AI Studio key and reconnect.`);
          }
          if (res.status === 429) {
            throw new Error(
              `Quota limit reached on ${modelLabel} (${detail}). Open Chaos settings (gear icon) to switch models or connect your own key.`,
            );
          }
          throw new Error(detail);
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let emittedText = false;
        let finishReason = '';
        let directStreamErr = '';
        let streamDone = false;

        const processSseLine = (line: string) => {
          if (!isCurrent()) return;
          if (!line.startsWith('data:')) return;
          const jsonStr = line.slice(5).trim();
          if (!jsonStr || jsonStr === '[DONE]') return;
          try {
            const parsed = JSON.parse(jsonStr);
            const errMsg = extractGeminiSseError(parsed);
            if (errMsg) {
              directStreamErr = errMsg;
              return;
            }
            const candidate = parsed?.candidates?.[0];
            if (typeof candidate?.finishReason === 'string' && candidate.finishReason) finishReason = candidate.finishReason;
            else if (typeof parsed?.promptFeedback?.blockReason === 'string' && parsed.promptFeedback.blockReason) {
              finishReason = parsed.promptFeedback.blockReason;
            }
            const { visibleText, sawThought } = extractNonThoughtTextFromCandidate(candidate);
            if (sawThought && !visibleText) {
              setStatus(`Reasoning (${modelLabel})...`);
              if (!emittedText && !streamDone) extendPreTokenWatchdog();
            }
            if (visibleText && (emittedText || visibleText.trim().length > 0)) {
              emittedText = true;
              if (!streamDone) resetWatchdog(STREAM_INACTIVITY_TIMEOUT_MS);
              setStatus(`Streaming (${modelLabel})...`);
              setTurns((prev) =>
                prev.map((turn, idx) => (idx === prev.length - 1 ? { ...turn, text: turn.text + visibleText } : turn)),
              );
            }
          } catch {
            /* ignore keepalive */
          }
        };

        try {
          while (true) {
            const { value, done } = await reader.read();
            if (!isCurrent()) return false;
            if (done) {
              streamDone = true;
              break;
            }
            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split('\n');
            buffer = lines.pop() || '';
            for (const line of lines) {
              processSseLine(line);
              if (directStreamErr) break;
            }
            if (directStreamErr) break;
          }
        } finally {
          if (streamDone) reader.releaseLock();
          else {
            void reader
              .cancel()
              .catch(() => {})
              .finally(() => {
                try {
                  reader.releaseLock();
                } catch {
                  /* already released */
                }
              });
          }
        }
        clearWatchdog();
        buffer += decoder.decode();
        if (!directStreamErr && buffer.trim()) {
          for (const line of buffer.split('\n')) {
            processSseLine(line.trim());
            if (directStreamErr) break;
          }
        }
        if (!isCurrent()) return false;

        if (directStreamErr) {
          throw new Error(directStreamErr);
        }

        if (!emittedText) {
          setTurns((prev) =>
            prev.map((turn, idx) =>
              idx === prev.length - 1 && !turn.text
                ? {
                    ...turn,
                    isError: true,
                    sources: [],
                    text: `No answer text returned (${finishReason || 'empty response'}). Try rephrasing or selecting another model.`,
                  }
                : turn,
            ),
          );
        } else {
          setTurns((prev) =>
            prev.map((turn, idx) => (idx === prev.length - 1 ? { ...turn, sources: activeSources } : turn)),
          );
        }
        setStatus('');
        return true;
      } catch (err) {
        clearWatchdog();
        if (!isCurrent()) return false;
        if (!timedOut && (controller.signal.aborted || (err instanceof DOMException && err.name === 'AbortError'))) {
          return false;
        }
        setStatus('');
        const label = PROVIDER_LABELS[activeProvider];
        const errMsg = timedOut
          ? 'Request timed out waiting for model stream. Please retry.'
          : err instanceof Error
            ? err.message
            : 'network error';
        setTurns((prev) =>
          prev.map((turn, idx) =>
            idx === prev.length - 1
              ? { ...turn, isError: true, sources: [], text: `${label} request failed: ${errMsg}` }
              : turn,
          ),
        );
        return true;
      } finally {
        clearWatchdog();
        if (abortRef.current === controller) {
          abortRef.current = null;
          inFlightRef.current = false;
          setSending(false);
        }
      }
    },
    [
      provider,
      authMode,
      tokenExpiresAt,
      canChat,
      selectedModel,
      turns,
      availableModels,
      chaosIndexUrl,
      effectiveProxyUrl,
      effectiveGeminiProxyUrl,
      accessToken,
      activeVolatileKey,
      pathname,
      scope,
      buildAuthHeaders,
      resetOAuthSession,
    ],
  );

  return {
    provider,
    setProvider,
    authMode,
    apiKeyDraft,
    setApiKeyDraft,
    userEmail,
    customClientId,
    setCustomClientId: updateCustomClientId,
    effectiveClientId,
    quotaProject,
    setQuotaProject: updateQuotaProject,
    quotaMode,
    setQuotaMode: updateQuotaMode,
    availableModels,
    selectedModel,
    setSelectedModel: updateSelectedModel,
    authBusy,
    modelsLoading,
    sending,
    authError,
    showAdvancedAuth,
    setShowAdvancedAuth,
    status,
    turns,
    setTurns,
    cancelRequest,
    clearConversation,
    isAuthenticated,
    canChat,
    discoverAvailableModels,
    handleGoogleSignIn,
    handleApiKeyConnect,
    handleSignOut,
    sendPrompt,
  };
}
