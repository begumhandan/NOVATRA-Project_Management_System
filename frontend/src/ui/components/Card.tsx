import React from 'react';
import styles from './Card.module.css';

interface CardProps {
    children: React.ReactNode;
    className?: string;
    padding?: 'none' | 'sm' | 'md' | 'lg';
    hoverable?: boolean;
}

export const Card: React.FC<CardProps> = ({
    children,
    className = '',
    padding = 'md',
    hoverable = false,
}) => {
    return (
        <div
            className={`
        ${styles.card} 
        ${styles[padding]} 
        ${hoverable ? styles.hoverable : ''} 
        ${className}
      `}
        >
            {children}
        </div>
    );
};
