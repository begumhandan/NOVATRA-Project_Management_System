'use client';

import React from 'react';
import { AuthLayout } from '@/ui/layouts/AuthLayout';
import { Card } from '@/ui/components/Card';
import { Button } from '@/ui/components/Button';
import { Link } from '@/ui/components/Link';
import styles from './page.module.css';

export default function LandingPage() {
    return (
        <AuthLayout>
            <Card className={styles.card} padding="lg">
                <div className={styles.header}>
                    <div className={styles.logoContainer}>
                        <svg width="70" height="70" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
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
                    <h1 className={styles.title}>Welcome to Novatra</h1>
                    <p className={styles.description}>
                        Professional project management for modern teams
                    </p>
                </div>

                <div className={styles.actions}>
                    <Link href="/login" className={styles.fullWidth}>
                        <Button fullWidth size="lg">Sign in</Button>
                    </Link>

                    <Link href="/register" className={styles.fullWidth}>
                        <Button fullWidth size="lg" variant="secondary">Sign up</Button>
                    </Link>
                </div>
            </Card>
        </AuthLayout>
    );
}
