export const API_BASE_URL = 'http://localhost:5000/api/normalize';

export const parseInput = async (schema, fds) => {
    const response = await fetch(`${API_BASE_URL}/parse`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ schema, fds })
    });
    
    if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || 'Failed to parse input');
    }
    return response.json();
};

export const findCandidateKeys = async (schema, fds) => {
    const response = await fetch(`${API_BASE_URL}/keys`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ schema, fds })
    });
    
    if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || 'Failed to find candidate keys');
    }
    return response.json();
};

export const normalizeSchema = async (schema, fds) => {
    const response = await fetch(`${API_BASE_URL}/full`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ schema, fds })
    });
    
    if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || 'Failed to normalize schema');
    }
    return response.json();
};
