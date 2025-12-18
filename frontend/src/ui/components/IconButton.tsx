import React from 'react';
import styles from './IconButton.module.css';

interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    icon: React.ReactNode;
    variant?: 'ghost' | 'filled';
}

export const IconButton: React.FC<IconButtonProps> = ({
    icon,
    variant = 'ghost',
    className = '',
    ...props
}) => {
    return (
        <button
            className={`${styles.iconButton} ${styles[variant]} ${className}`}
            {...props}
        >
            {icon}
        </button>
    );
};
