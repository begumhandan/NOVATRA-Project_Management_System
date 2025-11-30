import React from 'react';
import styles from './Avatar.module.css';

interface AvatarProps {
    src?: string;
    alt?: string;
    fallback: string;
    size?: 'sm' | 'md' | 'lg';
}

export const Avatar: React.FC<AvatarProps> = ({
    src,
    alt,
    fallback,
    size = 'md',
}) => {
    return (
        <div className={`${styles.avatar} ${styles[size]}`}>
            {src ? (
                <img src={src} alt={alt || 'Avatar'} className={styles.image} />
            ) : (
                <span className={styles.fallback}>{fallback.substring(0, 2).toUpperCase()}</span>
            )}
        </div>
    );
};
