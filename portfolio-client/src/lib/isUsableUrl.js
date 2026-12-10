export const isUsableUrl = (url) => typeof url === 'string' && /^(https?:|mailto:|\/)/.test(url)
