// api/clientApi.js
const API_BASE_URL = 'https://localhost:44356/api';

export const clientApi = {
  async createUpdateClient(clientData) {
    try {
      const response = await fetch(`${API_BASE_URL}/client/CreateUpdate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(clientData),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error creating/updating client:', error);
      throw error;
    }
  },
};