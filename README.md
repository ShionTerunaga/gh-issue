# gh-issue-kit

A command line tool for setting up GitHub Issue templates and drafting issues from those templates.

`gh-issue-kit` helps you:

- add bundled or custom issue templates to `.github/ISSUE_TEMPLATE`
- manage a local `.gh-issue/` workspace
- create Markdown issue drafts from installed templates
- send those drafts to GitHub Issues with `gh`

## Requirements

- Node.js `>= 26.15.1`
- GitHub CLI `gh` for the `send` command

## Authentication

Authenticate GitHub CLI before using `gh-issue-kit`:

```sh
gh auth login
```

This is required because `gh-issue-kit` uses `gh` to inspect repositories and create issues.

## Installation

### Global installation

If you want to run `gh-issue-kit` directly from your terminal, install it globally:

```sh
npm install -g gh-issue-kit
```

Or with pnpm:

```sh
pnpm add -g gh-issue-kit
```

### Local installation

If you prefer to install it in a project:

```sh
npm install gh-issue-kit
```

Example `package.json` scripts:

```json
{
    "scripts": {
        "gh-add-tmp": "gh-issue-kit add-tmp",
        "gh-create": "gh-issue-kit create",
        "gh-send": "gh-issue-kit send"
    }
}
```

## Commands

Run commands from your project root. Both `create` and `send` prepare `.gh-issue/` and add it to `.gitignore` if needed. Previously tracked files stay tracked. The `init` command has been removed.

If no templates are installed, `create` offers to run the template setup and then continues with the draft.

### `gh-issue-kit add-tmp`

Add an issue template to `.github/ISSUE_TEMPLATE/`.

This command:

- asks whether to use a bundled template or create a custom one
- shows the available bundled templates: `bug_report (ja/en)` and `feature_request (ja/en)`
- copies the bundled YAML template when you choose a bundled template
- creates a custom YAML issue form when you choose the custom flow
- asks for confirmation before ending custom body item entry

Example:

```sh
gh-issue-kit add-tmp
```

Compatibility alias:

```sh
gh-issue-kit add
```

### `gh-issue-kit create`

Create a Markdown issue draft from one of the installed issue templates.

This command:

- reads templates from `.github/ISSUE_TEMPLATE/`
- prompts you to choose a template
- prompts for the issue title and each field
- saves the result as a Markdown draft under `.gh-issue/`

Example:

```sh
gh-issue-kit create
```

#### `create` options

##### `--vim`

Preselect Vim for textarea fields.

Behavior:

- for required textarea fields, the Vim/direct chooser is skipped
- for optional textarea fields, you are asked only whether to edit or skip

Example:

```sh
gh-issue-kit create --vim
```

##### `--direct`

Preselect direct input for textarea fields.

Behavior:

- for required textarea fields, the Vim/direct chooser is skipped
- for optional textarea fields, you are asked only whether to edit or skip

Example:

```sh
gh-issue-kit create --direct
```

#### Textarea behavior

When no editor option is specified:

- required textarea fields ask how to enter content
- optional textarea fields can be edited or skipped

When Vim is used:

- content is written in a temporary hidden file
- guide comments are inserted at the top
- those guide comments are removed before saving the final draft

#### Local images and videos

Use an `upload` field in a YAML issue form to select one or more files when creating a draft.

```yaml
- type: upload
  id: evidence
  attributes:
      label: Screenshots and recordings
  validations:
      required: false
```

The picker uses `open-file-manager-dialog` to open a native file dialog on macOS, Windows, and Linux. If the picker is unavailable, enter a single file path. Supported extensions are PNG, JPG, JPEG, GIF, WebP, MP4, MOV, and WebM.

Saving a draft copies the selected files into `.gh-issue/assets/<draft-name>/` and adds relative Markdown references. The originals stay in place. Cancel an optional picker to skip the field.

Run `send` with a GitHub CLI version that supports `gh issue create --attach` and push access to the repository. For a draft named `example.md`, use `![Screenshot](./assets/example/screen.png)` or put `![](./assets/example/demo.mp4)` on its own line. The CLI uploads up to 50 distinct files per draft and removes the referenced copies after success. The GitHub Actions workflow skips drafts with local media.

If GitHub creates an issue despite an upload error, check the URL in `<draft>.md.sent`. The draft and attachments remain on disk. Resolve missing attachments on the existing issue before removing the local draft and receipt.

### `gh-issue-kit send`

Create GitHub Issues from Markdown drafts stored in `.gh-issue/`.

This command:

- reads draft files from `.gh-issue/`
- prompts you to select one or more drafts
- creates GitHub Issues with the GitHub API
- links drafts with `parent:` front matter as sub-issues
- removes each draft after successful submission

Example:

```sh
gh-issue-kit send
```

#### `send` options

##### `--all`

Send all drafts without showing the selection prompt.

Example:

```sh
gh-issue-kit send --all
```

The `send` command ignores:

```text
.gh-issue/README.md
```

## Draft format

Each generated draft uses front matter for the issue title and Markdown for the body.

Example:

```md
---
title: [BUG] Build fails on CI
parent: 123
---

## Summary

The build fails when running the release workflow.
```

## Typical workflow

1. Run `gh auth login`
2. Run `gh-issue-kit create`
3. Review the draft in `.gh-issue/`
4. Run `gh-issue-kit send`

## Notes

- Existing template files are skipped instead of overwritten.
- The bundled templates are starter templates. Review and adjust them for your project before using them in production.
