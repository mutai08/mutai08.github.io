// Quick check that the deployment is configured (shows which settings are present, never their values).
export function GET() {
  const has = k => Boolean(process.env[k]);
  return Response.json({
    ok: has('WHATSAPP_TOKEN') && has('WHATSAPP_PHONE_NUMBER_ID') && has('WHATSAPP_VERIFY_TOKEN') && has('WHATSAPP_APP_SECRET'),
    whatsapp: has('WHATSAPP_TOKEN') && has('WHATSAPP_PHONE_NUMBER_ID'),
    verifyToken: has('WHATSAPP_VERIFY_TOKEN'),
    appSecret: has('WHATSAPP_APP_SECRET'),
    redis: has('KV_REST_API_URL') || has('UPSTASH_REDIS_REST_URL'),
    ai: has('ANTHROPIC_API_KEY'),
    email: has('RESEND_API_KEY'),
  });
}
