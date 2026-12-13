// ============================================================
// VINT'ART — Client Supabase "fantôme" (fallback sans crash)
// Utilisé lorsque NEXT_PUBLIC_SUPABASE_URL / ANON_KEY ne sont
// pas encore renseignées. Les lectures renvoient des tableaux
// vides, les écritures sont des no-op sans erreur : l'application
// fonctionne immédiatement en état initial propre.
// ============================================================

type FallbackError = { message: string }

const NOT_CONFIGURED: FallbackError = {
  message:
    'Supabase non configuré — renseignez NEXT_PUBLIC_SUPABASE_URL et NEXT_PUBLIC_SUPABASE_ANON_KEY dans .env.local.',
}

function makeResult<T>(data: T, error: FallbackError | null = null) {
  return { data, error }
}

/**
 * Query builder chaînable et "awaitable" qui mime l'API PostgREST
 * utilisée dans le projet (.select().eq().order().single(), insert/update/delete...).
 */
function chainable(
  terminal: () => { data: unknown; error: FallbackError | null } = () => makeResult([])
): any {
  const q: any = {
    then: (resolve: (value: any) => any) => Promise.resolve(terminal()).then(resolve),
  }

  const passthrough = [
    'select',
    'eq',
    'neq',
    'gt',
    'gte',
    'lt',
    'lte',
    'like',
    'ilike',
    'in',
    'is',
    'order',
    'limit',
    'range',
    'match',
    'filter',
    'or',
    'not',
    'contains',
    'containedBy',
    'overlaps',
    'textSearch',
    'set',
  ]

  for (const method of passthrough) {
    q[method] = () => q
  }

  // .single() / .maybeSingle() doivent renvoyer un résultat "non trouvé".
  q.single = () => chainable(() => makeResult(null, NOT_CONFIGURED))
  q.maybeSingle = () => chainable(() => makeResult(null, NOT_CONFIGURED))

  // Écritures : no-op sans erreur (aucune donnée à persister sans backend).
  q.insert = () => chainable(() => makeResult([], null))
  q.upsert = () => chainable(() => makeResult([], null))
  q.update = () => chainable(() => makeResult([], null))
  q.delete = () => chainable(() => makeResult([], null))

  return q
}

/** Retourne un objet qui imite le client Supabase (auth, from, storage, realtime). */
export function createFallbackClient(): any {
  const storage = {
    from: () => ({
      upload: async () => ({ data: null, error: NOT_CONFIGURED }),
      getPublicUrl: () => ({ publicUrl: '' }),
    }),
  }

  const auth = {
    getUser: async () => ({ data: { user: null }, error: null }),
    getSession: async () => ({ data: { session: null }, error: null }),
    signInWithPassword: async () => ({ data: null, error: NOT_CONFIGURED }),
    signOut: async () => ({ error: null }),
  }

  const channelStub: any = {
    on: () => channelStub,
    subscribe: () => channelStub,
  }

  return {
    from: () => chainable(),
    storage,
    auth,
    channel: () => channelStub,
    removeChannel: () => {},
  }
}
