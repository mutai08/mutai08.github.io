// Conversation state store. Uses Upstash Redis over REST when configured
// (Vercel Marketplace → Upstash adds KV_REST_API_URL / KV_REST_API_TOKEN),
// otherwise an in-memory map — fine for local tests, NOT for production
// (serverless instances don't share memory).

export const createMemoryStore = () => {
  const data = new Map();
  const live = k => {
    const v = data.get(k);
    if (!v) {
      return undefined;
    }
    if (v.exp && v.exp < Date.now()) {
      data.delete(k);
      return undefined;
    }
    return v.val;
  };
  return {
    async get(key) {
      return live(key);
    },
    async set(key, val, ttlSec) {
      data.set(key, { val, exp: ttlSec ? Date.now() + ttlSec * 1000 : 0 });
    },
    async del(key) {
      data.delete(key);
    },
    // Set only if absent; returns true when this call set it
    async claim(key, ttlSec) {
      if (live(key) !== undefined) {
        return false;
      }
      data.set(key, { val: 1, exp: Date.now() + ttlSec * 1000 });
      return true;
    },
    async push(key, val, max = 500) {
      const arr = live(key) || [];
      arr.push(val);
      data.set(key, { val: arr.slice(-max), exp: 0 });
    },
  };
};

export const createRedisStore = ({ url, token, fetchImpl = fetch }) => {
  const cmd = async (...args) => {
    const res = await fetchImpl(url, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(args),
    });
    if (!res.ok) {
      throw new Error(`Redis ${args[0]} failed ${res.status}`);
    }
    return (await res.json()).result;
  };
  return {
    async get(key) {
      const raw = await cmd('GET', key);
      return raw == null ? undefined : JSON.parse(raw);
    },
    async set(key, val, ttlSec) {
      const args = ['SET', key, JSON.stringify(val)];
      if (ttlSec) {
        args.push('EX', String(ttlSec));
      }
      await cmd(...args);
    },
    async del(key) {
      await cmd('DEL', key);
    },
    async claim(key, ttlSec) {
      return (await cmd('SET', key, '1', 'NX', 'EX', String(ttlSec))) === 'OK';
    },
    async push(key, val, max = 500) {
      await cmd('RPUSH', key, JSON.stringify(val));
      await cmd('LTRIM', key, String(-max), '-1');
    },
  };
};

export const storeFromEnv = env => {
  const url = env.KV_REST_API_URL || env.UPSTASH_REDIS_REST_URL;
  const token = env.KV_REST_API_TOKEN || env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? createRedisStore({ url, token }) : createMemoryStore();
};
