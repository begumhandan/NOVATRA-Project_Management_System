import React from 'react';
import { Modal } from '../components/Modal';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import styles from './Modals.module.css';

interface JoinProjectModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export const JoinProjectModal: React.FC<JoinProjectModalProps> = ({
    isOpen,
    onClose,
}) => {
    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Join Project">
            <form className={styles.form} onSubmit={(e) => e.preventDefault()}>
                <p className={styles.description}>
                    Enter the project code shared with you to join an existing project.
                </p>
                <Input label="Project Code" placeholder="e.g. PRJ-123456" fullWidth autoFocus />

                <div className={styles.actions}>
                    <Button variant="ghost" onClick={onClose}>Cancel</Button>
                    <Button type="submit">Join Project</Button>
                </div>
            </form>
        </Modal>
    );
};
