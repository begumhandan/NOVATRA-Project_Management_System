'use client';

import React, { useState } from 'react';
import { AuthLayout } from '@/ui/layouts/AuthLayout';
import { Card } from '@/ui/components/Card';
import { Input } from '@/ui/components/Input';
import { Button } from '@/ui/components/Button';
import { Link } from '@/ui/components/Link';
import styles from './page.module.css';

export default function ForgotPasswordPage() {
    const [isSent, setIsSent] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSent(true);
    };

    return (
        <AuthLayout>
            <Card className={styles.card} padding="lg">
                <div className={styles.header}>
                    <h2 className={styles.title}>Reset your password</h2>
                    <p className={styles.description}>
                        Enter your email address and we'll send you a link to reset your password.
                    </p>
                </div>

                {!isSent ? (
                    <form className={styles.form} onSubmit={handleSubmit}>
                        <Input
                            label="Email"
                            type="email"
                            placeholder="Enter your email"
                            fullWidth
                            autoFocus
                        />

                        <Button fullWidth size="lg" type="submit">Send reset link</Button>

                        <div className={styles.footer}>
                            <Link href="/login" variant="secondary">
                                Return to log in
                            </Link>
                        </div>
                    </form>
                ) : (
                    <div className={styles.successState}>
                        <p className={styles.successText}>
                            Check your email for a link to reset your password.
                        </p>
                        <Button fullWidth onClick={() => setIsSent(false)} variant="secondary">
                            Resend link
                        </Button>
                        <div className={styles.footer}>
                            <Link href="/login" variant="secondary">
                                Return to log in
                            </Link>
                        </div>
                    </div>
                )}
            </Card>
        </AuthLayout>
    );
}
