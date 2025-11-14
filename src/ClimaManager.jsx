import { useState, useEffect } from 'react';
import { Table, Button, Form, Modal } from 'react-bootstrap';
import { climaService } from './apiService';

const ClimaManager = () => {
    const [climas, setClimas] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({ id: null, tipo: '' });

    useEffect(() => { cargarClimas(); }, []);

    const cargarClimas = async () => {
        const res = await climaService.getAll();
        setClimas(res.data);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (formData.id) await climaService.update(formData.id, formData);
            else await climaService.create(formData);
            setShowModal(false);
            cargarClimas();
        } catch (err) { console.error(err); }
    };

    const handleDelete = async (id) => {
        if(window.confirm('Borrar clima?')) {
            await climaService.delete(id);
            cargarClimas();
        }
    };

    return (
        <div className="container mt-4">
            <div className="d-flex justify-content-between">
                <h3>Climas</h3>
                <Button onClick={() => { setFormData({id:null, tipo:''}); setShowModal(true); }}>+ Nuevo</Button>
            </div>
            <Table striped bordered hover className="mt-3">
                <thead><tr><th>ID</th><th>Tipo</th><th>Acciones</th></tr></thead>
                <tbody>
                {climas.map(c => (
                    <tr key={c.id}>
                        <td>{c.id}</td>
                        <td>{c.tipo}</td>
                        <td>
                            <Button variant="warning" size="sm" className="me-1"
                                    onClick={() => {setFormData(c); setShowModal(true);}}>✏️</Button>
                            <Button variant="danger" size="sm" onClick={() => handleDelete(c.id)}>🗑️</Button>
                        </td>
                    </tr>
                ))}
                </tbody>
            </Table>

            <Modal show={showModal} onHide={() => setShowModal(false)}>
                <Modal.Header closeButton><Modal.Title>Clima</Modal.Title></Modal.Header>
                <Modal.Body>
                    <Form onSubmit={handleSubmit}>
                        <Form.Group className="mb-3">
                            <Form.Label>Tipo (ej. Soleado)</Form.Label>
                            <Form.Control required value={formData.tipo} onChange={e=>setFormData({...formData, tipo:e.target.value})} />
                        </Form.Group>
                        <Button type="submit" className="w-100">Guardar</Button>
                    </Form>
                </Modal.Body>
            </Modal>
        </div>
    );
};
export default ClimaManager;