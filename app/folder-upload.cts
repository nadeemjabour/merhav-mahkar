const path: typeof import('node:path') = require('node:path');
export = function folderTarget(
  base: string,
  { relativePath, name, folderId }: { relativePath?: string; name: string; folderId?: string },
  safe: (name: string) => string,
) {
  if (!relativePath) return { directory: base, relativePath: '', folderName: '' };
  if (
    typeof relativePath !== 'string' ||
    relativePath.length > 1500 ||
    !folderId ||
    !/^[a-f0-9-]{36}$/.test(folderId)
  )
    throw Error('פרטי תיקייה לא תקינים');
  let normalized = relativePath.replaceAll('\\', '/'),
    parts = normalized.split('/');
  if (
    parts.length < 2 ||
    parts.some((p) => !p || p === '.' || p === '..' || /[:\x00-\x1f]/.test(p)) ||
    normalized.startsWith('/') ||
    parts.at(-1) !== name
  )
    throw Error('נתיב תיקייה לא תקין');
  let root = path.join(base, 'תיקיות שהועלו', safe(parts[0]) + '_' + folderId.slice(0, 8)),
    directory = path.join(root, ...parts.slice(1, -1).map(safe));
  if (!path.resolve(directory).startsWith(path.resolve(base) + path.sep))
    throw Error('נתיב מחוץ לתיקיית המחקר');
  return { directory, relativePath: normalized, folderName: parts[0], folderId };
};
