'use client';

import React, { useState } from 'react';
import { AuthLayout } from '@/ui/layouts/AuthLayout';
import { Card } from '@/ui/components/Card';
import { Input } from '@/ui/components/Input';
import { Button } from '@/ui/components/Button';
import { Link } from '@/ui/components/Link';
import { useRouter } from 'next/navigation';
import styles from './page.module.css';

export default function RegisterPage() {
    const router = useRouter();

    const handleRegister = (e: React.FormEvent) => {
        e.preventDefault();
        router.push('/dashboard');
    };

    return (
        <AuthLayout>
            <Card className={styles.card} padding="lg">
                <div className={styles.header}>
                    <h2 className={styles.title}>Sign up for Novatra</h2>
                </div>

                <form className={styles.form} onSubmit={handleRegister}>
                    <Input label="Full name" placeholder="Enter your full name" fullWidth />

                    <Input label="Email" type="email" placeholder="Enter your email" fullWidth />

                    <Input label="Password" type="password" placeholder="Create a password" fullWidth />

                    <Input label="Confirm password" type="password" placeholder="Confirm your password" fullWidth />

                    <Button fullWidth size="lg" type="submit">Sign up</Button>

                    <div className={styles.footer}>
                        <span className={styles.text}>Already have an account? </span>
                        <Link href="/login">Log in</Link>
                    </div>
                </form>
            </Card>
        </AuthLayout>
    );
}
