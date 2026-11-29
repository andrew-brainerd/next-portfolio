import type { Experience, ExperienceGroup, ExperienceGroupInput, ExperienceInput } from '@/types/keiken';
import { deleteRequest, getRequest, patchRequest, postRequest } from '@/api/client';

// The API identifies the user from the auth token; nothing here sends a user id

export const getExperienceGroups = (): Promise<ExperienceGroup[] | undefined> =>
  getRequest<ExperienceGroup[]>('/keiken');

export const getExperienceGroup = (groupId: string): Promise<ExperienceGroup | undefined> =>
  getRequest<ExperienceGroup>(`/keiken/${groupId}`);

export const createExperienceGroup = (data: ExperienceGroupInput & { name: string }): Promise<ExperienceGroup> =>
  postRequest<ExperienceGroupInput, ExperienceGroup>('/keiken', data);

export const updateExperienceGroup = (groupId: string, data: ExperienceGroupInput): Promise<ExperienceGroup> =>
  patchRequest<ExperienceGroupInput, ExperienceGroup>(`/keiken/${groupId}`, data);

export const deleteExperienceGroup = (groupId: string): Promise<void> => deleteRequest(`/keiken/${groupId}`);

export const getExperiences = (groupId: string): Promise<Experience[] | undefined> =>
  getRequest<Experience[]>(`/keiken/${groupId}/experiences`);

export const createExperience = (groupId: string, data: ExperienceInput & { title: string }): Promise<Experience> =>
  postRequest<ExperienceInput, Experience>(`/keiken/${groupId}/experiences`, data);

export const updateExperience = (groupId: string, experienceId: string, data: ExperienceInput): Promise<Experience> =>
  patchRequest<ExperienceInput, Experience>(`/keiken/${groupId}/experiences/${experienceId}`, data);

export const deleteExperience = (groupId: string, experienceId: string): Promise<void> =>
  deleteRequest(`/keiken/${groupId}/experiences/${experienceId}`);
