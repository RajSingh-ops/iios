const BASE_URL = '';

export async function apiFetch(endpoint, options = {}) {
    if (!options.headers) options.headers = {};

    if (options.body && !(options.body instanceof FormData) && typeof options.body === 'object') {
        options.body = JSON.stringify(options.body);
        if (!options.headers['Content-Type']) {
            options.headers['Content-Type'] = 'application/json';
        }
    }

    const response = await fetch(`${BASE_URL}${endpoint}`, {
        credentials: 'include',
        ...options
    });
    
    if (!response.ok) {
        let errMsg = 'API Error';
        const errText = await response.text();
        if (errText) {
            try {
                const errData = JSON.parse(errText);
                errMsg = errData.message || errText;
            } catch {
                errMsg = errText;
            }
        }
        throw new Error(errMsg);
    }
    
    return response;
}
