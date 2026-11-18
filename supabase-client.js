(() => {
    const config = window.SUPABASE_CONFIG || {};
    const ready = Boolean(window.supabase?.createClient && config.url && config.anonKey
        && !config.url.includes("YOUR_PROJECT_ID") && !config.anonKey.includes("YOUR_SUPABASE"));
    window.db = {
        ready,
        client: ready ? window.supabase.createClient(config.url, config.anonKey) : null,
        message: "Configure a URL e a chave pública em supabase-config.js para conectar o site.",
    };
})();
