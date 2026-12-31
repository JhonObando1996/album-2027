const REPOSITORIO_GITHUB = /^https:\/\/github\.com\/[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})\/[A-Za-z0-9._-]+?(?:\.git)?\/?$/;
const DEMO = /^https:\/\/[^\s/]+\.[^\s/]+(?:\/\S*)?$/i;

export const esRepositorioGitHub = (url: unknown): boolean => typeof url === 'string' && REPOSITORIO_GITHUB.test(url);
export const esDemo = (url: unknown): boolean => typeof url === 'string' && DEMO.test(url);
