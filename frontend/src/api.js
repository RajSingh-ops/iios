const BASE_URL = '';

export async function apiFetch(endpoint, options = {}) {
    if (!options.headers) options.headers = {};
    
    const stored = localStorage.getItem('stockUser');
    if (stored) {
        const user = JSON.parse(stored);
        options.headers['X-User-Id'] = user.id;
    }

    if (options.body && !(options.body instanceof FormData) && typeof options.body === 'object') {
        options.body = JSON.stringify(options.body);
        if (!options.headers['Content-Type']) {
            options.headers['Content-Type'] = 'application/json';
        }
    }

    const response = await fetch(`${BASE_URL}${endpoint}`, options);
    
    if (!response.ok) {
        let errMsg = 'API Error';
        try {
            const errData = await response.json();
            errMsg = errData.message || errMsg;
        } catch {
            const errText = await response.text();
            errMsg = errText || errMsg;
        }
        throw new Error(errMsg);
    }
    
    return response;
}
