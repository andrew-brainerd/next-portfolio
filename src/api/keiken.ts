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

export const getExperienceGroups = (): Promise<ExperienceGroup[] | undefined> =>
  getRequest<ExperienceGroup[]>('/keiken');

export const getExperienceGroup = (groupId: string): Promise<ExperienceGroup | undefined> =>
  getRequest<ExperienceGroup>(`/keiken/${groupId}`);

export const createExperienceGroup = (
  data: ExperienceGroupInput & { name: string }
): Promise<ApiResult<ExperienceGroup>> => apiRequest<ExperienceGroup>('post', '/keiken', data);

export const updateExperienceGroup = (
  groupId: string,
  data: ExperienceGroupInput
): Promise<ApiResult<ExperienceGroup>> => apiRequest<ExperienceGroup>('patch', `/keiken/${groupId}`, data);

export const deleteExperienceGroup = (groupId: string): Promise<ApiResult<unknown>> =>
  apiRequest('delete', `/keiken/${groupId}`);

export const getExperiences = (groupId: string): Promise<Experience[] | undefined> =>
  getRequest<Experience[]>(`/keiken/${groupId}/experiences`);

export const createExperience = (
  groupId: string,
  data: ExperienceInput & { title: string }
): Promise<ApiResult<Experience>> => apiRequest<Experience>('post', `/keiken/${groupId}/experiences`, data);

export const updateExperience = (
  groupId: string,
  experienceId: string,
  data: ExperienceInput
): Promise<ApiResult<Experience>> =>
  apiRequest<Experience>('patch', `/keiken/${groupId}/experiences/${experienceId}`, data);

export const deleteExperience = (groupId: string, experienceId: string): Promise<ApiResult<unknown>> =>
  apiRequest('delete', `/keiken/${groupId}/experiences/${experienceId}`);

export const getGroupMembers = (groupId: string): Promise<GroupMember[] | undefined> =>
  getRequest<GroupMember[]>(`/keiken/${groupId}/members`);

/** The creator removes someone, or a member passes their own uid to leave. */
export const removeGroupMember = (groupId: string, uid: string): Promise<ApiResult<unknown>> =>
  apiRequest('delete', `/keiken/${groupId}/members/${uid}`);

export const getPendingInvites = (groupId: string): Promise<PendingInvite[] | undefined> =>
  getRequest<PendingInvite[]>(`/keiken/${groupId}/invites`);

export const sendGroupInvite = (
  groupId: string,
  to: { email: string } | { phone: string }
): Promise<ApiResult<PendingInvite>> => apiRequest<PendingInvite>('post', `/keiken/${groupId}/invites`, to);

export const revokeGroupInvite = (groupId: string, inviteId: string): Promise<ApiResult<unknown>> =>
  apiRequest('delete', `/keiken/${groupId}/invites/${inviteId}`);

export const getInviteInfo = (token: string): Promise<InviteInfo | undefined> =>
  getRequest<InviteInfo>(`/keiken/invites/${token}`);

export const acceptGroupInvite = (token: string): Promise<ApiResult<{ status: string; groupId: string }>> =>
  apiRequest('post', `/keiken/invites/${token}/accept`);

/** `image` is a data URL from `downscaleImage`. Returns the experience with its updated photos. */
export const addExperiencePhoto = (
  groupId: string,
  experienceId: string,
  image: string
): Promise<ApiResult<Experience>> =>
  apiRequest<Experience>('post', `/keiken/${groupId}/experiences/${experienceId}/photos`, { image });

export const deleteExperiencePhoto = (
  groupId: string,
  experienceId: string,
  photoId: string
): Promise<ApiResult<Experience>> =>
  apiRequest<Experience>('delete', `/keiken/${groupId}/experiences/${experienceId}/photos/${photoId}`);

export const setExperienceCover = (
  groupId: string,
  experienceId: string,
  photoId: string
): Promise<ApiResult<Experience>> =>
  apiRequest<Experience>('post', `/keiken/${groupId}/experiences/${experienceId}/photos/${photoId}/cover`);
