export type ResumeFileType = 'pdf' | 'docx';

/** One uploaded revision of a resume. */
export interface ResumeVersion {
  id: string;
  /** 1-based, increments with each new upload to the same resume. */
  versionNumber: number;
  fileName: string;
  fileType: ResumeFileType;
  /** Size in bytes. */
  fileSize: number;
  uploadedAt: string;
  /** Plain text extracted at upload — powers preview and later AI analysis. */
  extractedText: string;
}

/** A managed resume with its full version history. */
export interface Resume {
  id: string;
  name: string;
  /** The user's default resume, used as the analysis/interview source. */
  isPrimary: boolean;
  createdAt: string;
  updatedAt: string;
  /** Id of the version currently shown as "live". */
  currentVersionId: string;
  versions: ResumeVersion[];
}

export interface UpdateResumeRequest {
  name?: string;
  isPrimary?: boolean;
}
