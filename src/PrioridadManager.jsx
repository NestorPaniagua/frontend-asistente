import { useState, useEffect } from 'react';
import { Table, Button, Form, Modal } from 'react-bootstrap';
import { prioridadService } from './apiService';

const PrioridadManager = () => {
    const [prioridades, setPrioridades] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({ id: null, nivel: '', peso: 1 });

    useEffect(() => { cargarPrioridades(); }, []);

    const cargarPrioridades = async () => {
        const res = await prioridadService.getAll();
        setPrioridades(res.data);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (formData.id) await prioridadService.update(formData.id, formData);
            else await prioridadService.create(formData);
            setShowModal(false);
            cargarPrioridades();
        } catch (err) { console.error(err); }
    };

    const handleDelete = async (id) => {
        if(window.confirm('Borrar prioridad?')) {
            await prioridadService.delete(id);
            cargarPrioridades();
        }
    };

    return (
        <div className="container mt-4">
            <div className="d-flex justify-content-between">
                <h3>Prioridades</h3>
                <Button onClick={() => { setFormData({id:null, nivel:'', peso:1}); setShowModal(true); }}>+ Nueva</Button>
            </div>
            <Table striped bordered hover className="mt-3">
                <thead><tr><th>ID</th><th>Nivel</th><th>Peso</th><th>Acciones</th></tr></thead>
                <tbody>
                {prioridades.map(p => (
                    <tr key={p.id}>
                        <td>{p.id}</td>
                        <td>{p.nivel}</td>
                        <td>{p.peso}</td>
                        <td>
                            <Button variant="warning" size="sm" className="me-1"
                                    onClick={() => {setFormData(p); setShowModal(true);}}>✏️</Button>
                            <Button variant="danger" size="sm" onClick={() => handleDelete(p.id)}>🗑️</Button>
                        </td>
                    </tr>
                ))}
                </tbody>
            </Table>

            <Modal show={showModal} onHide={() => setShowModal(false)}>
                <Modal.Header closeButton><Modal.Title>Prioridad</Modal.Title></Modal.Header>
                <Modal.Body>
                    <Form onSubmit={handleSubmit}>
                        <Form.Group className="mb-3">
                            <Form.Label>Nivel (ej. Alta)</Form.Label>
                            <Form.Control required value={formData.nivel} onChange={e=>setFormData({...formData, nivel:e.target.value})} />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Peso (Número)</Form.Label>
                            <Form.Control type="number" required value={formData.peso} onChange={e=>setFormData({...formData, peso:e.target.value})} />
                        </Form.Group>
                        <Button type="submit" className="w-100">Guardar</Button>
                    </Form>
                </Modal.Body>
            </Modal>
        </div>
    );
};
export default PrioridadManager;