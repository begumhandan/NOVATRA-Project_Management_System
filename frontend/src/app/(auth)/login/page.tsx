'use client';

import React from 'react';
import { AuthLayout } from '@/ui/layouts/AuthLayout';
import { Card } from '@/ui/components/Card';
import { Input } from '@/ui/components/Input';
import { Button } from '@/ui/components/Button';
import { Checkbox } from '@/ui/components/Checkbox';
import { Link } from '@/ui/components/Link';
import { useRouter } from 'next/navigation';
import styles from './page.module.css';

export default function LoginPage() {
    const router = useRouter();

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        router.push('/dashboard');
    };

    return (
        <AuthLayout>
            <Card className={styles.card} padding="lg">
                <div className={styles.header}>
                    <h2 className={styles.title}>Log in to Novatra</h2>
                </div>

                <form className={styles.form} onSubmit={handleLogin}>
                    <Input
                        label="Email"
                        type="email"
                        placeholder="Enter your email"
                        fullWidth
                    />
                    <Input
                        label="Password"
                        type="password"
                        placeholder="Enter your password"
                        fullWidth
                    />

                    <div className={styles.actions}>
                        <Checkbox label="Remember me" />
                        <Link href="/forgot-password" variant="secondary">Forgot password?</Link>
                    </div>

                    <Button fullWidth size="lg" type="submit">Log in</Button>

                    <div className={styles.footer}>
                        <Link href="/register">Create an account</Link>
                    </div>
                </form>
            </Card>
        </AuthLayout>
    );
}
