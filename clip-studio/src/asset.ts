/** The full address of a file in public/, wherever the app is hosted. */
export const asset = (path: string) => new URL(import.meta.env.BASE_URL + path, document.baseURI).href;
