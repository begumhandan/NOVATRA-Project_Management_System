import React from 'react';
import NextLink, { LinkProps as NextLinkProps } from 'next/link';
import styles from './Link.module.css';

interface LinkProps extends NextLinkProps {
    children: React.ReactNode;
    className?: string;
    variant?: 'primary' | 'secondary';
}

export const Link: React.FC<LinkProps> = ({
    children,
    className = '',
    variant = 'primary',
    ...props
}) => {
    return (
        <NextLink
            className={`${styles.link} ${styles[variant]} ${className}`}
            {...props}
        >
            {children}
        </NextLink>
    );
};
