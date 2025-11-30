'use client';

import React, { useState } from 'react';
import { DashboardLayout } from '@/ui/layouts/DashboardLayout';
import { ProjectCard } from '@/ui/components/ProjectCard';
import { EmptyState } from '@/ui/components/EmptyState';
import { Button } from '@/ui/components/Button';
import { CreateProjectModal } from '@/ui/modals/CreateProjectModal';
import { JoinProjectModal } from '@/ui/modals/JoinProjectModal';
import styles from './page.module.css';

// Mock data
const MOCK_PROJECTS = [
  {
    id: 1,
    title: 'Website Redesign',
    description: 'Overhaul of the corporate website with new branding and improved UX/UI.',
    role: 'Admin' as const,
  },
  {
    id: 2,
    title: 'Mobile App Development',
    description: 'Native iOS and Android application for the new customer loyalty program.',
    role: 'Member' as const,
  },
  {
    id: 3,
    title: 'Q4 Marketing Campaign',
    description: 'Planning and execution of the end-of-year marketing strategy across all channels.',
    role: 'Viewer' as const,
  },
  {
    id: 4,
    title: 'Internal Dashboard',
    description: 'Analytics dashboard for the sales team to track performance metrics.',
    role: 'Admin' as const,
  },
];

export default function DashboardPage() {
  const [projects, setProjects] = useState(MOCK_PROJECTS);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);

  // Toggle for demo purposes
  const toggleEmptyState = () => {
    if (projects.length > 0) {
      setProjects([]);
    } else {
      setProjects(MOCK_PROJECTS);
    }
  };

  return (
    <DashboardLayout>
      <div className={styles.header}>
        <h1 className={styles.title}>Your Projects</h1>
        <div className={styles.actions}>
          <Button variant="ghost" onClick={toggleEmptyState} size="sm">
            Toggle Empty State
          </Button>
          <Button onClick={() => setIsCreateModalOpen(true)}>
            Create Project
          </Button>
        </div>
      </div>

      {projects.length > 0 ? (
        <div className={styles.grid}>
          {projects.map((project) => (
            <ProjectCard
              key={project.id}
              title={project.title}
              description={project.description}
              role={project.role}
              onOpen={() => console.log('Open project', project.id)}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          title="You don't have any projects yet."
          description="Get started by creating a new project or joining an existing one."
          action={{
            label: "Create Project",
            onClick: () => setIsCreateModalOpen(true)
          }}
          secondaryAction={{
            label: "Join Project",
            onClick: () => setIsJoinModalOpen(true)
          }}
        />
      )}

      <CreateProjectModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />

      <JoinProjectModal
        isOpen={isJoinModalOpen}
        onClose={() => setIsJoinModalOpen(false)}
      />
    </DashboardLayout>
  );
}
