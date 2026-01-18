export interface ParsedCommand {
  command: string;        // 'git' | 'touch' | 'reset' | 'edit'
  subcommand?: string;    // 'add' | 'commit' | 'restore' | 'status'
  args: string[];         // filenames, flags
  message?: string;       // commit message
  isValid: boolean;
  error?: string;
}

export function parseCommand(input: string): ParsedCommand {
  const trimmed = input.trim();

  if (!trimmed) {
    return { command: '', args: [], isValid: false, error: 'No command entered' };
  }

  // Handle reset command
  if (trimmed === 'reset') {
    return { command: 'reset', args: [], isValid: true };
  }

  // Handle touch command
  if (trimmed.startsWith('touch ')) {
    const filename = trimmed.slice(6).trim();
    if (!filename) {
      return { command: 'touch', args: [], isValid: false, error: 'touch: missing file operand' };
    }
    return { command: 'touch', args: [filename], isValid: true };
  }

  // Handle edit command (shortcut to modify a file)
  if (trimmed.startsWith('edit ')) {
    const filename = trimmed.slice(5).trim();
    if (!filename) {
      return { command: 'edit', args: [], isValid: false, error: 'edit: missing file operand' };
    }
    return { command: 'edit', args: [filename], isValid: true };
  }

  // Handle git commands
  if (trimmed.startsWith('git ')) {
    return parseGitCommand(trimmed.slice(4).trim());
  }

  return { command: trimmed.split(' ')[0], args: [], isValid: false, error: `command not found: ${trimmed.split(' ')[0]}` };
}

function parseGitCommand(input: string): ParsedCommand {
  const parts = input.split(/\s+/);
  const subcommand = parts[0];

  switch (subcommand) {
    case 'status':
      return { command: 'git', subcommand: 'status', args: [], isValid: true };

    case 'add': {
      const files = parts.slice(1);
      if (files.length === 0) {
        return {
          command: 'git',
          subcommand: 'add',
          args: [],
          isValid: false,
          error: 'Nothing specified, nothing added.'
        };
      }
      return { command: 'git', subcommand: 'add', args: files, isValid: true };
    }

    case 'commit': {
      // Parse commit message with -m flag
      const fullInput = input;
      const messageMatch = fullInput.match(/-m\s+["'](.+?)["']/);

      if (!messageMatch) {
        // Check if -m flag is present but message is missing
        if (fullInput.includes('-m')) {
          return {
            command: 'git',
            subcommand: 'commit',
            args: [],
            isValid: false,
            error: 'error: switch `m\' requires a value'
          };
        }
        return {
          command: 'git',
          subcommand: 'commit',
          args: [],
          isValid: false,
          error: 'Aborting commit due to empty commit message.'
        };
      }

      return {
        command: 'git',
        subcommand: 'commit',
        args: [],
        message: messageMatch[1],
        isValid: true
      };
    }

    case 'restore': {
      const args = parts.slice(1);
      const stagedIndex = args.indexOf('--staged');

      if (stagedIndex === -1) {
        return {
          command: 'git',
          subcommand: 'restore',
          args,
          isValid: false,
          error: 'Use "git restore --staged <file>" to unstage'
        };
      }

      const files = args.filter((_, i) => i !== stagedIndex);
      if (files.length === 0) {
        return {
          command: 'git',
          subcommand: 'restore',
          args: ['--staged'],
          isValid: false,
          error: 'fatal: you must specify path(s) to restore'
        };
      }

      return {
        command: 'git',
        subcommand: 'restore',
        args: ['--staged', ...files],
        isValid: true
      };
    }

    default:
      return {
        command: 'git',
        subcommand,
        args: parts.slice(1),
        isValid: false,
        error: `git: '${subcommand}' is not supported in this demo`
      };
  }
}

// List of valid commands for autocomplete hints
export const VALID_COMMANDS = [
  'git add',
  'git add .',
  'git commit -m "message"',
  'git restore --staged',
  'git status',
  'touch',
  'edit',
  'reset',
];

export const COMMAND_HINTS: Record<string, string> = {
  'git add': 'Stage files for commit',
  'git add .': 'Stage all modified/untracked files',
  'git commit -m': 'Commit staged changes with a message',
  'git restore --staged': 'Unstage files',
  'git status': 'Show working tree status',
  'touch': 'Create a new file',
  'edit': 'Modify an existing file',
  'reset': 'Reset demo to initial state',
};
