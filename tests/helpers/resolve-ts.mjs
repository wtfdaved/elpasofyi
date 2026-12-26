// Lets `node --test` load the app's own modules, which import each other
// without the .ts extension (Next adds it at build time).
export async function resolve(specifier, context, next) {
  try {
    return await next(specifier, context);
  } catch (err) {
    if (err?.code === 'ERR_MODULE_NOT_FOUND' && (specifier.startsWith('.') || specifier.startsWith('/')) && !/\.[cm]?[jt]sx?$/.test(specifier)) {
      for (const ext of ['.ts', '/index.ts']) {
        try {
          return await next(specifier + ext, context);
        } catch {}
      }
    }
    throw err;
  }
}
