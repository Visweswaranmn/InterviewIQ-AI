import type { Resume, UpdateResumeRequest } from '@/types/resume';
import { apiFetch, apiFetchBlob } from '@/services/api/http';

function uploadForm(file: File, name?: string): FormData {
  const form = new FormData();
  form.append('file', file);
  if (name) form.append('name', name);
  return form;
}

/** Typed wrappers over the resume endpoints. All errors surface as ApiError. */
export const resumeApi = {
  list() {
    return apiFetch<Resume[]>('/resumes');
  },

  get(id: string) {
    return apiFetch<Resume>(`/resumes/${id}`);
  },

  upload(file: File, name?: string) {
    return apiFetch<Resume>('/resumes', {
      method: 'POST',
      body: uploadForm(file, name),
    });
  },

  addVersion(id: string, file: File) {
    return apiFetch<Resume>(`/resumes/${id}/versions`, {
      method: 'POST',
      body: uploadForm(file),
    });
  },

  update(id: string, body: UpdateResumeRequest) {
    return apiFetch<Resume>(`/resumes/${id}`, { method: 'PATCH', body });
  },

  remove(id: string) {
    return apiFetch<void>(`/resumes/${id}`, { method: 'DELETE' });
  },

  restoreVersion(id: string, versionId: string) {
    return apiFetch<Resume>(`/resumes/${id}/versions/${versionId}/restore`, {
      method: 'POST',
    });
  },

  deleteVersion(id: string, versionId: string) {
    return apiFetch<Resume>(`/resumes/${id}/versions/${versionId}`, {
      method: 'DELETE',
    });
  },

  content(id: string, versionId: string) {
    return apiFetchBlob(`/resumes/${id}/versions/${versionId}/content`);
  },
};
