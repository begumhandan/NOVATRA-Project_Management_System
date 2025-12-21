import { z } from 'zod';

export const createProjectSchema = z.object({
    body: z.object({
        name: z.string().min(3, "Proje adı en az 3 karakter olmalıdır."),
        key: z.string().min(2, "Proje anahtarı en az 2 karakter olmalıdır.").max(10, "Proje anahtarı en fazla 10 karakter olabilir.").regex(/^[A-Z0-9]+$/, "Proje anahtarı sadece büyük harf ve rakam içerebilir."),
        teamId: z.number().int().positive("Geçerli bir takım ID'si gereklidir."),
        leadUserId: z.number().int().positive("Proje yöneticisi (Lead) ID'si gereklidir."),
        description: z.string().optional(),
        startDate: z.string().optional(), // Date format validation could be added
        targetEndDate: z.string().optional()
    })
});

export const createTaskSchema = z.object({
    body: z.object({
        projectId: z.number().int().positive(),
        title: z.string().min(3, "Görev başlığı en az 3 karakter olmalıdır."),
        description: z.string().optional(),
        reporterId: z.number().int().positive(),
        assigneeId: z.number().int().optional().nullable(),
        priority: z.enum(["Low", "Medium", "High", "Critical"]).optional(),
        status: z.enum(["Backlog", "To Do", "In Progress", "In Review", "Done", "Blocked"]).optional(),
        storyPoints: z.number().int().min(0).optional().nullable(),
        dueDate: z.string().optional(), // Refine for date string
        sprintId: z.number().int().optional().nullable(),
        parentId: z.number().int().optional().nullable()
    })
});
