import React from 'react';
import { Card } from './Card';
import { Badge } from './Badge';
import { Button } from './Button';
import styles from './ProjectCard.module.css';

interface ProjectCardProps {
    title: string;
    description: string;
    role: 'Admin' | 'Member' | 'Viewer';
    onOpen: () => void;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({
    title,
    description,
    role,
    onOpen,
}) => {
    return (
        <Card className={styles.card} hoverable padding="md">
            <div className={styles.header}>
                <h3 className={styles.title}>{title}</h3>
                <Badge variant={role === 'Admin' ? 'success' : 'default'}>{role}</Badge>
            </div>
            <p className={styles.description}>{description}</p>
            <div className={styles.footer}>
                <Button variant="outline" size="sm" onClick={onOpen} fullWidth>
                    Open Project
                </Button>
            </div>
        </Card>
    );
};
