/**
 * Flomo client used to interact with the Flomo API.
 */
export class FlomoClient {
  private readonly apiUrl: string;

  /**
   * Create a new Flomo client.
   * @param apiUrl - The API URL of the Flomo API.
   */
  constructor({ apiUrl }: { apiUrl: string }) {
    this.apiUrl = apiUrl;
  }

  /**
   * Write a note to Flomo.
   * @param content - The content of the note.
   * @returns The response from the Flomo API.
   */
  async writeNote({ content }: { content: string }) {
    if (!content) {
      throw new Error("invalid content");
    }

    const resp = await fetch(this.apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        content,
        content_type: "markdown",
      }),
    });

    if (!resp.ok) {
      throw new Error(`request failed with status ${resp.statusText}`);
    }

    const result = await resp.json();

    if (result?.memo?.slug) {
      result.memo.url = `https://v.flomoapp.com/mine/?memo_id=${result.memo.slug}`;
    }

    return result;
  }
}