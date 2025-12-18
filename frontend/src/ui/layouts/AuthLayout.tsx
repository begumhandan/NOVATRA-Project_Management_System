import React from 'react';
import { GalaxyCard } from '../components/GalaxyCard';
import styles from './AuthLayout.module.css';

interface AuthLayoutProps {
    children: React.ReactNode;
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({ children }) => {
    return (
        <div className={styles.container}>
            <div className={styles.galaxySection}>
                <GalaxyCard />
            </div>

            <div className={styles.formSection}>
                <div className={styles.formWrapper}>
                    {children}
                </div>
            </div>
        </div>
    );
};
