import axios from 'axios';

// Apuntamos al Gateway o Servicio Tareas (Puerto 8081)
const API_URL = 'http://localhost:8081/api';

export const tareaService = {
    getAll: () => axios.get(`${API_URL}/tarea`),
    getByFecha: (fecha) => axios.get(`${API_URL}/tarea/fecha/${fecha}`),
    create: (data) => axios.post(`${API_URL}/tarea`, data),
    update: (id, data) => axios.put(`${API_URL}/tarea/${id}`, data),
    delete: (id) => axios.delete(`${API_URL}/tarea/${id}`),
    completar: (id) => axios.patch(`${API_URL}/tarea/${id}/completar`),
    // Endpoint especial que conecta con Prolog
    planificar: (planRequest) => axios.post(`${API_URL}/tarea/planificar`, planRequest)
};

export const prioridadService = {
    getAll: () => axios.get(`${API_URL}/prioridad`),
    create: (data) => axios.post(`${API_URL}/prioridad`, data),
    update: (id, data) => axios.put(`${API_URL}/prioridad/${id}`, data),
    delete: (id) => axios.delete(`${API_URL}/prioridad/${id}`)
};

export const climaService = {
    getAll: () => axios.get(`${API_URL}/clima`),
    create: (data) => axios.post(`${API_URL}/clima`, data),
    update: (id, data) => axios.put(`${API_URL}/clima/${id}`, data),
    delete: (id) => axios.delete(`${API_URL}/clima/${id}`)
};