// Internet connectivity detection

export async function checkInternetConnectivity(): Promise<boolean> {
  try {
    // Try to fetch a small resource with cache-busting
    const response = await fetch('https://www.google.com/favicon.ico?t=' + Date.now(), {
      method: 'HEAD',
      mode: 'no-cors',
      cache: 'no-cache',
    });
    return true;
  } catch (error) {
    // If fetch fails, try a simpler check
    return navigator.onLine;
  }
}

export function isOnline(): boolean {
  return navigator.onLine;
}

