'use client';

import React, { useEffect, useState } from 'react';
import styles from './GalaxyCard.module.css';

export const GalaxyCard: React.FC = () => {
    const [stars, setStars] = useState<Array<{ left: number, top: number, delay: number, width: number, height: number }>>([]);

    useEffect(() => {
        // Generate stars on client side only to avoid hydration mismatch
        const generatedStars = [...Array(60)].map(() => ({
            left: Math.random() * 100,
            top: Math.random() * 100,
            delay: Math.random() * 3,
            width: Math.random() * 1.5 + 0.5,
            height: Math.random() * 1.5 + 0.5,
        }));
        setStars(generatedStars);
    }, []);

    return (
        <div className={styles.galaxyCard}>
            <div className={styles.stars}>
                {stars.map((star, i) => (
                    <div
                        key={i}
                        className={styles.star}
                        style={{
                            left: `${star.left}%`,
                            top: `${star.top}%`,
                            animationDelay: `${star.delay}s`,
                            width: `${star.width}px`,
                            height: `${star.height}px`,
                        }}
                    />
                ))}
            </div>

            <div className={styles.content}>
                <div className={styles.logoContainer}>
                    <svg width="160" height="160" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
                        {/* Simple pale yellow star */}
                        <path
                            d="M100 40 L112 80 L155 85 L125 115 L133 160 L100 138 L67 160 L75 115 L45 85 L88 80 Z"
                            stroke="#F4E4A8"
                            strokeWidth="3"
                            fill="none"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </svg>
                </div>
                <h1 className={styles.title}>Novatra</h1>
                <p className={styles.subtitle}>
                    Navigate your projects through the cosmos
                </p>
            </div>

            {/* Gradient orbs */}
            <div className={styles.orb1}></div>
            <div className={styles.orb2}></div>
        </div>
    );
};
