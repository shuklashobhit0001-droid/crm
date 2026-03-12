import React, { useState, useEffect } from 'react';
import './AddLeadModal.css';

interface AddLeadModalProps {
    isOpen: boolean;
    onClose: () => void;
    onAdd: () => void; // Callback to refresh leads list
}

const AddLeadModal: React.FC<AddLeadModalProps> = ({ isOpen, onClose, onAdd }) => {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [leadManagers, setLeadManagers] = useState<{ id: number; name: string }[]>([]);

    useEffect(() => {
        if (!isOpen) return;
        fetch('/api/lead-managers')
            .then(r => r.json())
            .then(data => setLeadManagers(data))
            .catch(err => console.error('Failed to fetch lead managers:', err));
    }, [isOpen]);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        city: '',
        age: '',
        source: 'chatbot',
        assignedTo: '1', // Defaulting to user ID 1
        remarks: ''
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            const response = await fetch('/api/leads', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    name: formData.name,
                    email: formData.email,
                    phone: formData.phone,
                    city: formData.city,
                    age: formData.age,
                    source: formData.source,
                    sales_agent_id: parseInt(formData.assignedTo),
                    general_remarks: formData.remarks
                })
            });

            if (response.ok) {
                onAdd(); // Refresh the list
                onClose(); // Close modal
                // reset form
                setFormData({
                    name: '', email: '', phone: '', city: '', age: '',
                    source: 'chatbot', assignedTo: '1', remarks: ''
                });
            } else {
                const err = await response.json();
                alert('Failed to add lead: ' + (err.error || 'Unknown error'));
            }
        } catch (error) {
            console.error('Submission error:', error);
            alert('Network error while adding lead.');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>Add New Lead</h2>
                    <button className="close-btn" onClick={onClose}>&times;</button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="modal-body">
                        <div className="form-group">
                            <label>Name *</label>
                            <input type="text" name="name" required value={formData.name} onChange={handleChange} />
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label>Phone Number *</label>
                                <input type="tel" name="phone" required value={formData.phone} onChange={handleChange} />
                            </div>
                            <div className="form-group">
                                <label>Email (Optional)</label>
                                <input type="email" name="email" value={formData.email} onChange={handleChange} />
                            </div>
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label>City</label>
                                <input type="text" name="city" value={formData.city} onChange={handleChange} />
                            </div>
                            <div className="form-group">
                                <label>Age</label>
                                <input type="number" name="age" min="1" max="120" value={formData.age} onChange={handleChange} />
                            </div>
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label>Source *</label>
                                <select name="source" required value={formData.source} onChange={handleChange}>
                                    <option value="chatbot">Chatbot</option>
                                    <option value="website">Website</option>
                                    <option value="direct">Direct</option>
                                    <option value="social media">Social Media</option>
                                    <option value="other">Other</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Assigned To</label>
                                <select name="assignedTo" required value={formData.assignedTo} onChange={handleChange}>
                                    {leadManagers.length > 0 ? (
                                        leadManagers.map(user => (
                                            <option key={user.id} value={String(user.id)}>{user.name}</option>
                                        ))
                                    ) : (
                                        <option value="">Loading...</option>
                                    )}
                                </select>
                            </div>
                        </div>

                        <div className="form-group" style={{ marginTop: '1rem' }}>
                            <label>Remarks</label>
                            <textarea name="remarks" value={formData.remarks} onChange={handleChange} placeholder="Add any initial notes here..."></textarea>
                        </div>
                    </div>

                    <div className="modal-footer">
                        <button type="button" className="btn-secondary" onClick={onClose} disabled={isSubmitting}>Cancel</button>
                        <button type="submit" className="btn-primary" disabled={isSubmitting}>
                            {isSubmitting ? 'Saving...' : 'Add Lead'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddLeadModal;
