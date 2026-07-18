import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { Resume } from '@/types/resume';
import { renderWithProviders } from '@/test/utils';
import { ResumeCard } from './resume-card';

function makeResume(overrides: Partial<Resume> = {}): Resume {
  return {
    id: 'res_1',
    name: 'Senior Frontend Resume',
    isPrimary: true,
    createdAt: '2026-05-01T00:00:00Z',
    updatedAt: '2026-06-01T00:00:00Z',
    currentVersionId: 'rev_1',
    versions: [
      {
        id: 'rev_1',
        versionNumber: 1,
        fileName: 'resume.pdf',
        fileType: 'pdf',
        fileSize: 2048,
        uploadedAt: '2026-06-01T00:00:00Z',
        extractedText: 'text',
      },
    ],
    ...overrides,
  };
}

const noopHandlers = {
  onPreview: vi.fn(),
  onAddVersion: vi.fn(),
  onHistory: vi.fn(),
  onRename: vi.fn(),
  onDelete: vi.fn(),
};

describe('ResumeCard', () => {
  it('shows the resume name, primary badge, and version count', () => {
    renderWithProviders(<ResumeCard resume={makeResume()} {...noopHandlers} />);
    expect(screen.getByText('Senior Frontend Resume')).toBeInTheDocument();
    expect(screen.getByText('Primary')).toBeInTheDocument();
    expect(screen.getByText('1 version')).toBeInTheDocument();
  });

  it('previews the current version when Preview is clicked', async () => {
    const onPreview = vi.fn();
    const resume = makeResume();
    renderWithProviders(
      <ResumeCard resume={resume} {...noopHandlers} onPreview={onPreview} />,
    );
    await userEvent.click(screen.getByRole('button', { name: /preview/i }));
    expect(onPreview).toHaveBeenCalledWith(resume.versions[0]);
  });

  it('exposes management actions via the menu', async () => {
    const onDelete = vi.fn();
    renderWithProviders(
      <ResumeCard resume={makeResume()} {...noopHandlers} onDelete={onDelete} />,
    );

    await userEvent.click(
      screen.getByRole('button', { name: /actions for/i }),
    );
    expect(
      screen.getByRole('menuitem', { name: /upload new version/i }),
    ).toBeInTheDocument();
    await userEvent.click(
      screen.getByRole('menuitem', { name: /delete resume/i }),
    );
    expect(onDelete).toHaveBeenCalledOnce();
  });
});
