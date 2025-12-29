// MySQL Schema using Drizzle ORM - Latest Syntax
import {
    serial,
    text,
    varchar,
    timestamp,
    int,
    boolean,
    date,
    mysqlEnum,
    index,
    uniqueIndex,
    primaryKey,
    mysqlTable,
    json,
} from "drizzle-orm/mysql-core";
import { relations } from "drizzle-orm";

// ============================================
// 1. KULLANICI VE YETKİLENDİRME
// ============================================

export const role = mysqlTable("role", {
    id: serial("id").primaryKey(),
    name: mysqlEnum("name", ["Admin", "Team Lead"]).notNull().unique(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull().onUpdateNow(),
});

export const user = mysqlTable(
    "user",
    {
        id: serial("id").primaryKey(),
        email: varchar("email", { length: 100 }).notNull().unique(),
        ad: varchar("ad", { length: 100 }).notNull(),
        soyad: varchar("soyad", { length: 100 }).notNull(),
        passwordHash: text("password_hash").notNull(),
        isActive: boolean("is_active").default(true).notNull(),
        roleId: int("role_id").notNull(),
        lastLoginAt: timestamp("last_login_at"),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at").defaultNow().notNull().onUpdateNow(),
        deletedAt: timestamp("deleted_at"),
    },
    (table) => ({
        emailIdx: uniqueIndex("user_email_idx").on(table.email),
        roleIdx: index("user_role_idx").on(table.roleId),
        isActiveIdx: index("user_is_active_idx").on(table.isActive),
    })
);

// ============================================
// 2. TAKIM YÖNETİMİ
// ============================================

export const team = mysqlTable(
    "team",
    {
        id: serial("id").primaryKey(),
        name: varchar("name", { length: 100 }).notNull(),
        description: text("description"),
        isActive: boolean("is_active").default(true).notNull(),
        creatorId: int("creator_id").notNull(),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at").defaultNow().notNull().onUpdateNow(),
        deletedAt: timestamp("deleted_at"),
    },
    (table) => ({
        creatorIdx: index("team_creator_idx").on(table.creatorId),
    })
);

export const teamMember = mysqlTable(
    "team_member",
    {
        id: serial("id").primaryKey(),
        teamId: int("team_id").notNull(),
        userId: int("user_id").notNull(),
        teamRole: mysqlEnum("team_role", ["Owner", "Admin", "Member"]).notNull().default("Member"),
        joinedAt: timestamp("joined_at").defaultNow().notNull(),
        leftAt: timestamp("left_at"),
    },
    (table) => ({
        uniqueMember: uniqueIndex("unique_team_member").on(table.teamId, table.userId),
        teamIdx: index("team_member_team_idx").on(table.teamId),
        userIdx: index("team_member_user_idx").on(table.userId),
    })
);

// ============================================
// 3. PROJE VE SPRINT YÖNETİMİ
// ============================================

export const project = mysqlTable(
    "project",
    {
        id: serial("id").primaryKey(),
        teamId: int("team_id").notNull(),
        name: varchar("name", { length: 150 }).notNull(),
        key: varchar("key", { length: 10 }).notNull(),
        description: text("description"),
        status: mysqlEnum("status", ["Planning", "Active", "On Hold", "Completed", "Archived"])
            .default("Planning")
            .notNull(),
        leadUserId: int("lead_user_id").notNull(),
        startDate: date("start_date", { mode: "string" }),
        targetEndDate: date("target_end_date", { mode: "string" }),
        actualEndDate: date("actual_end_date", { mode: "string" }),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at").defaultNow().notNull().onUpdateNow(),
        deletedAt: timestamp("deleted_at"),
    },
    (table) => ({
        uniqueKey: uniqueIndex("unique_project_key").on(table.teamId, table.key),
        teamIdx: index("project_team_idx").on(table.teamId),
        statusIdx: index("project_status_idx").on(table.status),
        leadIdx: index("project_lead_idx").on(table.leadUserId),
    })
);

export const sprint = mysqlTable(
    "sprint",
    {
        id: serial("id").primaryKey(),
        projectId: int("project_id").notNull(),
        name: varchar("name", { length: 100 }).notNull(),
        goal: text("goal"),
        startDate: date("start_date", { mode: "string" }).notNull(),
        endDate: date("end_date", { mode: "string" }).notNull(),
        isActive: boolean("is_active").default(false).notNull(),
        isCompleted: boolean("is_completed").default(false).notNull(),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at").defaultNow().notNull().onUpdateNow(),
    },
    (table) => ({
        projectIdx: index("sprint_project_idx").on(table.projectId),
        isActiveIdx: index("sprint_is_active_idx").on(table.isActive),
        datesIdx: index("sprint_dates_idx").on(table.startDate, table.endDate),
    })
);

// ============================================
// 4. GÖREV YÖNETİMİ
// ============================================

export const task = mysqlTable(
    "task",
    {
        id: serial("id").primaryKey(),
        projectId: int("project_id").notNull(),
        sprintId: int("sprint_id"),
        parentId: int("parent_id"),
        taskNumber: int("task_number").notNull(),
        title: varchar("title", { length: 255 }).notNull(),
        description: text("description"),
        status: mysqlEnum("status", ["Backlog", "To Do", "In Progress", "In Review", "Done", "Blocked"])
            .default("Backlog")
            .notNull(),
        priority: mysqlEnum("priority", ["Low", "Medium", "High", "Critical"]).default("Medium").notNull(),
        storyPoints: int("story_points"),
        assigneeId: int("assignee_id"),
        reporterId: int("reporter_id").notNull(),
        dueDate: date("due_date", { mode: "string" }),
        startedAt: timestamp("started_at"),
        completedAt: timestamp("completed_at"),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at").defaultNow().notNull().onUpdateNow(),
        deletedAt: timestamp("deleted_at"),
    },
    (table) => ({
        uniqueNumber: uniqueIndex("unique_task_number").on(table.projectId, table.taskNumber),
        projectIdx: index("task_project_idx").on(table.projectId),
        sprintIdx: index("task_sprint_idx").on(table.sprintId),
        statusIdx: index("task_status_idx").on(table.status),
        priorityIdx: index("task_priority_idx").on(table.priority),
        assigneeIdx: index("task_assignee_idx").on(table.assigneeId),
        dueDateIdx: index("task_due_date_idx").on(table.dueDate),
    })
);

export const taskDependency = mysqlTable(
    "task_dependency",
    {
        taskId: int("task_id").notNull(),
        dependsOnTaskId: int("depends_on_task_id").notNull(),
        createdAt: timestamp("created_at").defaultNow().notNull(),
    },
    (table) => ({
        pk: primaryKey({ columns: [table.taskId, table.dependsOnTaskId] }),
        taskIdx: index("task_dep_task_idx").on(table.taskId),
        dependsIdx: index("task_dep_depends_idx").on(table.dependsOnTaskId),
    })
);

// ============================================
// 5. YORUM VE ETİKETLER
// ============================================

export const comment = mysqlTable(
    "comment",
    {
        id: serial("id").primaryKey(),
        taskId: int("task_id").notNull(),
        userId: int("user_id").notNull(),
        content: text("content").notNull(),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at").defaultNow().notNull().onUpdateNow(),
        deletedAt: timestamp("deleted_at"),
    },
    (table) => ({
        taskIdx: index("comment_task_idx").on(table.taskId),
        userIdx: index("comment_user_idx").on(table.userId),
    })
);

export const label = mysqlTable(
    "label",
    {
        id: serial("id").primaryKey(),
        projectId: int("project_id").notNull(),
        name: varchar("name", { length: 50 }).notNull(),
        color: varchar("color", { length: 7 }).notNull(),
        createdAt: timestamp("created_at").defaultNow().notNull(),
    },
    (table) => ({
        uniqueName: uniqueIndex("unique_label_name").on(table.projectId, table.name),
        projectIdx: index("label_project_idx").on(table.projectId),
    })
);

export const taskLabel = mysqlTable(
    "task_label",
    {
        taskId: int("task_id").notNull(),
        labelId: int("label_id").notNull(),
    },
    (table) => ({
        pk: primaryKey({ columns: [table.taskId, table.labelId] }),
        taskIdx: index("task_label_task_idx").on(table.taskId),
        labelIdx: index("task_label_label_idx").on(table.labelId),
    })
);

// ============================================
// 6. AKTİVİTE GÜNLÜĞÜ (Audit Log)
// ============================================

export const activityLog = mysqlTable(
    "activity_log",
    {
        id: serial("id").primaryKey(),
        userId: int("user_id").notNull(),
        projectId: int("project_id"),
        entityType: varchar("entity_type", { length: 50 }).notNull(),
        entityId: int("entity_id").notNull(),
        action: mysqlEnum("action", ["created", "updated", "deleted", "assigned", "commented", "status_changed"]).notNull(),
        changes: text("changes"),
        metadata: text("metadata"),
        createdAt: timestamp("created_at").defaultNow().notNull(),
    },
    (table) => ({
        userIdx: index("activity_user_idx").on(table.userId),
        projectIdx: index("activity_project_idx").on(table.projectId),
        entityIdx: index("activity_entity_idx").on(table.entityType, table.entityId),
        actionIdx: index("activity_action_idx").on(table.action),
        createdIdx: index("activity_created_idx").on(table.createdAt),
    })
);

// ============================================
// 8. DOSYALAR (Attachments)
// ============================================

export const attachment = mysqlTable(
    "attachment",
    {
        id: serial("id").primaryKey(),
        taskId: int("task_id").notNull(),
        uploaderId: int("uploader_id").notNull(),
        fileName: varchar("file_name", { length: 255 }).notNull(),
        fileUrl: text("file_url").notNull(),
        fileType: varchar("file_type", { length: 100 }),
        sizeBytes: int("size_bytes"),
        createdAt: timestamp("created_at").defaultNow().notNull(),
    },
    (table) => ({
        taskIdx: index("attachment_task_idx").on(table.taskId),
        uploaderIdx: index("attachment_uploader_idx").on(table.uploaderId),
    })
);

export const attachmentRelations = relations(attachment, ({ one }) => ({
    task: one(task, {
        fields: [attachment.taskId],
        references: [task.id],
    }),
    uploader: one(user, {
        fields: [attachment.uploaderId],
        references: [user.id],
    }),
}));

// Update task relations to include attachments
export const taskRelations = relations(task, ({ one, many }) => ({
    project: one(project, {
        fields: [task.projectId],
        references: [project.id],
    }),
    sprint: one(sprint, {
        fields: [task.sprintId],
        references: [sprint.id],
    }),
    assignee: one(user, {
        fields: [task.assigneeId],
        references: [user.id],
        relationName: "assignee",
    }),
    reporter: one(user, {
        fields: [task.reporterId],
        references: [user.id],
        relationName: "reporter",
    }),
    comments: many(comment),
    labels: many(taskLabel),
    dependencies: many(taskDependency, { relationName: "task" }),
    dependentTasks: many(taskDependency, { relationName: "dependsOn" }),
    attachments: many(attachment), // Added attachments relation
}));

// ============================================
// 7. İLİŞKİLER (Relations)
// ============================================

export const roleRelations = relations(role, ({ many }) => ({
    users: many(user),
}));

export const userRelations = relations(user, ({ one, many }) => ({
    role: one(role, {
        fields: [user.roleId],
        references: [role.id],
    }),
    createdTeams: many(team),
    teamMemberships: many(teamMember),
    ledProjects: many(project),
    reportedTasks: many(task, { relationName: "reporter" }),
    assignedTasks: many(task, { relationName: "assignee" }),
    comments: many(comment),
    activities: many(activityLog),
}));

export const teamRelations = relations(team, ({ one, many }) => ({
    creator: one(user, {
        fields: [team.creatorId],
        references: [user.id],
    }),
    members: many(teamMember),
    projects: many(project),
}));

export const teamMemberRelations = relations(teamMember, ({ one }) => ({
    team: one(team, {
        fields: [teamMember.teamId],
        references: [team.id],
    }),
    user: one(user, {
        fields: [teamMember.userId],
        references: [user.id],
    }),
}));

export const projectRelations = relations(project, ({ one, many }) => ({
    team: one(team, {
        fields: [project.teamId],
        references: [team.id],
    }),
    lead: one(user, {
        fields: [project.leadUserId],
        references: [user.id],
    }),
    sprints: many(sprint),
    tasks: many(task),
    labels: many(label),
}));

export const sprintRelations = relations(sprint, ({ one, many }) => ({
    project: one(project, {
        fields: [sprint.projectId],
        references: [project.id],
    }),
    tasks: many(task),
}));



export const taskDependencyRelations = relations(taskDependency, ({ one }) => ({
    task: one(task, {
        fields: [taskDependency.taskId],
        references: [task.id],
        relationName: "task",
    }),
    dependsOnTask: one(task, {
        fields: [taskDependency.dependsOnTaskId],
        references: [task.id],
        relationName: "dependsOn",
    }),
}));

export const commentRelations = relations(comment, ({ one }) => ({
    task: one(task, {
        fields: [comment.taskId],
        references: [task.id],
    }),
    user: one(user, {
        fields: [comment.userId],
        references: [user.id],
    }),
}));

export const labelRelations = relations(label, ({ one, many }) => ({
    project: one(project, {
        fields: [label.projectId],
        references: [project.id],
    }),
    taskLabels: many(taskLabel),
}));

export const taskLabelRelations = relations(taskLabel, ({ one }) => ({
    task: one(task, {
        fields: [taskLabel.taskId],
        references: [task.id],
    }),
    label: one(label, {
        fields: [taskLabel.labelId],
        references: [label.id],
    }),
}));

export const activityLogRelations = relations(activityLog, ({ one }) => ({
    user: one(user, {
        fields: [activityLog.userId],
        references: [user.id],
    }),
    project: one(project, {
        fields: [activityLog.projectId],
        references: [project.id],
    }),
}));

// ============================================
// 9. BİLDİRİMLER (Notifications)
// ============================================

export const notifications = mysqlTable(
    "notifications",
    {
        id: serial("id").primaryKey(),
        userId: int("user_id").notNull(),
        type: mysqlEnum("type", ["task_assigned", "comment_added", "status_changed", "general"])
            .notNull()
            .default("general"),
        title: varchar("title", { length: 150 }).notNull(),
        body: text("body"),
        entityType: varchar("entity_type", { length: 50 }),
        entityId: int("entity_id"),
        data: json("data"),
        isRead: boolean("is_read").notNull().default(false),
        readAt: timestamp("read_at"),
        createdAt: timestamp("created_at").defaultNow().notNull(),
    },
    (t) => ({
        userIdx: index("notif_user_idx").on(t.userId),
        userReadIdx: index("notif_user_read_idx").on(t.userId, t.isRead),
        entityIdx: index("notif_entity_idx").on(t.entityType, t.entityId),
    })
);

// User Device Token (FCM)
export const userDeviceToken = mysqlTable(
    "user_device_token",
    {
        id: serial("id").primaryKey(),
        userId: int("user_id").notNull(),
        token: varchar("token", { length: 255 }).notNull(),
        platform: mysqlEnum("platform", ["web", "android", "ios"]).notNull().default("web"),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        lastSeenAt: timestamp("last_seen_at"),
    },
    (t) => ({
        uniq: uniqueIndex("uniq_user_token").on(t.userId, t.token),
        userIdx: index("udt_user_idx").on(t.userId),
    })
);

// ============================================
// 10. CHAT SİSTEMİ
// ============================================

export const chatRoom = mysqlTable(
    "chat_room",
    {
        id: serial("id").primaryKey(),
        name: varchar("name", { length: 150 }).notNull(),
        projectId: int("project_id").notNull(),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at").defaultNow().notNull().onUpdateNow(),
    },
    (table) => ({
        projectIdx: index("chat_room_project_idx").on(table.projectId),
    })
);

export const message = mysqlTable(
    "message",
    {
        id: serial("id").primaryKey(),
        roomId: int("room_id").notNull(),
        userId: int("user_id").notNull(),
        content: text("content").notNull(),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at").defaultNow().notNull().onUpdateNow(),
        deletedAt: timestamp("deleted_at"),
    },
    (table) => ({
        roomIdx: index("message_room_idx").on(table.roomId),
        userIdx: index("message_user_idx").on(table.userId),
        createdIdx: index("message_created_idx").on(table.createdAt),
    })
);

export const chatRoomRelations = relations(chatRoom, ({ one, many }) => ({
    project: one(project, {
        fields: [chatRoom.projectId],
        references: [project.id],
    }),
    messages: many(message),
}));

export const messageRelations = relations(message, ({ one }) => ({
    room: one(chatRoom, {
        fields: [message.roomId],
        references: [chatRoom.id],
    }),
    user: one(user, {
        fields: [message.userId],
        references: [user.id],
    }),
}));
