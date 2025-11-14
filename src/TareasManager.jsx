import { useState, useEffect } from 'react';
import { Table, Button, Form, Modal, Row, Col, Badge, Alert } from 'react-bootstrap';
import { tareaService, prioridadService, climaService } from './apiService';

const TareasManager = () => {
    const [tareas, setTareas] = useState([]);
    const [prioridades, setPrioridades] = useState([]);
    const [climas, setClimas] = useState([]);

    // Estado del Formulario de Tarea
    const [formData, setFormData] = useState({
        id: null,
        nombre: '',
        prioridad: '',      // Envía String (ej. "Alta")
        tiempoEstimado: 0,  // Envía Integer
        clima: '',          // Envía String (ej. "Soleado")
        tareaDependenciaId: '', // Envía ID (Long)
        fecha: new Date().toISOString().split('T')[0] // Fecha actual por defecto
    });

    // Estado para Planificación (Prolog)
    const [planParams, setPlanParams] = useState({ tiempoDisponible: 120, climaActual: '' });
    const [planResult, setPlanResult] = useState(null);

    const [showModal, setShowModal] = useState(false);
    const [showPlanModal, setShowPlanModal] = useState(false);

    // Cargar datos iniciales
    useEffect(() => {
        cargarDatosAuxiliares();
        cargarTareas();
    }, []);

    const cargarDatosAuxiliares = async () => {
        try {
            const pData = await prioridadService.getAll();
            setPrioridades(pData.data);
            const cData = await climaService.getAll();
            setClimas(cData.data);
            // Setear valores por defecto si hay datos
            if(cData.data.length > 0) setPlanParams(prev => ({...prev, climaActual: cData.data[0].tipo}));
        } catch (error) {
            console.error("Error cargando catálogos:", error);
        }
    };

    const cargarTareas = async () => {
        try {
            // Por defecto cargamos todas, podrías filtrar por fecha si quisieras
            const response = await tareaService.getAll();
            setTareas(response.data);
        } catch (error) {
            console.error('Error al obtener tareas:', error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Preparamos el objeto para cumplir con TareaRequest.java
        const payload = {
            nombre: formData.nombre,
            prioridad: formData.prioridad,
            tiempoEstimado: parseInt(formData.tiempoEstimado),
            clima: formData.clima,
            tareaDependenciaId: formData.tareaDependenciaId ? parseInt(formData.tareaDependenciaId) : null,
            fecha: formData.fecha
        };

        try {
            if (formData.id) {
                await tareaService.update(formData.id, payload);
            } else {
                await tareaService.create(payload);
            }
            setShowModal(false);
            cargarTareas();
            resetForm();
        } catch (error) {
            alert('Error al guardar. Revisa que la dependencia no sea circular.');
            console.error(error);
        }
    };

    const handlePlanificar = async () => {
        try {
            const request = {
                tiempoDisponible: parseInt(planParams.tiempoDisponible),
                climaActual: planParams.climaActual,
                fecha: new Date().toISOString().split('T')[0] // Planifica para hoy
            };
            const response = await tareaService.planificar(request);
            setPlanResult(response.data);
            if(response.data.viable) {
                cargarTareas(); // Recargar para ver las nuevas horas asignadas
            }
        } catch (error) {
            console.error("Error planificando:", error);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('¿Estás seguro de eliminar esta tarea?')) {
            await tareaService.delete(id);
            cargarTareas();
        }
    };

    const handleCompletar = async (id) => {
        try {
            await tareaService.completar(id);
            cargarTareas();
        } catch (error) {
            console.error(error);
        }
    };

    const handleEdit = (tarea) => {
        // Mapeo inverso para el formulario
        // Nota: TareaResponse devuelve el NOMBRE de la dependencia, pero para editar necesitamos el ID.
        // Esto es una limitación simple: si editas, tal vez tengas que re-seleccionar la dependencia.
        setFormData({
            id: tarea.id,
            nombre: tarea.nombre,
            prioridad: tarea.prioridad,
            tiempoEstimado: tarea.tiempoEstimado,
            clima: tarea.clima || '',
            tareaDependenciaId: '', // Difícil de mapear sin buscar en la lista completa por nombre
            fecha: tarea.fecha
        });
        setShowModal(true);
    };

    const resetForm = () => {
        setFormData({
            id: null,
            nombre: '',
            prioridad: prioridades.length > 0 ? prioridades[0].nivel : '',
            tiempoEstimado: 0,
            clima: climas.length > 0 ? climas[0].tipo : '',
            tareaDependenciaId: '',
            fecha: new Date().toISOString().split('T')[0]
        });
    };

    return (
        <div className="container mt-4">
            <div className="d-flex justify-content-between mb-3">
                <h2>Gestión de Tareas</h2>
                <div>
                    <Button variant="info" className="me-2" onClick={() => setShowPlanModal(true)}>
                        🤖 Planificar Día (Prolog)
                    </Button>
                    <Button variant="primary" onClick={() => { resetForm(); setShowModal(true); }}>
                        + Nueva Tarea
                    </Button>
                </div>
            </div>

            <Table striped bordered hover>
                <thead>
                <tr>
                    <th>Hora</th>
                    <th>Tarea</th>
                    <th>Prioridad</th>
                    <th>Tiempo</th>
                    <th>Clima Req.</th>
                    <th>Depende de</th>
                    <th>Estado</th>
                    <th>Acciones</th>
                </tr>
                </thead>
                <tbody>
                {tareas.map((tarea) => (
                    <tr key={tarea.id} className={tarea.completada ? 'table-success' : ''}>
                        <td>{tarea.horaInicio || '-'}</td>
                        <td>{tarea.nombre}</td>
                        <td><Badge bg="secondary">{tarea.prioridad}</Badge></td>
                        <td>{tarea.tiempoEstimado} min</td>
                        <td>{tarea.clima || 'Cualquiera'}</td>
                        <td>{tarea.tareaDependencia || '-'}</td>
                        <td>{tarea.completada ? '✅ Lista' : 'Pendiente'}</td>
                        <td>
                            {!tarea.completada && (
                                <Button variant="success" size="sm" className="me-1"
                                        onClick={() => handleCompletar(tarea.id)}>✓</Button>
                            )}
                            <Button variant="warning" size="sm" className="me-1"
                                    onClick={() => handleEdit(tarea)}>✏️</Button>
                            <Button variant="danger" size="sm"
                                    onClick={() => handleDelete(tarea.id)}>🗑️</Button>
                        </td>
                    </tr>
                ))}
                </tbody>
            </Table>

            {/* Modal Crear/Editar Tarea */}
            <Modal show={showModal} onHide={() => setShowModal(false)}>
                <Modal.Header closeButton><Modal.Title>{formData.id ? 'Editar' : 'Nueva'} Tarea</Modal.Title></Modal.Header>
                <Modal.Body>
                    <Form onSubmit={handleSubmit}>
                        <Form.Group className="mb-3">
                            <Form.Label>Nombre</Form.Label>
                            <Form.Control type="text" required value={formData.nombre}
                                          onChange={(e) => setFormData({ ...formData, nombre: e.target.value })} />
                        </Form.Group>

                        <Row>
                            <Col>
                                <Form.Group className="mb-3">
                                    <Form.Label>Prioridad</Form.Label>
                                    <Form.Select required value={formData.prioridad}
                                                 onChange={(e) => setFormData({ ...formData, prioridad: e.target.value })}>
                                        <option value="">Seleccionar...</option>
                                        {prioridades.map(p => <option key={p.id} value={p.nivel}>{p.nivel}</option>)}
                                    </Form.Select>
                                </Form.Group>
                            </Col>
                            <Col>
                                <Form.Group className="mb-3">
                                    <Form.Label>Tiempo (min)</Form.Label>
                                    <Form.Control type="number" required value={formData.tiempoEstimado}
                                                  onChange={(e) => setFormData({ ...formData, tiempoEstimado: e.target.value })} />
                                </Form.Group>
                            </Col>
                        </Row>

                        <Row>
                            <Col>
                                <Form.Group className="mb-3">
                                    <Form.Label>Clima Requerido</Form.Label>
                                    <Form.Select value={formData.clima}
                                                 onChange={(e) => setFormData({ ...formData, clima: e.target.value })}>
                                        <option value="">Cualquiera</option>
                                        {climas.map(c => <option key={c.id} value={c.tipo}>{c.tipo}</option>)}
                                    </Form.Select>
                                </Form.Group>
                            </Col>
                            <Col>
                                <Form.Group className="mb-3">
                                    <Form.Label>Fecha</Form.Label>
                                    <Form.Control type="date" required value={formData.fecha}
                                                  onChange={(e) => setFormData({ ...formData, fecha: e.target.value })} />
                                </Form.Group>
                            </Col>
                        </Row>

                        <Form.Group className="mb-3">
                            <Form.Label>Depende de (Opcional)</Form.Label>
                            <Form.Select value={formData.tareaDependenciaId}
                                         onChange={(e) => setFormData({ ...formData, tareaDependenciaId: e.target.value })}>
                                <option value="">Ninguna</option>
                                {tareas
                                    .filter(t => t.id !== formData.id) // No depender de sí misma
                                    .map(t => <option key={t.id} value={t.id}>{t.nombre}</option>)}
                            </Form.Select>
                        </Form.Group>

                        <Button variant="primary" type="submit" className="w-100">Guardar</Button>
                    </Form>
                </Modal.Body>
            </Modal>

            {/* Modal Planificación Prolog */}
            <Modal show={showPlanModal} onHide={() => setShowPlanModal(false)}>
                <Modal.Header closeButton><Modal.Title>Planificador Inteligente</Modal.Title></Modal.Header>
                <Modal.Body>
                    <Form>
                        <Form.Group className="mb-3">
                            <Form.Label>Tiempo Disponible (minutos)</Form.Label>
                            <Form.Control type="number" value={planParams.tiempoDisponible}
                                          onChange={(e) => setPlanParams({...planParams, tiempoDisponible: e.target.value})} />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Clima Actual</Form.Label>
                            <Form.Select value={planParams.climaActual}
                                         onChange={(e) => setPlanParams({...planParams, climaActual: e.target.value})}>
                                {climas.map(c => <option key={c.id} value={c.tipo}>{c.tipo}</option>)}
                            </Form.Select>
                        </Form.Group>
                        <Button variant="success" className="w-100 mb-3" onClick={handlePlanificar}>
                            Generar Plan
                        </Button>
                    </Form>

                    {planResult && (
                        <Alert variant={planResult.viable ? 'success' : 'danger'}>
                            <strong>{planResult.viable ? 'Plan Viable' : 'No Viable'}:</strong> {planResult.mensaje}
                            {planResult.viable && (
                                <ul className="mt-2">
                                    {planResult.plan.map((item, idx) => (
                                        <li key={idx}><strong>{item.horaInicio}</strong>: {item.tarea}</li>
                                    ))}
                                </ul>
                            )}
                        </Alert>
                    )}
                </Modal.Body>
            </Modal>
        </div>
    );
};

export default TareasManager;