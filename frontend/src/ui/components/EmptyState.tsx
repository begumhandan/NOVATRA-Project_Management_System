import React from 'react';
import { Button } from './Button';
import styles from './EmptyState.module.css';

interface EmptyStateProps {
    title: string;
    description?: string;
    action?: {
        label: string;
        onClick: () => void;
    };
    secondaryAction?: {
        label: string;
        onClick: () => void;
    };
}

export const EmptyState: React.FC<EmptyStateProps> = ({
    title,
    description,
    action,
    secondaryAction,
}) => {
    return (
        <div className={styles.container}>
            <div className={styles.illustration}>
                <svg width="120" height="120" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect>
                    <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path>
                </svg>
            </div>
            <h3 className={styles.title}>{title}</h3>
            {description && <p className={styles.description}>{description}</p>}
            <div className={styles.actions}>
                {action && (
                    <Button onClick={action.onClick}>
                        {action.label}
                    </Button>
                )}
                {secondaryAction && (
                    <Button variant="secondary" onClick={secondaryAction.onClick}>
                        {secondaryAction.label}
                    </Button>
                )}
            </div>
        </div>
    );
};
