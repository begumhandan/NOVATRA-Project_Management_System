import React from 'react';
import { Modal } from '../components/Modal';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import styles from './Modals.module.css';

interface CreateProjectModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export const CreateProjectModal: React.FC<CreateProjectModalProps> = ({
    isOpen,
    onClose,
}) => {
    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Create New Project">
            <form className={styles.form} onSubmit={(e) => e.preventDefault()}>
                <Input label="Project Name" placeholder="e.g. Website Redesign" fullWidth autoFocus />
                <div className={styles.textareaContainer}>
                    <label className={styles.label}>Description (Optional)</label>
                    <textarea className={styles.textarea} placeholder="Briefly describe your project..." rows={4} />
                </div>
                <Input label="Category (Optional)" placeholder="e.g. Marketing" fullWidth />

                <div className={styles.actions}>
                    <Button variant="ghost" onClick={onClose}>Cancel</Button>
                    <Button type="submit">Create Project</Button>
                </div>
            </form>
        </Modal>
    );
};
