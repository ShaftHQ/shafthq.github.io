import {
  SHAFT_GITHUB_ISSUES,
  SHAFT_GITHUB_ORG,
  SHAFT_GITHUB_REPO,
} from './constants.mjs';

export function getGitHubRepositoryContext() {
  return `
# SHAFT Engine official GitHub repository

Repository: ${SHAFT_GITHUB_REPO}
Organization: ${SHAFT_GITHUB_ORG}

Use these official resources when a question is outside the retrieved guide:
- Issues: ${SHAFT_GITHUB_ISSUES}
- JavaDocs: https://automatesthq.github.io/shaft/

Never invent implementation details that are absent from the retrieved
documentation.`;
}
