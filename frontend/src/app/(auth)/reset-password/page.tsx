'use client';

import React from 'react';
import { AuthLayout } from '@/ui/layouts/AuthLayout';
import { Card } from '@/ui/components/Card';
import { Input } from '@/ui/components/Input';
import { Button } from '@/ui/components/Button';
import styles from './page.module.css';

export default function ResetPasswordPage() {
    return (
        <AuthLayout>
            <Card className={styles.card} padding="lg">
                <div className={styles.header}>
                    <h2 className={styles.title}>Create new password</h2>
                    <p className={styles.description}>
                        Your new password must be different from previously used passwords.
                    </p>
                </div>

                <form className={styles.form}>
                    <Input
                        label="New password"
                        type="password"
                        placeholder="Enter new password"
                        fullWidth
                    />
                    <Input
                        label="Confirm new password"
                        type="password"
                        placeholder="Confirm new password"
                        fullWidth
                    />

                    <Button fullWidth size="lg">Reset password</Button>
                </form>
            </Card>
        </AuthLayout>
    );
}
