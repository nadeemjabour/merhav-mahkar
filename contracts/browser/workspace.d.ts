// Shared globals loaded by the workspace's classic script tags.
type TranslationPair = readonly [english: string, arabic: string];
type WorkspaceCatalog = Record<string,TranslationPair>;
declare var MerhavCoreLocales: WorkspaceCatalog;
declare var MerhavMessages: WorkspaceCatalog;
