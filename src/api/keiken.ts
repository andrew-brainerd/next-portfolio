'use server';

import type {
  Experience,
  ExperienceGroup,
  ExperienceGroupInput,
  ExperienceInput,
  GroupMember,
  InviteInfo,
  PendingInvite
} from '@/types/keiken';
import { apiRequest, getRequest } from '@/api/client';
import type { ApiResult } from '@/types/api';

// The API identifies the user from the auth token; nothing here sends a user id

export const getExperienceGroups = async (): Promise<ExperienceGroup[] | undefined> =>
  getRequest<ExperienceGroup[]>('/keiken');

export const getExperienceGroup = async (groupId: string): Promise<ExperienceGroup | undefined> =>
  getRequest<ExperienceGroup>(`/keiken/${groupId}`);

export const createExperienceGroup = async (
  data: ExperienceGroupInput & { name: string }
): Promise<ApiResult<ExperienceGroup>> => apiRequest<ExperienceGroup>('post', '/keiken', data);

export const updateExperienceGroup = async (
  groupId: string,
  data: ExperienceGroupInput
): Promise<ApiResult<ExperienceGroup>> => apiRequest<ExperienceGroup>('patch', `/keiken/${groupId}`, data);

export const deleteExperienceGroup = async (groupId: string): Promise<ApiResult<unknown>> =>
  apiRequest('delete', `/keiken/${groupId}`);

export const getExperiences = async (groupId: string): Promise<Experience[] | undefined> =>
  getRequest<Experience[]>(`/keiken/${groupId}/experiences`);

export const createExperience = async (
  groupId: string,
  data: ExperienceInput & { title: string }
): Promise<ApiResult<Experience>> => apiRequest<Experience>('post', `/keiken/${groupId}/experiences`, data);

export const updateExperience = async (
  groupId: string,
  experienceId: string,
  data: ExperienceInput
): Promise<ApiResult<Experience>> =>
  apiRequest<Experience>('patch', `/keiken/${groupId}/experiences/${experienceId}`, data);

export const deleteExperience = async (groupId: string, experienceId: string): Promise<ApiResult<unknown>> =>
  apiRequest('delete', `/keiken/${groupId}/experiences/${experienceId}`);

export const getGroupMembers = async (groupId: string): Promise<GroupMember[] | undefined> =>
  getRequest<GroupMember[]>(`/keiken/${groupId}/members`);

/** The creator removes someone, or a member passes their own uid to leave. */
export const removeGroupMember = async (groupId: string, uid: string): Promise<ApiResult<unknown>> =>
  apiRequest('delete', `/keiken/${groupId}/members/${uid}`);

export const getPendingInvites = async (groupId: string): Promise<PendingInvite[] | undefined> =>
  getRequest<PendingInvite[]>(`/keiken/${groupId}/invites`);

export const sendGroupInvite = async (
  groupId: string,
  to: { email: string } | { phone: string }
): Promise<ApiResult<PendingInvite>> => apiRequest<PendingInvite>('post', `/keiken/${groupId}/invites`, to);

export const revokeGroupInvite = async (groupId: string, inviteId: string): Promise<ApiResult<unknown>> =>
  apiRequest('delete', `/keiken/${groupId}/invites/${inviteId}`);

export const getInviteInfo = async (token: string): Promise<InviteInfo | undefined> =>
  getRequest<InviteInfo>(`/keiken/invites/${token}`);

export const acceptGroupInvite = async (token: string): Promise<ApiResult<{ status: string; groupId: string }>> =>
  apiRequest('post', `/keiken/invites/${token}/accept`);

/** `image` is a data URL from `downscaleImage`. Returns the experience with its updated photos. */
export const addExperiencePhoto = async (
  groupId: string,
  experienceId: string,
  image: string
): Promise<ApiResult<Experience>> =>
  apiRequest<Experience>('post', `/keiken/${groupId}/experiences/${experienceId}/photos`, { image });

export const deleteExperiencePhoto = async (
  groupId: string,
  experienceId: string,
  photoId: string
): Promise<ApiResult<Experience>> =>
  apiRequest<Experience>('delete', `/keiken/${groupId}/experiences/${experienceId}/photos/${photoId}`);

export const setExperienceCover = async (
  groupId: string,
  experienceId: string,
  photoId: string
): Promise<ApiResult<Experience>> =>
  apiRequest<Experience>('post', `/keiken/${groupId}/experiences/${experienceId}/photos/${photoId}/cover`);
