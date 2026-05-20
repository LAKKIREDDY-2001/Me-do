/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type ProjectStatus = 'active' | 'archived' | 'completed';
export type TaskStatus = 'todo' | 'in-progress' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
  createdAt: string;
}

export interface Project {
  id: string;
  ownerId: string;
  title: string;
  goal: string;
  strategy: string;
  status: ProjectStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Task {
  id: string;
  projectId: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  order: number;
  decomposition: string[];
  createdAt: string;
  updatedAt: string;
}

export interface AIStrategyResponse {
  title: string;
  strategy: string;
  tasks: Array<{
    title: string;
    description: string;
    priority: TaskPriority;
  }>;
}

export interface AIDecompositionResponse {
  steps: string[];
}
