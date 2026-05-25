class ApiService {
    constructor(baseURL = '/api') {
        this.baseURL = baseURL;
    }

    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        const config = {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        };

        try {
            const response = await fetch(url, config);
            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.message || '请求失败');
            }
            
            return data;
        } catch (error) {
            console.error(`API请求错误 ${endpoint}:`, error);
            throw error;
        }
    }

    async health() {
        return this.request('/health', { method: 'GET' });
    }

    async getSimulations(page = 1, limit = 20) {
        return this.request(`/simulations?page=${page}&limit=${limit}`, { method: 'GET' });
    }

    async getSimulation(id) {
        return this.request(`/simulations/${id}`, { method: 'GET' });
    }

    async createSimulation(simulationData) {
        return this.request('/simulations', {
            method: 'POST',
            body: JSON.stringify(simulationData)
        });
    }

    async updateSimulation(id, simulationData) {
        return this.request(`/simulations/${id}`, {
            method: 'PUT',
            body: JSON.stringify(simulationData)
        });
    }

    async deleteSimulation(id) {
        return this.request(`/simulations/${id}`, { method: 'DELETE' });
    }

    async getSpecies(page = 1, limit = 50) {
        return this.request(`/species?page=${page}&limit=${limit}`, { method: 'GET' });
    }

    async createSpecies(speciesConfig) {
        return this.request('/species', {
            method: 'POST',
            body: JSON.stringify(speciesConfig)
        });
    }

    async getRules(page = 1, limit = 50) {
        return this.request(`/rules?page=${page}&limit=${limit}`, { method: 'GET' });
    }

    async createRule(ruleConfig) {
        return this.request('/rules', {
            method: 'POST',
            body: JSON.stringify(ruleConfig)
        });
    }

    async getSummary() {
        return this.request('/summary', { method: 'GET' });
    }
}

const apiService = new ApiService();

export default apiService;
