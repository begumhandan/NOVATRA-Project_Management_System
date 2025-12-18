'use client';

import React, { useState, useEffect } from 'react';
import { IconButton } from './IconButton';
import { Avatar } from './Avatar';
import styles from './Navbar.module.css';

export const Navbar: React.FC = () => {
    const [isDark, setIsDark] = useState(false);

    useEffect(() => {
        // Check system preference or local storage
        const storedTheme = localStorage.getItem('theme');
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

        if (storedTheme === 'dark' || (!storedTheme && prefersDark)) {
            setIsDark(true);
            document.documentElement.setAttribute('data-theme', 'dark');
        }
    }, []);

    const toggleTheme = () => {
        const newTheme = !isDark;
        setIsDark(newTheme);
        const themeValue = newTheme ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', themeValue);
        localStorage.setItem('theme', themeValue);
    };

    return (
        <nav className={styles.navbar}>
            <div className={styles.logo}>
                <svg width="32" height="32" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path
                        d="M100 40 L112 80 L155 85 L125 115 L133 160 L100 138 L67 160 L75 115 L45 85 L88 80 Z"
                        stroke="#F4E4A8"
                        strokeWidth="3"
                        fill="none"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                </svg>
                <span className={styles.logoText}>Novatra</span>
            </div>

            <div className={styles.actions}>
                <IconButton
                    onClick={toggleTheme}
                    icon={isDark ? (
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>
                    ) : (
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>
                    )}
                />
                <Avatar fallback="JD" />
            </div>
        </nav>
    );
};
