import React from 'react';
import styles from './Checkbox.module.css';

interface CheckboxProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
}

export const Checkbox: React.FC<CheckboxProps> = ({
    label,
    className = '',
    id,
    ...props
}) => {
    const checkboxId = id || props.name || Math.random().toString(36).substr(2, 9);

    return (
        <div className={`${styles.container} ${className}`}>
            <input
                type="checkbox"
                id={checkboxId}
                className={styles.input}
                {...props}
            />
            <label htmlFor={checkboxId} className={styles.label}>
                {label}
            </label>
        </div>
    );
};
