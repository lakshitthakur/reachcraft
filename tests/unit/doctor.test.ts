import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createProgram } from '../../src/cli/program.js';

describe('doctor', () => {
  let root: string;
  let workspace: string;
  let originalExitCode: typeof process.exitCode;

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), 'reachcraft-doctor-'));
    workspace = join(root, '.reachcraft');
    originalExitCode = process.exitCode;
    process.exitCode = undefined;
    vi.spyOn(process, 'cwd').mockReturnValue(root);
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    process.exitCode = originalExitCode;
    vi.restoreAllMocks();
    rmSync(root, { recursive: true, force: true });
  });

  async function doctor() {
    await createProgram().parseAsync(['doctor'], { from: 'user' });
    return [
      ...vi.mocked(console.log).mock.calls.flat(),
      ...vi.mocked(console.error).mock.calls.flat(),
    ].join('\n');
  }

  function createWorkspace(config?: string) {
    mkdirSync(join(workspace, 'data'), { recursive: true });
    if (config !== undefined) writeFileSync(join(workspace, 'config.json'), config);
  }

  const validConfig = JSON.stringify({
    version: 1,
    name: 'Example workspace',
    createdAt: '2026-01-01T00:00:00.000Z',
    timezone: 'UTC',
    defaultChannel: null,
    outputFormat: 'table',
    logLevel: 'info',
  });

  it('exits successfully with a valid initialized workspace', async () => {
    createWorkspace(validConfig);
    expect(await doctor()).toContain('All checks passed');
    expect(process.exitCode ?? 0).toBe(0);
  });

  it('fails when the workspace does not exist', async () => {
    expect(await doctor()).toContain('No workspace found');
    expect(process.exitCode).toBe(1);
  });

  it('fails when the configuration is missing', async () => {
    createWorkspace();
    expect(await doctor()).toContain('Configuration file missing');
    expect(process.exitCode).toBe(1);
  });

  it('does not report invalid JSON as healthy', async () => {
    createWorkspace('{not valid JSON');
    const output = await doctor();
    expect(output).toContain('Configuration file is invalid');
    expect(output).not.toContain('All checks passed');
    expect(process.exitCode).toBe(1);
  });

  it('rejects valid JSON with an invalid configuration shape', async () => {
    createWorkspace(JSON.stringify({ ...JSON.parse(validConfig), outputFormat: 'xml' }));
    const output = await doctor();
    expect(output).toContain('Configuration file is invalid');
    expect(output).not.toContain('All checks passed');
    expect(process.exitCode).toBe(1);
  });

  it('rejects a directory where the configuration file should be', async () => {
    createWorkspace();
    mkdirSync(join(workspace, 'config.json'));
    const output = await doctor();
    expect(output).toContain('Configuration file is invalid');
    expect(process.exitCode).toBe(1);
  });
});
