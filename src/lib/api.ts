const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

async function fetcher(url: string, options: RequestInit = {}) {
  console.log("FETCHER DEBUG TEST - This should always show!");
  console.log('🔍 Fetcher called with:', {
    url: `${API_BASE_URL}${url}`,
    method: options.method || 'GET',
    body: options.body
  });

  const response = await fetch(`${API_BASE_URL}${url}`, {
    credentials: 'include',
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  console.log('📡 Response received:', {
    status: response.status,
    statusText: response.statusText,
    url: response.url
  });

  if (!response.ok) {
    class FetchError extends Error {
      info: any;
      status: number;
      constructor(message: string) {
        super(message);
        this.info = null;
        this.status = 0;
      }
    }
    const error = new FetchError('An error occurred while fetching the data.');
    try {
      error.info = await response.json();
    } catch (e) {
      error.info = await response.text();
    }
    error.status = response.status;
    console.error('❌ Fetch error:', error);
    throw error;
  }

  // Handle responses with no content (like 204 No Content)
  if (response.status === 204 || response.headers.get('content-length') === '0') {
    return null;
  }

  // Only try to parse JSON if there's content
  const contentType = response.headers.get('content-type');
  if (contentType && contentType.includes('application/json')) {
    const responseData = await response.json();
    console.log('📦 Response data:', responseData);
    return responseData;
  }

  const responseText = await response.text();
  console.log('📦 Response text:', responseText);
  return responseText;
}

export default fetcher;